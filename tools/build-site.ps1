<#
  Builds the deployable website into a folder (default: _site).

  index.html holds every section of the site (home, assessment, blog ...). Search engines need a
  separate address for each one, so this script writes:

    /index.html, /assessment/index.html ...  one page per entry in js/routes.json, each opened on its
                                             own section with its own title, description and address
    /blog/<name>/index.html                  one page per article in content/blog/<name>.md (or at the
                                             top-level address in its "address" field, for a guide)
    /blog/feed.xml, /sitemap.xml, /404.html

  It also copies assets/, js/, styles/, admin/, CNAME and robots.txt.

  Blog articles (content/blog/*.md) are written in the web editor at /admin (Pages CMS). Each file has
  front matter (title, description, date, category, cover ...) and an HTML body. An article whose date
  is in the future, or with draft: true, is left out until its date; a daily scheduled run of the
  publish workflow picks it up.

  GitHub Actions (.github/workflows/pages.yml) runs this script on every push to main and once a day,
  and publishes the result. To try it locally:
      powershell -ExecutionPolicy Bypass -File tools/build-site.ps1 -OutDir <some folder> [-Today 2027-01-31]

  Works in Windows PowerShell 5.1 and PowerShell 7 (pwsh on the GitHub runner).
#>
param(
  [string]$OutDir = '_site',
  [string]$Today = ''   # yyyy-MM-dd; defaults to today's date in India (IST)
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding $false
$inv = [System.Globalization.CultureInfo]::InvariantCulture

$out = if ([System.IO.Path]::IsPathRooted($OutDir)) { $OutDir } else { Join-Path $root $OutDir }
$out = [System.IO.Path]::GetFullPath($out)
if ($out.TrimEnd('\', '/') -eq $root.TrimEnd('\', '/') -or $root.StartsWith($out.TrimEnd('\', '/') + [System.IO.Path]::DirectorySeparatorChar)) {
  throw "Refusing to build into '$out': it would replace the project folder."
}

$config = [System.IO.File]::ReadAllText((Join-Path $root 'js/routes.json'), $utf8) | ConvertFrom-Json
$site = $config.site.TrimEnd('/')
$source = [System.IO.File]::ReadAllText((Join-Path $root 'index.html'), $utf8)
$todayDate = if ($Today) { [DateTime]::ParseExact($Today, 'yyyy-MM-dd', $inv) } else { [DateTime]::UtcNow.AddHours(5.5).Date }

# ====================================================================================
# Helpers
# ====================================================================================
function ConvertTo-HtmlAttr([string]$s) {
  return $s.Replace('&', '&amp;').Replace('"', '&quot;').Replace('<', '&lt;').Replace('>', '&gt;')
}
function ConvertTo-Xml([string]$s) {
  return $s.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;').Replace('"', '&quot;').Replace("'", '&apos;')
}

# Replace the single match of $pattern with $value; stop the build if it is missing or repeated,
# so a change to index.html can never publish pages with the wrong title or address.
function Set-Once([string]$html, [string]$pattern, [string]$value, [string]$what) {
  $n = [regex]::Matches($html, $pattern).Count
  if ($n -ne 1) { throw "index.html: expected exactly one $what, found $n." }
  $evaluator = { param($m) $value }.GetNewClosure()
  return [regex]::Replace($html, $pattern, [System.Text.RegularExpressions.MatchEvaluator] $evaluator)
}

# ---------- front matter (the YAML block at the top of each article) ----------
# Handles what the editor writes: plain, 'single' and "double" quoted strings (also over several
# lines), | and > blocks, true/false, empty values and simple lists.
function Join-Folded([string[]]$lines) {
  $res = ''; $breaks = 0; $first = $true
  foreach ($l in $lines) {
    $t = $l.Trim()
    if ($first) { $res = $t; $first = $false; continue }
    if ($t -eq '') { $breaks++; continue }
    if ($breaks -gt 0) { $res += ("`n" * $breaks); $breaks = 0 } elseif ($res.EndsWith('\') -and -not $res.EndsWith('\\')) { $res = $res.Substring(0, $res.Length - 1) } else { $res += ' ' }
    $res += $t
  }
  return $res
}

function ConvertFrom-DoubleQuoted([string]$s) {
  $sb = New-Object System.Text.StringBuilder
  for ($i = 0; $i -lt $s.Length; $i++) {
    $c = $s[$i]
    if ($c -ne [char]'\') { [void]$sb.Append($c); continue }
    $i++
    if ($i -ge $s.Length) { break }
    $e = [string]$s[$i]
    switch -CaseSensitive ($e) {
      'n' { [void]$sb.Append("`n") }
      't' { [void]$sb.Append("`t") }
      'r' { [void]$sb.Append("`r") }
      '0' { }
      'x' { [void]$sb.Append([char][Convert]::ToInt32($s.Substring($i + 1, 2), 16)); $i += 2 }
      'u' { [void]$sb.Append([char][Convert]::ToInt32($s.Substring($i + 1, 4), 16)); $i += 4 }
      'U' { [void]$sb.Append([char]::ConvertFromUtf32([Convert]::ToInt32($s.Substring($i + 1, 8), 16))); $i += 8 }
      'N' { [void]$sb.Append([char]0x85) }
      '_' { [void]$sb.Append([char]0xA0) }
      default { [void]$sb.Append($e) }   # \" \\ \/ and \<space>
    }
  }
  return $sb.ToString()
}

function ConvertFrom-YamlInline([string]$raw, [string]$where) {
  $t = $raw.Trim()
  if ($t.StartsWith('"')) {
    $close = -1
    for ($k = 1; $k -lt $t.Length; $k++) {
      if ($t[$k] -eq [char]'\') { $k++; continue }
      if ($t[$k] -eq [char]'"') { $close = $k; break }
    }
    if ($close -lt 0) { throw "${where}: a double-quoted value is not closed." }
    return ConvertFrom-DoubleQuoted $t.Substring(1, $close - 1)
  }
  if ($t.StartsWith("'")) {
    $close = -1
    for ($k = 1; $k -lt $t.Length; $k++) {
      if ($t[$k] -eq [char]"'") { if ($k + 1 -lt $t.Length -and $t[$k + 1] -eq [char]"'") { $k++; continue }; $close = $k; break }
    }
    if ($close -lt 0) { throw "${where}: a single-quoted value is not closed." }
    return $t.Substring(1, $close - 1).Replace("''", "'")
  }
  $t = [regex]::Replace($t, '\s+#.*$', '')
  if ($t -eq '' -or $t -eq '~' -or $t -cmatch '^(null|Null|NULL)$') { return $null }
  if ($t -cmatch '^(true|True|TRUE)$') { return $true }
  if ($t -cmatch '^(false|False|FALSE)$') { return $false }
  return $t
}

function Read-FrontMatter([string]$text, [string]$file) {
  $text = $text.TrimStart([char]0xFEFF).Replace("`r`n", "`n")
  if (-not $text.StartsWith("---`n")) { throw "${file}: the file must start with a --- line." }
  $m = [regex]::new('^(?:---|\.\.\.)[ \t]*$', 'Multiline').Match($text, 4)
  if (-not $m.Success) { throw "${file}: the front matter has no closing --- line." }
  $fm = $text.Substring(4, $m.Index - 4)
  $body = $text.Substring($m.Index + $m.Length).TrimStart("`n")
  $lines = $fm -split "`n"
  $data = [ordered]@{}
  $i = 0
  while ($i -lt $lines.Count) {
    $line = $lines[$i]
    if ($line.Trim() -eq '' -or $line.TrimStart().StartsWith('#')) { $i++; continue }
    $km = [regex]::Match($line, '^([A-Za-z0-9_][A-Za-z0-9_-]*)[ \t]*:(?:[ \t]+(.*))?$')
    if (-not $km.Success) { throw "${file}: cannot read front matter line $($i + 2): '$line'" }
    $key = $km.Groups[1].Value
    $raw = if ($km.Groups[2].Success) { $km.Groups[2].Value } else { '' }
    $cont = New-Object System.Collections.Generic.List[string]
    $j = $i + 1
    while ($j -lt $lines.Count -and ($lines[$j] -match '^[ \t]' -or $lines[$j].Trim() -eq '')) { $cont.Add($lines[$j]); $j++ }
    while ($cont.Count -gt 0 -and $cont[$cont.Count - 1].Trim() -eq '') { $cont.RemoveAt($cont.Count - 1) }
    $where = "$file, '$key'"
    $rt = $raw.Trim()

    if ($rt -match '^([|>])[+-]?[1-9]?[+-]?\s*(#.*)?$') {
      $style = $Matches[1]
      $first = $cont | Where-Object { $_.Trim() -ne '' } | Select-Object -First 1
      $indent = if ($first) { ($first.Length - $first.TrimStart().Length) } else { 0 }
      $blk = @($cont | ForEach-Object { if ($_.Trim() -eq '') { '' } elseif ($_.Length -ge $indent) { $_.Substring($indent) } else { $_.Trim() } })
      $val = if ($style -eq '|') { $blk -join "`n" } else { Join-Folded $blk }
      $data[$key] = $val.TrimEnd()
    } elseif ($rt -eq '' -and $cont.Count -gt 0) {
      $items = @($cont | Where-Object { $_.Trim() -ne '' })
      if (@($items | Where-Object { $_ -notmatch '^\s*-(\s|$)' }).Count -gt 0) { throw "${where}: nested values are not supported." }
      $data[$key] = @($items | ForEach-Object { ConvertFrom-YamlInline ($_ -replace '^\s*-\s?', '') $where })
    } elseif ($rt.StartsWith('[')) {
      $inner = (Join-Folded (@($rt) + $cont)).Trim()
      if (-not $inner.EndsWith(']')) { throw "${where}: a [list] is not closed." }
      $inner = $inner.Substring(1, $inner.Length - 2).Trim()
      $data[$key] = if ($inner -eq '') { @() } else { @($inner -split ',' | ForEach-Object { ConvertFrom-YamlInline $_ $where }) }
    } else {
      $data[$key] = ConvertFrom-YamlInline (Join-Folded (@($raw) + $cont)) $where
    }
    $i = $j
  }
  return @{ data = $data; body = $body }
}

function Test-Yes($v) { return ($v -eq $true) -or ("$v" -match '^(?i:true|yes)$') }

# ====================================================================================
# Blog articles
# ====================================================================================
$blogDir = Join-Path $root 'content/blog'
$posts = @()
if (Test-Path $blogDir) {
  $slugs = @{}
  foreach ($f in Get-ChildItem $blogDir -Filter '*.md' -File | Sort-Object Name) {
   # A problem in one article leaves that article out (with a warning on the GitHub run) instead of
   # stopping the whole site from updating.
   try {
    $parsed = Read-FrontMatter ([System.IO.File]::ReadAllText($f.FullName, $utf8)) "content/blog/$($f.Name)"
    $d = $parsed.data
    # The file name becomes the address: /blog/<file name>/ (lower case, words joined by hyphens).
    $slug = ($f.BaseName.ToLowerInvariant() -replace '[^a-z0-9]+', '-').Trim('-')
    if (-not $slug) { throw "content/blog/$($f.Name): the file name has no letters or numbers to make an address from." }
    if ($slugs.ContainsKey($slug)) { throw "content/blog/$($f.Name): another article ($($slugs[$slug])) already uses the address /blog/$slug/." }
    $slugs[$slug] = $f.Name
    # Optional "address": a guide can live at a top-level address such as /dpdpa-compliance/
    # instead of /blog/<name>/.
    $path = "/blog/$slug/"
    $addr = "$($d['address'])".Trim()
    if ($addr) {
      $addr = '/' + $addr.Trim('/').ToLowerInvariant() + '/'
      if ($addr -notmatch '^/[a-z0-9]+(-[a-z0-9]+)*/$') { throw "content/blog/$($f.Name): the address '$addr' must be one word or hyphenated words, like /dpdpa-compliance/." }
      $taken = @($config.routes | ForEach-Object { $_.path }) + @('/blog/', '/assets/', '/js/', '/styles/', '/admin/', '/content/', '/tools/')
      if ($taken -contains $addr) { throw "content/blog/$($f.Name): the address $addr is already used by the site." }
      if ($slugs.ContainsKey($addr)) { throw "content/blog/$($f.Name): another article ($($slugs[$addr])) already uses the address $addr." }
      $slugs[$addr] = $f.Name
      $path = $addr
    }
    $title = "$($d['title'])".Trim()
    if (-not $title) { throw "content/blog/$($f.Name): the article has no title." }
    $dateText = "$($d['date'])".Trim()
    if ($dateText -notmatch '^\d{4}-\d{2}-\d{2}') { throw "content/blog/$($f.Name): the publish date '$dateText' is not a date (yyyy-mm-dd)." }
    $date = [DateTime]::ParseExact($dateText.Substring(0, 10), 'yyyy-MM-dd', $inv)
    $updText = "$($d['updated'])".Trim()
    $updated = if ($updText -match '^\d{4}-\d{2}-\d{2}') { [DateTime]::ParseExact($updText.Substring(0, 10), 'yyyy-MM-dd', $inv) } else { $null }
    if ($updated -and $updated -lt $date) { $updated = $null }

    $body = $parsed.body.Trim()
    if (-not $body) { throw "content/blog/$($f.Name): the article has no text." }
    if ($body -notmatch '^\s*<') {
      # Markdown body (if the editor is ever switched to Markdown): PowerShell 7 converts it.
      if (Get-Command ConvertFrom-Markdown -ErrorAction SilentlyContinue) { $body = (ConvertFrom-Markdown -InputObject $body).Html.Trim() }
      else { throw "content/blog/$($f.Name): the body is Markdown, which needs PowerShell 7 to build." }
    }
    $body = $body -replace '<h1(?=[\s>])', '<h2' -replace '</h1>', '</h2>'   # the title is the page's only <h1>
    $body = [regex]::Replace($body, '<script\b[^>]*>[\s\S]*?</script>', '')     # no scripts inside articles
    $plain = [System.Net.WebUtility]::HtmlDecode([regex]::Replace($body, '<[^>]+>', ' '))
    $words = @($plain -split '\s+' | Where-Object { $_ }).Count
    $desc = "$($d['description'])".Trim()
    if (-not $desc) { $desc = ($plain -replace '\s+', ' ').Trim(); if ($desc.Length -gt 155) { $desc = $desc.Substring(0, 152).TrimEnd() + '...' } }
    $cover = "$($d['cover'])".Trim()

    $posts += [pscustomobject]@{
      Slug        = $slug
      Path        = $path
      Url         = $site + $path
      IsGuide     = [bool]$addr
      Title       = $title
      Description = $desc
      Date        = $date
      Updated     = $updated
      Category    = $(if ("$($d['category'])".Trim()) { "$($d['category'])".Trim() } else { 'DPDP Act' })
      Author      = $(if ("$($d['author'])".Trim()) { "$($d['author'])".Trim() } else { 'DPDPA Compliance' })
      Cover       = $cover
      CoverAbs    = $(if ($cover -match '^https?://') { $cover } elseif ($cover) { $site + '/' + $cover.TrimStart('/') } else { '' })
      CoverAlt    = "$($d['cover_alt'])".Trim()
      Featured    = (Test-Yes $d['featured'])
      Draft       = (Test-Yes $d['draft'])
      Minutes     = [Math]::Max(1, [int][Math]::Round($words / 200.0))
      Body        = $body
    }
   } catch {
    $msg = "Left out of the site: $($_.Exception.Message)"
    if ($env:GITHUB_ACTIONS) { Write-Host "::warning file=content/blog/$($f.Name)::$msg" } else { Write-Warning $msg }
   }
  }
}
$published = @($posts | Where-Object { -not $_.Draft -and $_.Date -le $todayDate } | Sort-Object @{ Expression = 'Date'; Descending = $true }, @{ Expression = 'Title'; Descending = $false })
$waiting = @($posts | Where-Object { -not $_.Draft -and $_.Date -gt $todayDate })
$featured = @($published | Where-Object { $_.Featured }) | Select-Object -First 1
if (-not $featured) { $featured = $published | Select-Object -First 1 }

function Format-Kicker($p) { return "$(ConvertTo-HtmlAttr $p.Category) &middot; $($p.Minutes) min read" }
function Format-Date([DateTime]$d) { return $d.ToString('d MMMM yyyy', $inv) }

function New-Card($p) {
  $img = if ($p.Cover) { "`n              <div class=`"blog-thumb`"><img src=`"$(ConvertTo-HtmlAttr $p.Cover)`" alt=`"$(ConvertTo-HtmlAttr $p.CoverAlt)`" loading=`"lazy`" /></div>" } else { '' }
  return @"
            <a class="blog-card" href="$($p.Path)" data-category="$(ConvertTo-HtmlAttr $p.Category)">$img
              <span class="kicker">$(Format-Kicker $p)</span>
              <h3 class="blog-card-title">$(ConvertTo-HtmlAttr $p.Title)</h3>
              <p class="blog-card-excerpt">$(ConvertTo-HtmlAttr $p.Description)</p>
            </a>
"@
}

# ---------- the blog list, written into the blog section of every page ----------
if ($featured) {
  $fImg = if ($featured.Cover) { "`n            <a class=`"blog-thumb blog-featured-thumb`" href=`"$($featured.Path)`" tabindex=`"-1`" aria-hidden=`"true`"><img src=`"$(ConvertTo-HtmlAttr $featured.Cover)`" alt=`"`" /></a>" } else { '' }
  $featuredHtml = @"
<div class="blog-featured" id="blog-featured-slot">$fImg
            <div class="blog-featured-text">
              <span class="kicker">Featured &middot; $(Format-Kicker $featured)</span>
              <h2 class="blog-featured-title"><a href="$($featured.Path)">$(ConvertTo-HtmlAttr $featured.Title)</a></h2>
              <p class="blog-featured-excerpt">$(ConvertTo-HtmlAttr $featured.Description)</p>
              <a class="text-link-btn blog-read-link" href="$($featured.Path)">Read the article &rarr;</a>
            </div>
          </div>
"@
} else {
  $featuredHtml = '<div class="blog-featured" id="blog-featured-slot" hidden></div>'
}
$rest = @($published | Where-Object { $_.Slug -ne $featured.Slug })
$cardsHtml = if ($rest.Count) { ($rest | ForEach-Object { New-Card $_ }) -join "`n" } elseif (-not $featured) { '            <p class="blog-empty">New articles are on their way.</p>' } else { '' }
$gridHtml = "<div class=`"blog-grid`" id=`"blog-cards-grid`">`n$cardsHtml`n          </div>"

$source = Set-Once $source '<div class="blog-featured" id="blog-featured-slot"></div>' $featuredHtml 'empty blog featured slot'
$source = Set-Once $source '<div class="blog-grid" id="blog-cards-grid"></div>' $gridHtml 'empty blog card grid'

# ====================================================================================
# Pages
# ====================================================================================
# $meta: title, description, url; optional ogType ('article'), image, imageAlt, headExtra.
function New-Page([string]$html, [hashtable]$meta, [string]$view, [string]$articleHtml = '') {
  $title = ConvertTo-HtmlAttr $meta.title
  $desc = ConvertTo-HtmlAttr $meta.description
  $url = $meta.url

  $html = Set-Once $html '<title>[^<]*</title>' "<title>$title</title>" 'title'
  $html = Set-Once $html '<meta name="description" content="[^"]*" />' "<meta name=`"description`" content=`"$desc`" />" 'meta description'
  $html = Set-Once $html '<link rel="canonical" href="[^"]*" />' "<link rel=`"canonical`" href=`"$url`" />" 'canonical link'
  $html = Set-Once $html '<meta property="og:url" content="[^"]*" />' "<meta property=`"og:url`" content=`"$url`" />" 'og:url'
  $html = Set-Once $html '<meta property="og:title" content="[^"]*" />' "<meta property=`"og:title`" content=`"$title`" />" 'og:title'
  $html = Set-Once $html '<meta property="og:description" content="[^"]*" />' "<meta property=`"og:description`" content=`"$desc`" />" 'og:description'
  $html = Set-Once $html '<meta name="twitter:title" content="[^"]*" />' "<meta name=`"twitter:title`" content=`"$title`" />" 'twitter:title'
  $html = Set-Once $html '<meta name="twitter:description" content="[^"]*" />' "<meta name=`"twitter:description`" content=`"$desc`" />" 'twitter:description'

  if ($meta.ogType -eq 'article') {
    $html = Set-Once $html '<meta property="og:type" content="website" />' '<meta property="og:type" content="article" />' 'og:type'
  }
  if ($meta.image) {
    $img = ConvertTo-HtmlAttr $meta.image
    $html = Set-Once $html '<meta property="og:image" content="[^"]*" />' "<meta property=`"og:image`" content=`"$img`" />" 'og:image'
    $html = Set-Once $html '<meta name="twitter:image" content="[^"]*" />' "<meta name=`"twitter:image`" content=`"$img`" />" 'twitter:image'
    $html = Set-Once $html '<meta property="og:image:alt" content="[^"]*" />' "<meta property=`"og:image:alt`" content=`"$(ConvertTo-HtmlAttr $meta.imageAlt)`" />" 'og:image:alt'
    $html = Set-Once $html '[ \t]*<meta property="og:image:width" content="[^"]*" />\r?\n' '' 'og:image:width'
    $html = Set-Once $html '[ \t]*<meta property="og:image:height" content="[^"]*" />\r?\n' '' 'og:image:height'
  }
  if ($meta.headExtra) { $html = Set-Once $html '</head>' ($meta.headExtra + "`n</head>") 'closing head tag' }

  if ($articleHtml) {
    $html = Set-Once $html '<div id="view-blog" class="view-hidden">' ($articleHtml + "`n`n    <div id=`"view-blog`" class=`"view-hidden`">") 'blog section'
  }

  # Open this page on its own section: show it, hide home.
  if ($view -ne 'home') {
    $html = Set-Once $html '<div id="view-home">' '<div id="view-home" class="view-hidden">' 'home section'
    if ($view -ne 'article') {
      $html = Set-Once $html ('<div id="view-' + $view + '" class="view-hidden">') ('<div id="view-' + $view + '">') "$view section"
    }
  }

  # One main heading per page: the other sections' <h1> become <h2> (their styling comes from classes).
  $lines = $html -split "`n"
  $current = $null
  $h1Kept = 0
  for ($i = 0; $i -lt $lines.Length; $i++) {
    $m = [regex]::Match($lines[$i], '<div id="view-([a-z-]+)"')
    if ($m.Success) { $current = $m.Groups[1].Value }
    if ($lines[$i] -match '<h1[\s>]') {
      if (-not $current) { throw "index.html line $($i + 1): <h1> outside a section." }
      if ($lines[$i] -notmatch '</h1>') { throw "index.html line $($i + 1): <h1> must open and close on one line." }
      if ($current -eq $view) { $h1Kept++ } else { $lines[$i] = $lines[$i] -replace '<h1(?=[\s>])', '<h2' -replace '</h1>', '</h2>' }
    }
  }
  if ($h1Kept -ne 1) { throw "Section '$view' should have exactly one <h1>; found $h1Kept." }
  return ($lines -join "`n")
}

function Write-Page([string]$path, [string]$html) {
  $dir = if ($path -eq '/') { $out } else { Join-Path $out $path.Trim('/') }
  New-Item -ItemType Directory -Force $dir | Out-Null
  [System.IO.File]::WriteAllText((Join-Path $dir 'index.html'), $html, $utf8)
}

# ---------- fresh output folder with the static files ----------
if (Test-Path $out) { Remove-Item -Recurse -Force $out }
New-Item -ItemType Directory -Force $out | Out-Null
foreach ($item in 'assets', 'js', 'styles', 'admin') { Copy-Item -Recurse (Join-Path $root $item) (Join-Path $out $item) }
foreach ($item in 'CNAME', 'robots.txt') { Copy-Item (Join-Path $root $item) (Join-Path $out $item) }

# ---------- one page per section ----------
$seen = @{}
foreach ($route in $config.routes) {
  if ($seen.ContainsKey($route.view)) { throw "routes.json lists '$($route.view)' twice." }
  $seen[$route.view] = $true
  if ($route.title.Length -gt 65) { Write-Warning "Title for '$($route.view)' is $($route.title.Length) characters; Google shows about 60." }
  Write-Page $route.path (New-Page $source @{ title = $route.title; description = $route.description; url = $site + $route.path } $route.view)
  Write-Host ("  page     {0,-16} {1}" -f $route.path, $route.title)
}
if (-not $seen.ContainsKey('home')) { throw "routes.json has no home route." }
if ($seen.ContainsKey('article')) { throw "routes.json may not use the view name 'article'." }

# ---------- one page per published article ----------
foreach ($p in $published) {
  $others = @($published | Where-Object { $_.Slug -ne $p.Slug } | Select-Object -First 3)
  $more = if ($others.Count) { @"

          <section class="article-more">
            <h2 class="article-more-title">More from the blog</h2>
            <div class="blog-grid">
$(($others | ForEach-Object { New-Card $_ }) -join "`n")
            </div>
          </section>
"@ } else { '' }
  $coverHtml = if ($p.Cover) { "`n          <figure class=`"article-cover`"><img src=`"$(ConvertTo-HtmlAttr $p.Cover)`" alt=`"$(ConvertTo-HtmlAttr $p.CoverAlt)`" /></figure>" } else { '' }
  $updatedHtml = if ($p.Updated) { " &middot; Updated <time datetime=`"$($p.Updated.ToString('yyyy-MM-dd', $inv))`">$(Format-Date $p.Updated)</time>" } else { '' }
  $article = @"
    <div id="view-article" data-path="$($p.Path)">
      <article class="section-white article-page">
        <div class="container article-wrap">
          <nav class="article-crumbs" aria-label="Breadcrumb"><a href="/blog/" data-route="blog">Blog</a><span aria-hidden="true">/</span><span>$(ConvertTo-HtmlAttr $p.Category)</span></nav>
          <span class="kicker">$(Format-Kicker $p)</span>
          <h1 class="article-title">$(ConvertTo-HtmlAttr $p.Title)</h1>
          <p class="article-dek">$(ConvertTo-HtmlAttr $p.Description)</p>
          <p class="article-byline">By $(ConvertTo-HtmlAttr $p.Author) &middot; <time datetime="$($p.Date.ToString('yyyy-MM-dd', $inv))">$(Format-Date $p.Date)</time>$updatedHtml</p>$coverHtml
          <div class="article-body">
$($p.Body)
          </div>
          <aside class="article-cta">
            <div>
              <h2 class="article-cta-title">How ready is your organisation?</h2>
              <p>Take the free 3-minute DPDPA readiness assessment and get a gap report with clear next steps.</p>
            </div>
            <a href="/assessment/" class="btn-pill btn-cobalt" data-route="assessment">Run the free assessment &rarr;</a>
          </aside>$more
          <p class="article-back"><a href="/blog/" class="text-link-btn" data-route="blog">&larr; All articles</a></p>
        </div>
      </article>
    </div>
"@
  $ld = [ordered]@{
    '@context'       = 'https://schema.org'
    '@type'          = 'BlogPosting'
    headline         = $(if ($p.Title.Length -gt 110) { $p.Title.Substring(0, 110) } else { $p.Title })
    description      = $p.Description
    datePublished    = $p.Date.ToString('yyyy-MM-dd', $inv)
    dateModified     = $(if ($p.Updated) { $p.Updated } else { $p.Date }).ToString('yyyy-MM-dd', $inv)
    author           = [ordered]@{ '@type' = $(if ($p.Author -eq 'DPDPA Compliance') { 'Organization' } else { 'Person' }); name = $p.Author }
    publisher        = [ordered]@{ '@id' = "$site/#organization" }
    mainEntityOfPage = $p.Url
    url              = $p.Url
    articleSection   = $p.Category
    inLanguage       = 'en-IN'
  }
  if ($p.CoverAbs) { $ld['image'] = $p.CoverAbs }
  $ldJson = ($ld | ConvertTo-Json -Depth 5).Replace('<', '<').Replace('>', '>').Replace('&', '&')
  $head = "  <meta property=`"article:published_time`" content=`"$($ld.datePublished)`" />`n  <meta property=`"article:modified_time`" content=`"$($ld.dateModified)`" />`n  <script type=`"application/ld+json`">`n$ldJson`n  </script>"
  $pageTitle = if ($p.Title.Length -le 45) { "$($p.Title) | DPDPA Compliance" } else { $p.Title }
  $meta = @{ title = $pageTitle; description = $p.Description; url = $p.Url; ogType = 'article'; image = $p.CoverAbs; imageAlt = $(if ($p.CoverAlt) { $p.CoverAlt } else { $p.Title }); headExtra = $head }
  Write-Page $p.Path (New-Page $source $meta 'article' $article)
  Write-Host ("  article  {0,-16} {1}" -f $p.Date.ToString('yyyy-MM-dd', $inv), $p.Path)
}
foreach ($p in $waiting) { Write-Host ("  waiting  {0,-16} {1} (goes live on its publish date)" -f $p.Date.ToString('yyyy-MM-dd', $inv), $p.Path) }
foreach ($p in @($posts | Where-Object { $_.Draft })) { Write-Host ("  draft    {0,-16} {1}" -f '', $p.Path) }

# ---------- 404 page: the home page, kept out of search results ----------
$notFound = New-Page $source @{ title = ($config.routes | Where-Object { $_.view -eq 'home' }).title; description = ($config.routes | Where-Object { $_.view -eq 'home' }).description; url = "$site/" } 'home'
$notFound = Set-Once $notFound '[ \t]*<link rel="canonical" href="[^"]*" />\r?\n' '' 'canonical link'
$notFound = Set-Once $notFound '(?<=<meta name="viewport" content="[^"]*" />)' "`n  <meta name=`"robots`" content=`"noindex`" />" 'viewport meta'
[System.IO.File]::WriteAllText((Join-Path $out '404.html'), $notFound, $utf8)

# ---------- sitemap.xml ----------
$lastmod = $null
try { $lastmod = (& git -C $root log -1 --format=%cs 2>$null) } catch { }
if (-not $lastmod) { $lastmod = $todayDate.ToString('yyyy-MM-dd', $inv) }
$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine('<?xml version="1.0" encoding="UTF-8"?>')
[void]$sb.AppendLine('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
$entries = @($config.routes | ForEach-Object { @{ loc = $site + $_.path; lastmod = $lastmod; priority = $_.priority } })
$entries += @($published | ForEach-Object { @{ loc = $_.Url; lastmod = $(if ($_.Updated) { $_.Updated } else { $_.Date }).ToString('yyyy-MM-dd', $inv); priority = $(if ($_.IsGuide) { '0.9' } else { '0.6' }) } })
foreach ($e in $entries) {
  [void]$sb.AppendLine('  <url>')
  [void]$sb.AppendLine("    <loc>$($e.loc)</loc>")
  [void]$sb.AppendLine("    <lastmod>$($e.lastmod)</lastmod>")
  [void]$sb.AppendLine("    <priority>$($e.priority)</priority>")
  [void]$sb.AppendLine('  </url>')
}
[void]$sb.AppendLine('</urlset>')
[System.IO.File]::WriteAllText((Join-Path $out 'sitemap.xml'), $sb.ToString(), $utf8)

# ---------- blog/feed.xml (RSS) ----------
$rss = New-Object System.Text.StringBuilder
[void]$rss.AppendLine('<?xml version="1.0" encoding="UTF-8"?>')
[void]$rss.AppendLine('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">')
[void]$rss.AppendLine('  <channel>')
[void]$rss.AppendLine('    <title>DPDPA Compliance blog</title>')
[void]$rss.AppendLine("    <link>$site/blog/</link>")
[void]$rss.AppendLine("    <description>Practical articles on India's Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025.</description>")
[void]$rss.AppendLine('    <language>en-in</language>')
[void]$rss.AppendLine("    <atom:link href=`"$site/blog/feed.xml`" rel=`"self`" type=`"application/rss+xml`" />")
foreach ($p in $published) {
  [void]$rss.AppendLine('    <item>')
  [void]$rss.AppendLine("      <title>$(ConvertTo-Xml $p.Title)</title>")
  [void]$rss.AppendLine("      <link>$($p.Url)</link>")
  [void]$rss.AppendLine("      <guid isPermaLink=`"true`">$($p.Url)</guid>")
  [void]$rss.AppendLine("      <pubDate>$($p.Date.ToString('ddd, dd MMM yyyy', $inv)) 00:00:00 +0530</pubDate>")
  [void]$rss.AppendLine("      <category>$(ConvertTo-Xml $p.Category)</category>")
  [void]$rss.AppendLine("      <description>$(ConvertTo-Xml $p.Description)</description>")
  [void]$rss.AppendLine('    </item>')
}
[void]$rss.AppendLine('  </channel>')
[void]$rss.AppendLine('</rss>')
New-Item -ItemType Directory -Force (Join-Path $out 'blog') | Out-Null
[System.IO.File]::WriteAllText((Join-Path $out 'blog/feed.xml'), $rss.ToString(), $utf8)

Write-Host "Built $($config.routes.Count) pages, $($published.Count) articles ($($waiting.Count) scheduled), 404.html, sitemap.xml and blog/feed.xml into $out (today: $($todayDate.ToString('yyyy-MM-dd', $inv)), lastmod $lastmod)"

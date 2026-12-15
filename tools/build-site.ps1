<#
  Builds the deployable website into a folder (default: _site).

  index.html holds every section of the site (home, assessment, blog ...). Search engines need a
  separate address for each one, so this script writes one page per entry in js/routes.json:

    /index.html             home
    /assessment/index.html  the same page, opened on the assessment section, with its own title,
    /blog/index.html        description and canonical address ... and so on.

  It also writes sitemap.xml and 404.html, and copies assets/, js/, styles/, CNAME and robots.txt.
  Edit index.html and js/routes.json as usual; GitHub Actions (.github/workflows/pages.yml) runs this
  script on every push to main and publishes the result. To try it locally:
      powershell -ExecutionPolicy Bypass -File tools/build-site.ps1 -OutDir <some folder>

  Works in Windows PowerShell 5.1 and PowerShell 7 (pwsh on the GitHub runner).
#>
param([string]$OutDir = '_site')

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding $false

$out = if ([System.IO.Path]::IsPathRooted($OutDir)) { $OutDir } else { Join-Path $root $OutDir }
$out = [System.IO.Path]::GetFullPath($out)
if ($out.TrimEnd('\', '/') -eq $root.TrimEnd('\', '/') -or $root.StartsWith($out.TrimEnd('\', '/') + [System.IO.Path]::DirectorySeparatorChar)) {
  throw "Refusing to build into '$out': it would replace the project folder."
}

$config = [System.IO.File]::ReadAllText((Join-Path $root 'js/routes.json'), $utf8) | ConvertFrom-Json
$site = $config.site.TrimEnd('/')
$source = [System.IO.File]::ReadAllText((Join-Path $root 'index.html'), $utf8)

function ConvertTo-HtmlAttr([string]$s) {
  return $s.Replace('&', '&amp;').Replace('"', '&quot;').Replace('<', '&lt;').Replace('>', '&gt;')
}

# Replace the single match of $pattern with $value; stop the build if it is missing or repeated,
# so a change to index.html can never publish pages with the wrong title or address.
function Set-Once([string]$html, [string]$pattern, [string]$value, [string]$what) {
  $n = [regex]::Matches($html, $pattern).Count
  if ($n -ne 1) { throw "index.html: expected exactly one $what, found $n." }
  $evaluator = { param($m) $value }.GetNewClosure()
  return [regex]::Replace($html, $pattern, [System.Text.RegularExpressions.MatchEvaluator] $evaluator)
}

function New-RoutePage([string]$html, $route) {
  $title = ConvertTo-HtmlAttr $route.title
  $desc = ConvertTo-HtmlAttr $route.description
  $url = $site + $route.path

  $html = Set-Once $html '<title>[^<]*</title>' "<title>$title</title>" 'title'
  $html = Set-Once $html '<meta name="description" content="[^"]*" />' "<meta name=`"description`" content=`"$desc`" />" 'meta description'
  $html = Set-Once $html '<link rel="canonical" href="[^"]*" />' "<link rel=`"canonical`" href=`"$url`" />" 'canonical link'
  $html = Set-Once $html '<meta property="og:url" content="[^"]*" />' "<meta property=`"og:url`" content=`"$url`" />" 'og:url'
  $html = Set-Once $html '<meta property="og:title" content="[^"]*" />' "<meta property=`"og:title`" content=`"$title`" />" 'og:title'
  $html = Set-Once $html '<meta property="og:description" content="[^"]*" />' "<meta property=`"og:description`" content=`"$desc`" />" 'og:description'
  $html = Set-Once $html '<meta name="twitter:title" content="[^"]*" />' "<meta name=`"twitter:title`" content=`"$title`" />" 'twitter:title'
  $html = Set-Once $html '<meta name="twitter:description" content="[^"]*" />' "<meta name=`"twitter:description`" content=`"$desc`" />" 'twitter:description'

  # Open this page on its own section: show it, hide home.
  $view = $route.view
  if ($view -ne 'home') {
    $html = Set-Once $html '<div id="view-home">' '<div id="view-home" class="view-hidden">' 'home section'
    $html = Set-Once $html ('<div id="view-' + $view + '" class="view-hidden">') ('<div id="view-' + $view + '">') "$view section"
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

# ---------- fresh output folder with the static files ----------
if (Test-Path $out) { Remove-Item -Recurse -Force $out }
New-Item -ItemType Directory -Force $out | Out-Null
foreach ($item in 'assets', 'js', 'styles') { Copy-Item -Recurse (Join-Path $root $item) (Join-Path $out $item) }
foreach ($item in 'CNAME', 'robots.txt') { Copy-Item (Join-Path $root $item) (Join-Path $out $item) }

# ---------- one page per route ----------
$seen = @{}
foreach ($route in $config.routes) {
  if ($seen.ContainsKey($route.view)) { throw "routes.json lists '$($route.view)' twice." }
  $seen[$route.view] = $true
  if ($route.title.Length -gt 65) { Write-Warning "Title for '$($route.view)' is $($route.title.Length) characters; Google shows about 60." }
  $page = New-RoutePage $source $route
  $dir = if ($route.path -eq '/') { $out } else { Join-Path $out $route.path.Trim('/') }
  New-Item -ItemType Directory -Force $dir | Out-Null
  [System.IO.File]::WriteAllText((Join-Path $dir 'index.html'), $page, $utf8)
  Write-Host ("  page  {0,-14} {1}" -f $route.path, $route.title)
}
if (-not $seen.ContainsKey('home')) { throw "routes.json has no home route." }

# ---------- 404 page: the home page, kept out of search results ----------
$notFound = New-RoutePage $source ($config.routes | Where-Object { $_.view -eq 'home' })
$notFound = Set-Once $notFound '[ \t]*<link rel="canonical" href="[^"]*" />\r?\n' '' 'canonical link'
$notFound = Set-Once $notFound '(?<=<meta name="viewport" content="[^"]*" />)' "`n  <meta name=`"robots`" content=`"noindex`" />" 'viewport meta'
[System.IO.File]::WriteAllText((Join-Path $out '404.html'), $notFound, $utf8)

# ---------- sitemap.xml ----------
$lastmod = $null
try { $lastmod = (& git -C $root log -1 --format=%cs 2>$null) } catch { }
if (-not $lastmod) { $lastmod = (Get-Date).ToUniversalTime().ToString('yyyy-MM-dd') }
$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine('<?xml version="1.0" encoding="UTF-8"?>')
[void]$sb.AppendLine('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
foreach ($route in $config.routes) {
  [void]$sb.AppendLine('  <url>')
  [void]$sb.AppendLine("    <loc>$site$($route.path)</loc>")
  [void]$sb.AppendLine("    <lastmod>$lastmod</lastmod>")
  [void]$sb.AppendLine("    <priority>$($route.priority)</priority>")
  [void]$sb.AppendLine('  </url>')
}
[void]$sb.AppendLine('</urlset>')
[System.IO.File]::WriteAllText((Join-Path $out 'sitemap.xml'), $sb.ToString(), $utf8)

Write-Host "Built $($config.routes.Count) pages, 404.html and sitemap.xml (lastmod $lastmod) into $out"

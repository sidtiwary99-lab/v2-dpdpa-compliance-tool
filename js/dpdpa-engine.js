/* ==========================================================================
   DPDPA Readiness Review — question bank and scoring engine (pure, no DOM).
   Legal position verified: 12 December 2026.
   ========================================================================== */

export const CONFIG = {
  PRODUCT: 'DPDPA Readiness Review',
  LEAD_ENDPOINT: 'https://script.google.com/macros/s/AKfycbyHhE11v6A7qgIlSirXQHWkCrtUzf1mPlc-gzeeIovmJsU1R2cARi3mL0nUpkvYx2ZlfA/exec',                                 // optional: URL that receives lead and assessment JSON (POST). Empty = nothing is sent.
  RETENTION_MONTHS: 24,
  NOTICE_VERSION: 'Privacy Notice v1.1 (13 Dec 2026)',
  DEADLINE_ISO: '2027-05-13T00:00:00+05:30',         // DPDP Rules, 2025: Rules 3, 5–16, 22, 23 in force
  LEGAL_VERIFIED_ON: '12 December 2026',
  TARGET_SCORE: 95,
  PHASE_WEEKS: [4, 4],                               // Phase 1 diagnose, Phase 2 remediate; Phase 3 is ongoing
  RISK_THRESHOLD: 80
};

/* ---------- utilities ---------- */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
export const pad = (n, l = 2) => String(n).padStart(l, '0');
export const DAY = 86400000;
export const DEADLINE = Date.parse(CONFIG.DEADLINE_ISO);
export const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
  const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); }));
const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 48) || 'organisation';

/* IST date helpers (all displayed dates are IST) */
const TZ = 'Asia/Kolkata';
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const istFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
function istParts(ms) { const o = {}; istFmt.formatToParts(new Date(ms)).forEach(p => { o[p.type] = p.value; }); return { y: +o.year, m: +o.month, d: +o.day, hh: o.hour, mm: o.minute, ss: o.second }; }
export const istDay = ms => { const p = istParts(ms); return Date.UTC(p.y, p.m - 1, p.d, 12); };   // calendar day (UTC noon)
export const fmtDay = t => { const d = new Date(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
export const fmtDayShort = t => { const d = new Date(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };
export const fmtStamp = ms => { const p = istParts(ms); return `${p.d} ${MON[p.m - 1]} ${p.y}, ${p.hh}:${p.mm} IST`; };
export const isoIST = ms => { const p = istParts(ms); return `${p.y}-${pad(p.m)}-${pad(p.d)}T${p.hh}:${p.mm}:${p.ss}+05:30`; };
export const ymd = ms => { const p = istParts(ms); return `${p.y}${pad(p.m)}${pad(p.d)}`; };

/* ==========================================================================
   Legal constants (source of truth — do not alter)
   ========================================================================== */
export const BANDS = [
  { min: 80, key: 'adv', name: 'Advanced readiness', verdict: 'Most obligations are addressed. The focus should now be on documentation, testing and ongoing monitoring.' },
  { min: 60, key: 'dev', name: 'Moderate readiness', verdict: 'A sound foundation is in place. The remaining gaps are specific and can be closed before 13 May 2027.' },
  { min: 40, key: 'high', name: 'Limited readiness', verdict: 'Foundational measures are in place, but significant gaps remain in areas that carry the highest penalties.' },
  { min: 0, key: 'crit', name: 'Low readiness', verdict: 'Core obligations under the Act are largely unaddressed. A structured compliance programme should begin now.' }
];
export const HEADS = [
  { id: 1, ref: 'Sec. 8(5)', label: 'Failure to take reasonable security safeguards to prevent a personal data breach', cap: 250 },
  { id: 2, ref: 'Sec. 8(6)', label: 'Failure to intimate a personal data breach to the Board or affected Data Principals', cap: 200 },
  { id: 3, ref: 'Sec. 9', label: 'Breach of additional obligations in relation to children', cap: 200 },
  { id: 7, ref: 'Schedule, item 7', label: 'Breach of any other provision of the Act or the Rules', cap: 50 }
];
export const HEAD_STATUS = { ind: 'Gap identified', not: 'No gap identified', und: 'To be confirmed', na: 'Not applicable' };

/* ==========================================================================
   Question bank (v2): eleven control areas, one conditional on Q2, one with
   its own applicability screen (Q4). Points in each scored part sum to 10.
   ========================================================================== */
const O = (id, label, pts, s, gap, rec, phase, pri, qw = false) => ({ id, label, pts, s, gap, rec, phase, pri, qw });
const X = (id, label, pts = 0, critical = false) => ({ id, label, pts, critical, x: true });
const C = (id, label) => ({ id, label });

/* Question ids with special handling */
export const QK = { GOV: 'Q1', MAP: 'Q2', NC: 'Q3', TRK: 'Q4', HR: 'Q5', KIDS: 'Q6', SEC: 'Q7', BR: 'Q8', VEN: 'Q9', RTS: 'Q10', RET: 'Q11' };

export const QUESTIONS = [
  { id: 'Q1', key: 'governance', name: 'Accountability and governance', short: 'Governance', weight: 7, ref: 'Secs. 8(1), 8(4)', head: 7,
    title: 'Who is accountable for data protection in your organisation?',
    why: 'The Act places responsibility for compliance on the Data Fiduciary, including for processing carried out by its Data Processors (Sec. 8(1)). The Data Fiduciary must also implement appropriate technical and organisational measures to ensure effective observance of the Act and the Rules (Sec. 8(4)).',
    parts: [
      { id: 'B', kind: 'multi', scored: true, label: 'Which of the following governance measures are in place?', options: [
        O('B1', 'A designated privacy lead or Data Protection Officer with defined authority and a reporting line to senior management', 2.5, 'Designated privacy lead', 'No designated privacy lead', 'Designate a privacy lead with defined authority and a reporting line to the board or senior management.', 1, 'High'),
        O('B2', 'A data protection policy and operating procedures approved by management', 2, 'Approved policy and procedures', 'No approved policy framework', 'Adopt a data protection policy and supporting procedures approved by the board or senior management.', 2, 'Medium'),
        O('B3', 'Role-based data protection training, completed at least annually', 2, 'Annual role-based training', 'No structured training', 'Deliver role-based training to staff who handle personal data and track completion.', 3, 'Medium'),
        O('B4', 'Impact assessments before launching new products, vendors or high-risk processing', 2, 'Impact assessments in use', 'No impact assessments', 'Introduce Data Protection Impact Assessments for new or high-risk processing.', 2, 'Medium'),
        O('B5', 'Periodic internal or independent audits of data protection controls', 1.5, 'Periodic audits', 'No periodic audits', 'Schedule an internal readiness audit before 13 May 2027 and periodic audits thereafter.', 3, 'Medium')
      ], exclusive: [X('X0', 'None of these measures are in place')] }
    ] },

  { id: 'Q2', key: 'data_map', name: 'Personal data inventory', short: 'Inventory', weight: 8, ref: 'Secs. 4, 6(1), 8(1)', head: 7,
    title: 'What personal data does your organisation process, and how is it recorded?',
    why: 'An accurate inventory underpins every other obligation. Without one, an organisation cannot issue a complete notice, respond to requests from Data Principals or assess the impact of a personal data breach.',
    parts: [
      { id: 'A1', kind: 'multi', scored: false, label: 'Whose personal data do you process?', options: [C('customers', 'Customers and end users'), C('employees', 'Employees and job applicants'), C('business', 'Business contacts (vendors, partners, prospects)'), C('children', 'Children (under 18)'), C('guardian', 'Persons with disability acting through a lawful guardian'), C('patients', 'Patients')], exclusive: [] },
      { id: 'A2', kind: 'multi', scored: false, label: 'Do you process any of these higher-risk categories?', options: [C('financial', 'Financial or payment data'), C('health', 'Health or medical data'), C('biometric', 'Biometric data'), C('govid', 'Government identifiers (Aadhaar, PAN, passport)'), C('location', 'Precise location data')], exclusive: [C('none', 'None of these')] },
      { id: 'B', kind: 'multi', scored: true, label: 'How is personal data recorded and tracked?', options: [
        O('B1', 'A register records each data set, where it is stored and who can access it', 3, 'Personal data register', 'No personal data register', 'Build a register of personal data across systems, functions, vendors and storage locations.', 1, 'High'),
        O('B2', 'Each data set is linked to a specified purpose and a lawful ground (consent or a legitimate use)', 3, 'Purposes and lawful grounds recorded', 'Purposes and lawful grounds not recorded', 'Record a specified purpose and a ground under Sec. 6 (consent) or Sec. 7 (legitimate use) for each data set; flag data with no ground for erasure.', 1, 'High'),
        O('B3', 'Internal recipients, Data Processors and third parties are recorded for each data set', 2, 'Data flows recorded', 'Data flows not recorded', 'Record the internal teams, Data Processors and third parties that receive each data set.', 1, 'Medium'),
        O('B4', 'The register has been reviewed within the last twelve months', 2, 'Register reviewed within 12 months', 'Register not kept current', 'Review the register annually and whenever systems, vendors or purposes change.', 3, 'Medium')
      ], exclusive: [X('X0', 'Personal data has not been inventoried')] }
    ] },

  { id: 'Q3', key: 'notice_consent', name: 'Notice and consent', short: 'Notice & consent', weight: 16, ref: 'Secs. 5, 6; Rule 3', head: 7,
    title: 'How do you inform individuals and obtain their consent?',
    why: 'Consent is valid only if it is free, specific, informed, unconditional and unambiguous, and is preceded or accompanied by a notice meeting Rule 3. The Data Fiduciary bears the burden of proving that notice was given and consent obtained (Sec. 6(10)).',
    parts: [{ id: 'B', kind: 'multi', scored: true, label: 'Select every statement that applies.', options: [
      O('B1', 'A standalone notice is given at or before collection, separate from the terms of use', 1.5, 'Standalone notice at collection', 'Notice not standalone or not given at collection', 'Present a standalone notice at or before each point of collection, independent of other terms (Rule 3).', 2, 'High'),
      O('B2', 'The notice itemises the personal data collected and the specified purpose of each item', 1.5, 'Itemised data and purposes', 'Data and purposes not itemised', 'Itemise each data element against its specified purpose and the goods, services or uses it enables.', 2, 'High'),
      O('B3', 'The notice explains how to withdraw consent, exercise rights and complain to the Board', 1, 'Withdrawal, rights and complaint route disclosed', 'Withdrawal, rights or complaint route not disclosed', 'Disclose how to withdraw consent, exercise rights and make a complaint to the Board.', 2, 'Medium', true),
      O('B4', 'The notice is available in English and in languages of the Eighth Schedule', 0.5, 'Indian-language versions', 'No Indian-language versions', 'Offer the notice in English and in Eighth Schedule languages, prioritising those of your users (Sec. 5(3)).', 2, 'Medium'),
      O('B5', 'Consent is given by a clear affirmative action, with no pre-ticked boxes or implied consent', 1.5, 'Affirmative consent', 'Consent not affirmative', 'Replace pre-ticked or implied consent with unticked, affirmative opt-ins.', 2, 'Immediate', true),
      O('B6', 'Consent is sought separately for each purpose and is not bundled with the terms of use', 1.5, 'Purpose-specific consent', 'Consent bundled with terms', 'Separate consent by purpose and from acceptance of the terms of use.', 2, 'High'),
      O('B7', 'Withdrawal is as easy as giving consent, and stops processing by you and your Data Processors', 1, 'Effective withdrawal', 'Withdrawal not operationalised', 'Make withdrawal as easy as giving consent and cause processing, including by Data Processors, to cease (Sec. 6(4), 6(6)).', 3, 'High'),
      O('B8', 'Consent records are timestamped and linked to the notice version presented', 1, 'Consent records kept', 'No consent records', 'Log each consent event with the notice version, purpose and timestamp to discharge the burden under Sec. 6(10).', 3, 'High'),
      O('B9', 'Individuals who consented before commencement have been, or will be, sent a notice', 0.5, 'Notice to existing Data Principals', 'No notice planned for existing Data Principals', 'Send a notice under Sec. 5(2) to Data Principals whose consent was obtained before commencement.', 3, 'Medium')
    ], exclusive: [X('X1', 'We rely on a website privacy policy and acceptance of the terms of use', 1, true), X('X0', 'We neither give a notice nor seek consent', 0, true)] }] },

  { id: 'Q4', key: 'tracking', name: 'Digital tracking and marketing', short: 'Tracking', weight: 6, ref: 'Secs. 5, 6, 8(2); Rule 4', head: 7,
    title: 'How do you manage cookies, analytics and digital marketing?',
    why: 'Analytics tags, advertising pixels, SDKs and marketing messages involve the processing of personal data. Where consent is the ground relied on, it must be obtained before the processing begins and be capable of withdrawal, including through a Consent Manager registered with the Board.',
    parts: [
      { id: 'A', kind: 'single', scored: false, label: 'Do you use cookies, analytics, advertising pixels or digital marketing?', options: [C('yes', 'Yes'), C('no', 'No')], exclusive: [] },
      { id: 'B', kind: 'multi', scored: true, cond: 'yes', label: 'Which of these controls are in place?', options: [
        O('B1', 'Non-essential cookies, pixels and SDKs load only after consent is given', 2.5, 'Tracking gated by consent', 'Tracking runs before consent', 'Block non-essential cookies, pixels and SDKs until the Data Principal has consented.', 2, 'High'),
        O('B2', 'The consent banner presents accept and reject options with equal prominence', 1.5, 'Balanced consent banner', 'Consent banner nudges acceptance', 'Present accept and reject options with equal prominence and no pre-selected choices.', 2, 'High'),
        O('B3', 'Marketing by email, SMS or messaging apps is sent only with purpose-specific consent and honours opt-outs', 2, 'Marketing consent and opt-outs', 'Marketing consent not purpose-specific', 'Obtain separate consent for marketing communications and honour opt-outs across every channel.', 2, 'High'),
        O('B4', 'Analytics and advertising partners receiving personal data are disclosed and engaged under contract', 2, 'Ad-tech partners disclosed', 'Ad-tech data sharing not disclosed', 'Disclose analytics and advertising recipients in the notice and engage Data Processors under valid contracts (Sec. 8(2)).', 3, 'Medium'),
        O('B5', 'Consent preferences are synchronised across channels and can be managed through a registered Consent Manager', 2, 'Preferences synchronised', 'Preferences not synchronised', 'Centralise consent preferences across website, app and CRM, and plan for requests made through registered Consent Managers (Sec. 6(7)–(9); Rule 4).', 3, 'Medium')
      ], exclusive: [X('X0', 'None of these controls are in place')] }
    ] },

  { id: 'Q5', key: 'workforce', name: 'Workforce personal data', short: 'Workforce', weight: 5, ref: 'Secs. 7(i), 8(2), 8(7)', head: 7,
    title: 'How do you handle personal data of employees and job applicants?',
    why: 'Processing for the purposes of employment is a legitimate use under Sec. 7(i), but processing that goes beyond those purposes requires consent. Workforce data is also subject to the security, retention and Data Processor obligations that apply to all personal data.',
    parts: [{ id: 'B', kind: 'multi', scored: true, label: 'Select every statement that applies.', options: [
      O('B1', 'HR processing is mapped to the legitimate use for employment, with consent sought for anything beyond it', 2.5, 'HR processing grounds mapped', 'HR processing grounds not mapped', 'Map each HR activity to Sec. 7(i) and obtain consent for purposes beyond employment, such as wellness programmes or publicity.', 1, 'High'),
      O('B2', 'Employees and applicants receive a privacy statement on the data processed and why', 2, 'Workforce privacy statement', 'No workforce privacy statement', 'Issue a privacy statement to employees and applicants describing the data processed, the purposes and how to raise a concern.', 2, 'Medium'),
      O('B3', 'Records of unsuccessful candidates and former employees are erased once no longer required', 2, 'HR retention periods applied', 'HR data retained beyond purpose', 'Set retention periods for candidate and former-employee records and erase them on expiry, subject to legal retention (Sec. 8(7)).', 3, 'Medium'),
      O('B4', 'Access to HR, payroll and background-verification records is restricted on a need-to-know basis', 2, 'HR access restricted', 'HR records broadly accessible', 'Restrict access to HR, payroll and background-verification records on a need-to-know basis.', 3, 'High'),
      O('B5', 'Payroll, HRMS and background-verification vendors are engaged under contracts with data protection terms', 1.5, 'HR vendor contracts', 'HR vendor contracts lack data protection terms', 'Add data protection terms to contracts with payroll, HRMS and background-verification vendors (Sec. 8(2)).', 3, 'Medium')
    ], exclusive: [X('X0', 'Workforce data is outside our privacy controls')] }] },

  { id: 'Q6', key: 'children', name: 'Children and persons with disability', short: 'Children', weight: 8, ref: 'Sec. 9; Rules 10–12', head: 3, penalty: 'Up to ₹200 crore',
    title: 'What safeguards apply to personal data of children and persons with disability?',
    why: 'Before processing the personal data of a child, a Data Fiduciary must obtain the verifiable consent of the parent or lawful guardian. Tracking, behavioural monitoring and targeted advertising directed at children are prohibited. Breach of these obligations can attract a penalty of up to ₹200 crore.',
    parts: [
      { id: 'A', kind: 'single', scored: false, label: 'Do you process personal data of children (under 18) or of persons with disability acting through a lawful guardian?', options: [C('yes', 'Yes'), C('no', 'No'), C('unsure', 'Not sure')], exclusive: [] },
      { id: 'B', kind: 'multi', scored: true, cond: 'yes', label: 'Which safeguards are in place?', options: [
        O('B1', 'Age-gating identifies users under 18 at onboarding', 2, 'Age-gating', 'No age-gating', 'Introduce age-gating at onboarding to identify users under 18.', 3, 'High'),
        O('B2', 'Verifiable consent of the parent is obtained, confirming that the parent is an identifiable adult', 3, 'Verifiable consent of the parent', 'No verifiable consent of the parent', 'Implement a mechanism under Rule 10 to obtain verifiable consent of the parent, using reliable existing details or a virtual token.', 3, 'Immediate'),
        O('B3', 'No tracking, behavioural monitoring or targeted advertising is directed at children', 3, 'No tracking or targeted advertising of children', 'Children may be tracked or targeted', 'Disable tracking, behavioural monitoring and targeted advertising for child users (Sec. 9(3)).', 2, 'Immediate'),
        O('B4', 'The appointment of a lawful guardian is verified before relying on their consent', 1, 'Lawful guardian verified', 'Lawful guardian not verified', 'Verify the appointment of the lawful guardian before relying on their consent (Rule 11).', 3, 'Medium'),
        O('B5', 'Any exemption relied on (for example, educational or healthcare) is assessed and recorded', 1, 'Exemptions recorded', 'Exemptions not assessed', 'Assess and record any exemption relied on under the Fourth Schedule.', 1, 'Medium')
      ], exclusive: [X('X0', 'None of these safeguards are in place', 0, true)] }
    ] },

  { id: 'Q7', key: 'security', name: 'Reasonable security safeguards', short: 'Security', weight: 15, ref: 'Sec. 8(5); Rule 6', head: 1, penalty: 'Up to ₹250 crore',
    title: 'Which security safeguards protect personal data in your custody?',
    why: 'A failure to take reasonable security safeguards to prevent a personal data breach attracts the highest penalty under the Act, up to ₹250 crore for each instance. Rule 6 prescribes the minimum measures.',
    parts: [{ id: 'B', kind: 'multi', scored: true, label: 'Select every safeguard in place.', options: [
      O('B1', 'Encryption, obfuscation, masking or virtual tokens protect personal data', 2, 'Encryption and masking', 'Data not encrypted or masked', 'Encrypt personal data at rest and in transit, and mask or tokenise it where full values are not required.', 3, 'Immediate'),
      O('B2', 'Access is role-based and protected by multi-factor authentication', 2, 'Role-based access and MFA', 'Weak access control', 'Enforce least-privilege, role-based access and multi-factor authentication for systems holding personal data.', 3, 'Immediate'),
      O('B3', 'Access is logged and monitored to detect unauthorised use', 1.5, 'Logging and monitoring', 'No access monitoring', 'Enable logging of access to personal data, with monitoring and periodic review.', 3, 'High'),
      O('B4', 'Logs and relevant personal data are retained for at least one year', 1.5, 'One-year log retention', 'Logs retained for less than one year', 'Retain logs and relevant personal data for at least one year to support detection and investigation.', 3, 'High'),
      O('B5', 'Backups are tested and continuity measures are in place', 1.5, 'Tested backups and continuity', 'Continuity not assured', 'Implement and test backups and continuity measures for systems holding personal data.', 3, 'High'),
      O('B6', 'Controls are tested periodically (VAPT) or certified (ISO 27001, SOC 2)', 1.5, 'Independent testing or certification', 'No independent security testing', 'Commission periodic vulnerability assessment and penetration testing, and benchmark controls against a recognised standard.', 3, 'Medium')
    ], exclusive: [X('X0', 'There are no formal security controls')] }] },

  { id: 'Q8', key: 'breach', name: 'Personal data breach response', short: 'Breach', weight: 12, ref: 'Sec. 8(6); Rule 7', head: 2, penalty: 'Up to ₹200 crore',
    title: 'How would your organisation respond to a personal data breach?',
    why: 'There is no materiality threshold. Each personal data breach must be intimated to every affected Data Principal and to the Board without delay, followed by a detailed report to the Board within 72 hours. Cyber security incidents must separately be reported to CERT-In within six hours.',
    parts: [{ id: 'B', kind: 'multi', scored: true, label: 'Select every statement that applies.', options: [
      O('B1', 'A documented response plan assigns named roles and provides round-the-clock escalation', 2.5, 'Breach response plan', 'No breach response plan', 'Adopt a personal data breach response plan with named owners, escalation paths and decision records.', 2, 'Immediate'),
      O('B2', 'Templates are ready to inform affected Data Principals of the nature, extent, likely impact and mitigation of a breach', 2, 'Data Principal intimation templates', 'No intimation templates for Data Principals', 'Prepare Rule 7 intimation templates for affected Data Principals.', 2, 'High', true),
      O('B3', 'A procedure exists to intimate the Board without delay and file a detailed report within 72 hours', 2.5, 'Board intimation within 72 hours', 'No procedure to intimate the Board', 'Establish a two-stage procedure: intimation to the Board without delay, then a detailed report within 72 hours (Rule 7(2)).', 2, 'Immediate'),
      O('B4', 'The procedure is aligned with six-hour incident reporting to CERT-In', 1.5, 'CERT-In alignment', 'CERT-In reporting not aligned', 'Integrate six-hour CERT-In reporting into the same procedure.', 2, 'High'),
      O('B5', 'The plan has been tested through a simulation within the last twelve months', 1.5, 'Plan tested within 12 months', 'Plan untested', 'Run a breach simulation before 13 May 2027 and annually thereafter.', 3, 'Medium')
    ], exclusive: [X('X0', 'There is no breach response plan', 0, true)] }] },

  { id: 'Q9', key: 'vendors', name: 'Data Processors and cross-border transfers', short: 'Processors', weight: 8, ref: 'Secs. 8(1), 8(2), 16; Rule 15', head: 7,
    title: 'How do you govern vendors that process personal data, and transfers outside India?',
    why: 'A Data Fiduciary remains responsible for processing carried out on its behalf and may engage a Data Processor only under a valid contract. Transfers outside India are subject to any restriction notified by the Central Government, and stricter sectoral requirements continue to apply.',
    parts: [{ id: 'B', kind: 'multi', scored: true, label: 'Select every statement that applies.', options: [
      O('B1', 'A register lists every Data Processor and the personal data it processes', 2, 'Data Processor register', 'No Data Processor register', 'Compile a register of Data Processors and the personal data each processes.', 1, 'Medium'),
      O('B2', 'Contracts cover purpose limitation, security, breach notification, erasure on exit and sub-processing', 3, 'Valid contracts with Data Processors', 'Contracts lack data protection terms', 'Engage each Data Processor only under a valid contract with data protection terms (Sec. 8(2)).', 3, 'High'),
      O('B3', 'Data Processors are assessed before onboarding and reviewed periodically', 2, 'Vendor due diligence', 'No vendor due diligence', 'Introduce risk-based due diligence before onboarding and periodic reviews of Data Processors.', 3, 'Medium'),
      O('B4', 'Storage and transfers outside India are mapped and checked against Sec. 16 restrictions', 2, 'Cross-border transfers mapped', 'Cross-border transfers not mapped', 'Map storage and transfers outside India and monitor restrictions notified under Sec. 16.', 1, 'Medium'),
      O('B5', 'Sectoral localisation requirements (for example, RBI payment data storage) have been assessed', 1, 'Sectoral localisation assessed', 'Sectoral localisation not assessed', 'Assess sectoral localisation requirements, which prevail where stricter (Sec. 16(2)).', 1, 'Medium')
    ], exclusive: [X('X0', 'Vendor contracts do not address data protection')] }] },

  { id: 'Q10', key: 'rights', name: 'Data Principal rights and grievances', short: 'Rights', weight: 8, ref: 'Secs. 8(9), 11–14; Rules 9, 14', head: 7,
    title: 'How can individuals exercise their rights and raise grievances?',
    why: 'Data Principals may seek access, correction, completion, updating and erasure of their personal data, and may nominate a representative. They must exhaust the grievance mechanism of the Data Fiduciary before approaching the Board.',
    parts: [{ id: 'B', kind: 'multi', scored: true, label: 'Select every statement that applies.', options: [
      O('B1', 'The business contact details of a Data Protection Officer or designated person are published', 2, 'Privacy contact published', 'No privacy contact published', 'Publish the business contact information of a Data Protection Officer or designated person on the website or app (Rule 9).', 2, 'High', true),
      O('B2', 'A published channel accepts requests for access, correction, updating and erasure', 2, 'Rights request channel', 'No published channel for rights requests', 'Publish on the website or app the means by which Data Principals may exercise their rights (Rule 14).', 3, 'High'),
      O('B3', 'Identity is verified before a request is fulfilled', 1, 'Identity verification', 'No identity verification', 'Introduce proportionate identity verification before fulfilling requests.', 3, 'Medium'),
      O('B4', 'Grievances are resolved within a published period not exceeding 90 days', 2, 'Grievance redressal within 90 days', 'No grievance redressal period', 'Publish a grievance redressal period not exceeding 90 days (Rule 14(3)).', 2, 'High'),
      O('B5', 'Individuals can nominate a representative in the event of death or incapacity', 1, 'Nomination supported', 'Nomination not supported', 'Enable Data Principals to nominate a representative (Sec. 14).', 3, 'Medium'),
      O('B6', 'Requests, responses and timelines are recorded in a register', 2, 'Request and grievance register', 'Requests and grievances not recorded', 'Maintain a register of rights requests and grievances with response times.', 3, 'Medium')
    ], exclusive: [X('X0', 'There is no defined process')] }] },

  { id: 'Q11', key: 'lifecycle', name: 'Accuracy, retention and erasure', short: 'Retention', weight: 7, ref: 'Secs. 8(3), 8(7); Rule 8', head: 7,
    title: 'How do you keep personal data accurate, and when do you erase it?',
    why: 'Personal data used to make a decision affecting a Data Principal, or disclosed to another Data Fiduciary, must be complete, accurate and consistent. Personal data must be erased once consent is withdrawn or the specified purpose is no longer served, unless retention is required by law.',
    parts: [{ id: 'B', kind: 'multi', scored: true, label: 'Select every statement that applies.', options: [
      O('B1', 'Data used for decisions about individuals, or shared with another Data Fiduciary, is checked for accuracy and consistency', 2, 'Accuracy checks', 'Accuracy of decision-making data not assured', 'Introduce completeness, accuracy and consistency checks for data used in decisions or disclosed to other Data Fiduciaries (Sec. 8(3)).', 2, 'Medium'),
      O('B2', 'A retention schedule sets a period for each category of personal data', 2, 'Retention schedule', 'No retention schedule', 'Adopt a retention schedule linking each category of personal data to its purpose and any legal retention requirement.', 2, 'High'),
      O('B3', 'Data is erased when the purpose is served or consent is withdrawn, unless law requires retention', 2.5, 'Erasure at end of purpose', 'Data retained beyond purpose', 'Implement erasure when the specified purpose is no longer served or consent is withdrawn (Sec. 8(7)).', 3, 'High'),
      O('B4', 'Data Processors erase personal data on instruction or at the end of the contract', 1.5, 'Erasure by Data Processors', 'Erasure by Data Processors not enforced', 'Require and evidence erasure by Data Processors on instruction or termination (Sec. 8(7)(b)).', 3, 'Medium'),
      O('B5', 'Erasure is automated or scheduled, evidenced, and reflects the timelines in Rule 8', 2, 'Systematic erasure', 'Erasure not systematic', 'Automate or schedule erasure, keep evidence of each cycle and build in Rule 8 timelines, including 48 hours’ notice where applicable.', 3, 'Medium')
    ], exclusive: [X('X0', 'Personal data is retained indefinitely')] }] }
];
export const QMAP = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
export const partB = q => q.parts.find(p => p.id === 'B');
const allOpts = p => p.options.concat(p.exclusive || []);

export const PHASE_NAMES = ['Diagnose', 'Remediate', 'Sustain'];

/* Plain labels, one-line legal anchors and the function accountable for each area */
const LABEL = { Q1: 'Governance', Q2: 'Data inventory', Q3: 'Notice and consent', Q4: 'Tracking and marketing', Q5: 'Workforce data', Q6: 'Children’s data', Q7: 'Security safeguards', Q8: 'Breach response', Q9: 'Data Processors', Q10: 'Rights and grievances', Q11: 'Retention and erasure' };
const BRIEF = {
  Q1: 'The Data Fiduciary is responsible for compliance with the Act and the Rules (Sec. 8(1)).',
  Q2: 'An accurate inventory is the foundation for notice, rights handling and breach assessment.',
  Q3: 'Consent is valid only where a notice meeting Rule 3 precedes or accompanies the request, and the burden of proof rests on the Data Fiduciary (Sec. 6(10)).',
  Q4: 'Tracking technologies and marketing communications process personal data and require a valid ground before they begin.',
  Q5: 'Employment purposes are a legitimate use (Sec. 7(i)); processing beyond them requires consent.',
  Q6: 'Verifiable consent of the parent or lawful guardian is required; tracking and targeted advertising directed at children are prohibited (Sec. 9).',
  Q7: 'Carries the highest penalty under the Act: up to ₹250 crore for each instance.',
  Q8: 'Every personal data breach must be intimated to the Board and to each affected Data Principal (Sec. 8(6)).',
  Q9: 'The Data Fiduciary remains responsible for processing carried out on its behalf by a Data Processor (Sec. 8(1)).',
  Q10: 'Data Principals must exhaust the grievance mechanism of the Data Fiduciary before approaching the Board (Sec. 13(3)).',
  Q11: 'Personal data must be erased once the specified purpose is no longer served or consent is withdrawn (Sec. 8(7)).'
};
const OWNER = { Q1: 'Board / Privacy lead', Q2: 'Privacy lead', Q3: 'Legal and Product', Q4: 'Marketing and Product', Q5: 'Human resources', Q6: 'Product and Legal', Q7: 'IT and Security', Q8: 'IT and Security', Q9: 'Procurement and Legal', Q10: 'Customer operations', Q11: 'IT and Operations' };
/* Plain-language explanation shown by the "i" button next to each question */
const PLAIN = {
  Q1: 'This asks whether someone in your organisation is clearly in charge of protecting personal data, and whether there are written rules, staff training and regular checks to make sure it is done properly.',
  Q2: 'This asks what personal information you hold, whose it is, and whether you keep a list of it. For example, customer names and phone numbers in your CRM, employee records in HR, or payment details. You cannot protect data you do not know you have.',
  Q3: 'Before you collect someone’s personal information, you must tell them clearly what you are collecting and why, and get a clear “yes” from them. This asks how you do that, for example a short notice on your sign-up form and a box that people tick themselves.',
  Q4: 'This is about cookies, website analytics, advertising pixels and marketing emails or messages. Many of these collect personal information in the background. It asks whether people agree before tracking starts, and whether they can easily opt out.',
  Q5: 'This covers information about your employees and job applicants, such as ID documents, salary, attendance or background checks. You can use it for normal employment needs, but you should know what you hold, limit who can see it and tell staff how it is used.',
  Q6: 'If children under 18, or persons with a disability who act through a guardian, use your services, extra rules apply. You usually need verified consent from a parent or guardian, and you must not track children or show them targeted advertising.',
  Q7: 'This asks how you keep personal information safe from hackers, leaks and mistakes. For example, strong passwords and two-step login, encryption, limiting who can see what, keeping access logs and taking backups.',
  Q8: 'A breach is when personal information is lost, stolen, leaked or seen by the wrong people. This asks whether you have a plan to spot one, stop it, and inform the Data Protection Board and the affected people quickly.',
  Q9: 'Many businesses use outside vendors, such as cloud hosting, payroll, CRM or marketing agencies, that handle personal data for them. You remain responsible for what they do. This asks whether you have proper contracts and checks, including when data goes outside India.',
  Q10: 'People can ask to see, correct or delete their personal information, and can complain if something goes wrong. This asks whether you give them an easy way to do that and whether you respond on time.',
  Q11: 'This asks whether you keep personal information accurate and delete it once you no longer need it. Keeping data forever “just in case” is not allowed.'
};
QUESTIONS.forEach(q => { q.label = LABEL[q.id]; q.brief = BRIEF[q.id]; q.owner = OWNER[q.id]; q.plain = PLAIN[q.id]; });

/* Twelve workstreams. Phase 1 Diagnose (weeks 1 to 4), Phase 2 Remediate (weeks 5 to 8),
   Phase 3 Sustain (ongoing). ps/pe are fractions of the workstream's own phase. */
const B = (q, ...ids) => ids.map(id => [q, id]);
const WORKSTREAMS = [
  { n: 1, ph: 1, ps: 0.00, pe: 0.45, title: 'Discover collection points and systems', short: 'Collection points identified', links: B('Q2', 'B1') },
  { n: 2, ph: 1, ps: 0.20, pe: 0.85, title: 'Build the data inventory and flow map', short: 'Inventory complete', links: [...B('Q2', 'B2', 'B3'), ...B('Q9', 'B1', 'B4')] },
  { n: 3, ph: 1, ps: 0.50, pe: 1.00, title: 'Gap analysis and risk register', short: 'Risk register agreed', links: [...B('Q2', 'B4'), ...B('Q1', 'B4')] },
  { n: 4, ph: 2, ps: 0.00, pe: 0.45, title: 'Redesign notices', short: 'Notices redesigned', links: B('Q3', 'B1', 'B2', 'B3', 'B4', 'B9') },
  { n: 5, ph: 2, ps: 0.10, pe: 0.75, title: 'Consent and preference management', short: 'Consent management live', links: [...B('Q3', 'B5', 'B6', 'B7', 'B8'), ...B('Q4', 'B1', 'B2', 'B3', 'B5'), ...B('Q6', 'B1', 'B2', 'B3', 'B4', 'B5')] },
  { n: 6, ph: 2, ps: 0.05, pe: 0.55, title: 'Workforce data controls', short: 'Workforce controls in place', links: B('Q5', 'B1', 'B2', 'B3', 'B4') },
  { n: 7, ph: 2, ps: 0.00, pe: 1.00, title: 'Strengthen security safeguards', short: 'Safeguards strengthened', links: B('Q7', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6') },
  { n: 8, ph: 2, ps: 0.15, pe: 0.65, title: 'Breach response and intimation', short: 'Breach procedure tested', links: B('Q8', 'B1', 'B2', 'B3', 'B4', 'B5') },
  { n: 9, ph: 2, ps: 0.30, pe: 1.00, title: 'Vendor contracts and transfers', short: 'Vendor contracts executed', links: [...B('Q9', 'B2', 'B3', 'B5'), ...B('Q4', 'B4'), ...B('Q5', 'B5')] },
  { n: 10, ph: 2, ps: 0.30, pe: 0.90, title: 'Rights and grievance handling', short: 'Rights channel live', links: B('Q10', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6') },
  { n: 11, ph: 2, ps: 0.45, pe: 1.00, title: 'Accuracy, retention and erasure', short: 'Erasure controls live', links: B('Q11', 'B1', 'B2', 'B3', 'B4', 'B5') },
  { n: 12, ph: 3, ps: 0.00, pe: 1.00, ongoing: true, title: 'Governance, training and audit', short: 'Governance embedded', links: B('Q1', 'B1', 'B2', 'B3', 'B5') }
];

/* ==========================================================================
   Scoring engine (pure)
   ========================================================================== */
export function compute(answers, lead, now = Date.now(), submissionId = 'test') {
  const T = CONFIG.RISK_THRESHOLD;
  const doms = {};
  QUESTIONS.forEach(q => {
    const a = answers[q.id] || {}; const Bp = partB(q);
    /* A skipped question is not assessed: it is left out of the score, the flags and the gap list. */
    if (a.skipped) { doms[q.id] = { q, applicable: false, skipped: true, pct: null, unsure: false, sel: [], xSel: null, inPlace: [], gaps: [] }; return; }
    const sel = (a.B || []).filter(id => allOpts(Bp).some(o => o.id === id));
    let applicable = true, pct = null, unsure = false;
    if (q.id === QK.KIDS) { if (a.A === 'no') applicable = false; else if (a.A === 'unsure' || !a.A) { pct = 0; unsure = true; } }
    if (q.id === QK.TRK && a.A === 'no') applicable = false;
    if (applicable && pct === null) {
      const pts = sel.reduce((s, id) => s + (allOpts(Bp).find(o => o.id === id)?.pts || 0), 0);
      pct = Math.round(pts / 10 * 1000) / 10;
    }
    const xSel = unsure ? null : (Bp.exclusive || []).find(x => sel.includes(x.id)) || null;
    const useSel = unsure ? [] : sel;
    doms[q.id] = { q, applicable, pct, unsure, sel: useSel, xSel,
      inPlace: Bp.options.filter(o => useSel.includes(o.id)), gaps: unsure ? [] : Bp.options.filter(o => !useSel.includes(o.id)) };
  });
  const app = QUESTIONS.filter(q => doms[q.id].applicable);
  const wSum = app.reduce((s, q) => s + q.weight, 0);
  const raw = wSum ? Math.round(app.reduce((s, q) => s + q.weight * doms[q.id].pct, 0) / wSum) : 0;
  const skipped = QUESTIONS.filter(q => doms[q.id].skipped);

  const has = (qid, id) => doms[qid].sel.includes(id);
  const flags = [];
  if (has(QK.NC, 'X0')) flags.push({ id: 'C1', q: QK.NC, label: 'No notice is given and no consent is sought' });
  if (has(QK.NC, 'X1')) flags.push({ id: 'C2', q: QK.NC, label: 'Consent relies on acceptance of the terms of use' });
  if (doms[QK.SEC].applicable && doms[QK.SEC].pct < 50) flags.push({ id: 'C3', q: QK.SEC, label: 'Security safeguards score below 50' });
  if (doms[QK.BR].applicable && (has(QK.BR, 'X0') || !has(QK.BR, 'B1'))) flags.push({ id: 'C4', q: QK.BR, label: 'No personal data breach response plan' });
  const childA = doms[QK.KIDS].skipped ? 'unsure' : (answers[QK.KIDS] || {}).A;
  if (doms[QK.KIDS].applicable && childA === 'yes' && (!has(QK.KIDS, 'B2') || !has(QK.KIDS, 'B3'))) flags.push({ id: 'C5', q: QK.KIDS, label: 'Children’s personal data processed without the safeguards in Sec. 9' });
  const cap = flags.length >= 3 ? 39 : flags.length >= 1 ? 59 : 100;
  const score = Math.min(raw, cap);
  const capped = raw > cap;
  const band = BANDS.find(b => score >= b.min);

  const q1 = doms[QK.MAP].skipped ? {} : answers[QK.MAP] || {};
  const sensitivity = ((q1.A1 || []).some(v => v === 'children' || v === 'guardian') || (q1.A2 || []).some(v => v !== 'none')) ? 'High' : 'Standard';
  /* Penalty heads: a skipped area is "to be confirmed", never "no gap identified" */
  const OTHER = [QK.GOV, QK.MAP, QK.NC, QK.TRK, QK.HR, QK.VEN, QK.RTS, QK.RET];
  const heads = {
    1: doms[QK.SEC].skipped ? 'und' : doms[QK.SEC].pct < T ? 'ind' : 'not',
    2: doms[QK.BR].skipped ? 'und' : doms[QK.BR].pct < T ? 'ind' : 'not',
    3: childA === 'no' ? 'na' : (childA === 'unsure' || !childA) ? 'und' : doms[QK.KIDS].pct < T ? 'ind' : 'not',
    7: OTHER.some(id => doms[id].applicable && doms[id].pct < T) ? 'ind' : OTHER.some(id => doms[id].skipped) ? 'und' : 'not'
  };
  const headsIndicated = Object.values(heads).filter(v => v === 'ind').length;

  /* recommendations */
  const critQ = new Set(flags.map(f => f.q));
  const recs = [];
  QUESTIONS.forEach(q => {
    const d = doms[q.id]; if (!d.applicable) return;
    if (q.id === QK.KIDS && d.unsure) {
      recs.push({ q, gap: 'Applicability to children’s data not established', rec: 'Confirm whether children or guardian-represented persons use your services.', phase: 1, pri: 'High', base: 'High', qw: false, pts: 10 });
    } else d.gaps.forEach(o => recs.push({ q, gap: o.gap, rec: o.rec, phase: o.phase, pri: o.pri, base: o.pri, qw: o.qw, pts: o.pts }));
  });
  recs.forEach(r => {
    if (sensitivity === 'High' && (r.q.id === QK.SEC || r.q.id === QK.BR)) r.pri = 'Immediate';
    if (critQ.has(r.q.id) && r.pri === 'High') r.pri = 'Immediate';
  });
  const PR = { Immediate: 0, High: 1, Medium: 2 };
  recs.sort((a, b) => PR[a.pri] - PR[b.pri] || (critQ.has(b.q.id) - critQ.has(a.q.id)) || PR[a.base] - PR[b.base] || b.q.weight - a.q.weight || b.pts - a.pts);
  const top3 = []; const seenQ = new Set();
  recs.forEach(r => { if (top3.length < 3 && !seenQ.has(r.q.id)) { top3.push(r); seenQ.add(r.q.id); } });
  recs.forEach(r => { if (top3.length < 3 && !top3.includes(r)) top3.push(r); });

  /* lead priority */
  const big = lead && ['51–200', '201–500', '501–1,000', '1,000+'].includes(lead.employees);
  const inIndia = !!lead && (lead.indiaPresence || []).some(v => v !== 'none');
  const leadPriority = (score < 60 && big && inIndia) ? 'Hot' : (score < 80 && inIndia) ? 'Warm' : 'Nurture';

  const R = { submissionId, now, doms, wSum, raw, score, capped, cap, band, flags, sensitivity, skipped, children: childA || 'unsure',
    tracking: doms[QK.TRK].skipped ? 'unsure' : (answers[QK.TRK] || {}).A || 'yes',
    heads, headsIndicated, recs, top3, leadPriority, lead };
  R.plan = buildPlan(now);
  R.ws = buildWS(R);
  R.traj = buildTraj(R);
  R.steps = buildSteps(R);
  return R;
}

/* ---------- plan / timeline ---------- */
export function buildPlan(now) {
  const today = istDay(now);
  let end = istDay(DEADLINE);
  let total = Math.round((end - today) / DAY);
  let mode = 'standard';
  if (total <= 0) { mode = 'inforce'; total = 90; end = today + 90 * DAY; }
  const [w1, w2] = CONFIG.PHASE_WEEKS;
  let d1 = w1 * 7, d2 = w2 * 7;
  if (total < d1 + d2 + 14) { mode = mode === 'inforce' ? mode : 'accelerated'; d1 = Math.max(1, Math.round(total * 0.3)); d2 = Math.max(1, Math.round(total * 0.3)); }
  const b1 = today + d1 * DAY, b2 = b1 + d2 * DAY;
  const phases = [[today, b1], [b1, b2], [b2, end]].map(([s, e], i) => ({ n: i + 1, name: PHASE_NAMES[i], start: s, end: e, days: Math.round((e - s) / DAY) }));
  return { today, end, total, mode, seg: [today, b1, b2, end], phases, weeks: [d1 / 7, d2 / 7], daysLeft: Math.max(0, Math.ceil((DEADLINE - now) / DAY)) };
}
function buildWS(R) {
  const t0 = R.plan.today, t1 = R.plan.end;
  return WORKSTREAMS.map(w => {
    const links = w.links.filter(([q]) => R.doms[q].applicable && !R.doms[q].unsure);
    let have = 0, miss = 0, gapW = 0; const missing = [];
    links.forEach(([qid, oid]) => {
      const q = QMAP[qid]; const o = partB(q).options.find(x => x.id === oid);
      if (R.doms[qid].sel.includes(oid)) have++; else { miss++; gapW += q.weight * o.pts / 10; missing.push(o.gap); }
    });
    /* Every linked question skipped: the workstream could not be assessed */
    const notAssessed = !links.length && w.links.some(([q]) => R.doms[q].skipped);
    const status = notAssessed ? 'skipped' : miss === 0 ? 'done' : have === 0 ? 'todo' : 'partial';
    const ph = R.plan.phases[w.ph - 1]; const len = ph.end - ph.start;
    const start = ph.start + w.ps * len, end = ph.start + w.pe * len;
    return Object.assign({}, w, { status, have, miss, gapW, missing, start, end, s: (start - t0) / (t1 - t0), e: (end - t0) / (t1 - t0) });
  });
}
function buildTraj(R) {
  const { plan } = R; const base = R.score; const target = Math.max(base, CONFIG.TARGET_SCORE); const up = target - base;
  const n = plan.total; const step = Math.max(1, Math.ceil(n / 160));
  const rnd = mulberry32(hash(String(R.submissionId)));
  const open = R.ws.filter(w => w.status !== 'done' && w.gapW > 0); const WT = open.reduce((s, w) => s + w.gapW, 0);
  const progress = t => !WT ? clamp((t - plan.today) / Math.max(1, plan.end - plan.today), 0, 1)
    : open.reduce((s, w) => s + w.gapW * smooth(clamp((t - w.start) / Math.max(1, w.end - w.start), 0, 1)), 0) / WT;
  const idx = []; for (let i = 0; i <= n; i += step) idx.push(i); if (idx[idx.length - 1] !== n) idx.push(n);
  const pts = idx.map((i, j) => {
    const t = plan.today + i * DAY; let v = base + up * progress(t);
    if (j > 0 && j < idx.length - 1 && up > 0) { v += (rnd() - 0.5) * 1.4; if (rnd() < 0.1) v -= rnd() * 1.3; v = clamp(v, Math.max(0, base - 1), Math.min(100, target + 1)); }
    if (j === 0) v = base; if (j === idx.length - 1) v = target;
    return { t, v, sq: base };
  });
  return { pts, base, target };
}
function buildSteps(R) {
  const pts = R.traj.pts;
  const cand = R.ws.filter(w => w.status === 'todo' || w.status === 'partial').sort((a, b) => b.gapW - a.gapW).slice(0, 6).sort((a, b) => a.e - b.e || a.n - b.n);
  return cand.map((w, i) => {
    let best = pts[0]; pts.forEach(p => { if (Math.abs(p.t - w.end) < Math.abs(best.t - w.end)) best = p; });
    return { n: i + 1, t: best.t, v: best.v, label: w.short, ws: w };
  });
}

/* Risk model: likelihood from the area score, impact from the linked penalty and the area weight */
export function riskOf(R, q) {
  const d = R.doms[q.id]; if (!d.applicable) return null;
  const li = d.pct >= 80 ? 0 : d.pct >= 50 ? 1 : 2;
  const capOf = { 1: 250, 2: 200, 3: 200, 7: 50 }[q.head] || 50;
  const imp = capOf / 250 * 0.7 + q.weight / 16 * 0.3;
  const ii = imp >= 0.66 ? 2 : imp >= 0.4 ? 1 : 0;
  const s = li + ii; const rating = s >= 3 ? 'High' : s === 2 ? 'Medium' : 'Low';
  return { li, ii, rating, cap: capOf };
}

/* ==========================================================================
   Organisation details: option lists
   ========================================================================== */
export const EMP = ['1–10', '11–50', '51–200', '201–500', '501–1,000', '1,000+'];
/* Presence in India: tick every option that applies; "none" clears the others */
export const INDIA = [
  ['entity', 'Entity, branch or office in India', 'We have a registered entity, branch or office in India.'],
  ['offer', 'Offer goods or services in India', 'We offer goods or services to individuals in India, from India or from abroad.'],
  ['processor', 'Process data for other organisations', 'We handle personal data in India on behalf of clients, as a vendor or service provider.'],
  ['none', 'None of these', 'No entity in India, no offering to individuals in India and no processing in India.']
];
export const INDIA_L = { entity: 'Entity, branch or office in India', offer: 'Offers goods or services to individuals in India', processor: 'Processes personal data for other organisations', none: 'No presence in India reported' };
export const FREE_MAIL = ['gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.in', 'outlook.com', 'hotmail.com', 'live.com', 'icloud.com', 'me.com', 'rediffmail.com', 'aol.com', 'proton.me', 'protonmail.com', 'zoho.com', 'gmx.com'];

/* ==========================================================================
   Self-tests (run from the console: window.__DPDPA.runSelfTests())
   ========================================================================== */
function bestAnswers() {
  const a = {};
  QUESTIONS.forEach(q => { const o = {}; q.parts.forEach(p => { o[p.id] = p.kind === 'single' ? null : []; }); a[q.id] = o; });
  a.Q2.A1 = ['customers']; a.Q2.A2 = ['none'];
  QUESTIONS.forEach(q => { a[q.id].B = partB(q).options.map(o => o.id); });
  a.Q6.A = 'yes'; a.Q4.A = 'yes';
  return a;
}
export function runSelfTests() {
  const res = [];
  const t1 = compute(bestAnswers(), null);
  res.push({ test: 'all best answers → ≥95, Advanced', pass: t1.score >= 95 && t1.band.key === 'adv', got: `${t1.score} ${t1.band.name}` });
  const a2 = bestAnswers(); QUESTIONS.forEach(q => { a2[q.id].B = ['X0']; }); a2.Q6.A = 'no'; a2.Q6.B = []; a2.Q4.A = 'yes';
  const t2 = compute(a2, null);
  res.push({ test: 'all "no" → 0, Low, 3 flags', pass: t2.score === 0 && t2.band.key === 'crit' && t2.flags.length === 3 && t2.flags.map(f => f.id).join() === 'C1,C3,C4', got: `${t2.score} ${t2.band.name} ${t2.flags.map(f => f.id)}` });
  const a3 = bestAnswers(); a3.Q6.A = 'no'; a3.Q6.B = [];
  const t3 = compute(a3, null);
  res.push({ test: 'children = No → weights 92, normalised', pass: t3.wSum === 92 && t3.score === 100, got: `wSum ${t3.wSum}, score ${t3.score}` });
  const a4 = bestAnswers(); a4.Q3.B = ['X0'];
  const t4 = compute(a4, null);
  res.push({ test: 'one critical flag, else perfect → 59', pass: t4.score === 59 && t4.capped && t4.raw === 84, got: `${t4.score} (raw ${t4.raw})` });
  const p = buildPlan(Date.parse('2026-11-21T14:30:00+05:30'));
  res.push({ test: 'phase dates from 21 Nov 2026', pass: p.total === 173 && p.phases.map(x => x.days).join() === '28,28,117' && fmtDay(p.phases[0].end) === '19 Dec 2026' && fmtDay(p.phases[1].end) === '16 Jan 2027', got: p.phases.map(x => `${fmtDay(x.start)}→${fmtDay(x.end)}`).join(' | ') });
  const w1 = t1.ws.every(w => w.status === 'done'), w2 = t2.ws.every(w => w.status === 'todo');
  res.push({ test: 'workstreams: best → all in place, none → all not started', pass: w1 && w2 && t2.steps.length === 6, got: `steps ${t2.steps.length}` });
  const a5 = bestAnswers(); a5.Q4.A = 'no'; a5.Q4.B = [];
  const t5 = compute(a5, null);
  res.push({ test: 'tracking = No → weights 94, normalised', pass: t5.wSum === 94 && t5.score === 100 && !t5.doms.Q4.applicable, got: `wSum ${t5.wSum}, score ${t5.score}` });
  const a6 = bestAnswers(); a6.Q7 = { B: [], skipped: true }; a6.Q8 = { B: [], skipped: true };
  const t6 = compute(a6, null);
  const wSkip = 100 - QMAP.Q7.weight - QMAP.Q8.weight;
  res.push({ test: 'skipped security + breach → excluded, no flags, heads to be confirmed', pass: t6.wSum === wSkip && t6.score === 100 && !t6.flags.length && t6.heads[1] === 'und' && t6.heads[2] === 'und' && t6.skipped.length === 2 && t6.ws.find(w => w.n === 7).status === 'skipped', got: `wSum ${t6.wSum}, score ${t6.score}, flags ${t6.flags.length}, heads ${t6.heads[1]}/${t6.heads[2]}` });
  const a7 = {}; QUESTIONS.forEach(q => { a7[q.id] = { skipped: true }; });
  const t7 = compute(a7, null);
  res.push({ test: 'everything skipped → no score, no crash', pass: t7.wSum === 0 && t7.score === 0 && !t7.flags.length, got: `wSum ${t7.wSum}, score ${t7.score}` });
  const pass = res.every(r => r.pass);
  (console.table || console.log)(res);
  console.info(`[DPDPA] Self-tests ${pass ? 'PASSED' : 'FAILED'} (${res.filter(r => r.pass).length}/${res.length})`);
  return { pass, res };
}

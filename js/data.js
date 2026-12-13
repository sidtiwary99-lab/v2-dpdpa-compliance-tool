export const HERO_CHANNELS = [
  {
    id: 'website',
    label: 'Website & Forms',
    datasets: ['Name', 'Email Address', 'Phone Number', 'Device & IP'],
    rule: 'Every web form collecting Name, Email, or Phone must declare purpose clearly before submission.',
    processor: 'CRM & Marketing',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp Leads',
    datasets: ['Phone Number', 'Name', 'Opt-In Log'],
    rule: 'WhatsApp lead capture requires clear opt-in tracking and effortless withdrawal parity across chats.',
    processor: 'CRM & Marketing',
  },
  {
    id: 'app',
    label: 'Mobile App & SDK',
    datasets: ['Phone Number', 'Device & IP', 'Location'],
    rule: 'Third-party app SDK telemetry must map strictly to stated product purposes with minor safeguards.',
    processor: 'Analytics Engine',
  },
  {
    id: 'email',
    label: 'Support & Email',
    datasets: ['Email Address', 'Name', 'Home Address'],
    rule: 'Support mailboxes storing customer complaints and details require retention limits once resolved.',
    processor: 'Cloud Storage',
  },
];

export const PERSONAL_DATASETS = [
  { id: 'Name', label: 'Name', tier: 'Core Identity', summary: 'Primary identifier across web, chat & checkout · Subject to clear purpose and erasure rights.' },
  { id: 'Phone Number', label: 'Phone Number', tier: 'Direct Contact', summary: 'Captured in Website forms & WhatsApp chats · Requires immediate unsubscribe & opt-out sync.' },
  { id: 'Email Address', label: 'Email Address', tier: 'Account & Support', summary: 'Used for outreach & tickets · Must honor clear withdrawal and preference controls.' },
  { id: 'Home Address', label: 'Home Address', tier: 'Location PII', summary: 'Shipping & billing data · Protected under strict purpose limitation and vendor agreements.' },
  { id: 'Order History', label: 'Order History', tier: 'Behavioral Record', summary: 'Purchase & invoice footprint linked to an individual · Subject to retention purge windows.' },
  { id: 'Device & IP', label: 'Device & IP', tier: 'Digital Telemetry', summary: 'Browser cookies, app SDK & session identifiers · Requires affirmative tracking consent.' },
];

export const EXPOSURE_POPUP_NODES = [
  {
    id: 'pop-web',
    label: 'Website Visit',
    data: 'Device IP · Cookies',
    color: '#1C7C96',
    bg: '#e5f3f6',
    left: 24,
    top: 13,
    summary: 'Every visitor session logs IP addresses, browser cookies, and form entries—creating immediate digital personal data exposure.',
  },
  {
    id: 'pop-whatsapp',
    label: 'WhatsApp Chat',
    data: 'Phone · Chat History',
    color: '#166B82',
    bg: '#e3f3f5',
    left: 75,
    top: 13,
    summary: 'Sales & support teams receiving queries on WhatsApp store personal phone numbers, display names, and message threads.',
  },
  {
    id: 'pop-checkout',
    label: 'Online Checkout',
    data: 'Full Name · Address',
    color: '#C9754D',
    bg: '#f9ebe4',
    left: 87,
    top: 39,
    summary: 'Order forms collect names, delivery addresses, phone numbers, and transaction metadata tied directly to individuals.',
  },
  {
    id: 'pop-delivery',
    label: 'Delivery Dispatch',
    data: 'Home Address · Pin',
    color: '#1C7C96',
    bg: '#e5f3f6',
    left: 86,
    top: 67,
    summary: 'Courier and field logistics partners receive residential addresses, landmarks, and recipient phone details.',
  },
  {
    id: 'pop-crm',
    label: 'CRM & Loyalty',
    data: 'Purchase Log · Birthday',
    color: '#7E5B84',
    bg: '#f4eef5',
    left: 71,
    top: 88,
    summary: 'Customer relationship tools aggregate purchase behavior, preferences, and follow-up lists across campaigns.',
  },
  {
    id: 'pop-hr',
    label: 'HR & Payroll',
    data: 'Resume · Work History',
    color: '#C9754D',
    bg: '#f9ebe4',
    left: 29,
    top: 88,
    summary: 'Job applications, background records, and employee files represent long-lived organizational personal data obligations.',
  },
  {
    id: 'pop-support',
    label: 'Support Mailbox',
    data: 'Email ID · Call Audio',
    color: '#7E5B84',
    bg: '#f4eef5',
    left: 13,
    top: 67,
    summary: 'Helpdesk tickets, attachments, and recorded support calls hold unindexed personal details long after ticket closure.',
  },
  {
    id: 'pop-app',
    label: 'Mobile App SDK',
    data: 'Location · Session ID',
    color: '#1C7C96',
    bg: '#e5f3f6',
    left: 12,
    top: 39,
    summary: 'Mobile login workflows and third-party analytics SDKs continuously transmit device IDs and user location signals.',
  },
];

export const LINEAR_STAKEHOLDERS = [
  {
    id: 'principal',
    role: '01 · DATA PRINCIPAL',
    title: 'Individual / Customer',
    desc: 'The person to whom personal data relates (Name, Phone, Email, Address). Holds rights to clear notice, consent withdrawal, correction, and erasure.',
    datasets: ['Name', 'Phone', 'Email', 'Address', 'Device ID'],
    readout: 'Data Principal (Sec. 2(j)): Exercises affirmative consent and holds statutory rights under Sections 11–14.',
  },
  {
    id: 'fiduciary',
    role: '02 · DATA FIDUCIARY',
    title: 'Your Organization',
    desc: 'Determines why and how personal data is processed. Accountable for transparent notices, safeguard controls, and breach reporting.',
    datasets: ['Purpose Control', 'Safeguards', 'Rights SLA'],
    readout: 'Data Fiduciary (Sec. 2(i)): Bears primary statutory liability (up to ₹250 Cr under Schedule I) across your operations.',
  },
  {
    id: 'processor',
    role: '03 · DATA PROCESSORS',
    title: 'Cloud, CRM & Analytics Vendors',
    desc: 'Third parties processing personal data strictly on behalf of the Data Fiduciary under binding Sec. 8(2) contracts and deletion SLAs.',
    datasets: ['Cloud DB', 'CRM Sync', 'Analytics'],
    readout: 'Data Processor (Sec. 2(k)): Must act only under valid contracts (Sec. 8(2)) and purge records when consent is revoked.',
  },
];

export const STUDIO_TABS = [
  {
    id: 'scope',
    label: '01  Org Profile',
    kicker: 'MODULE 01  ·  SECTION 3 & 10 SCOPE',
    question: 'Does your organization process digital personal data of individuals in India across websites, WhatsApp, or mobile apps?',
    options: [
      { text: 'All channels & personal data fields (Name, Phone, Email, Address) mapped cleanly', pts: 15 },
      { text: 'Primary website mapped; WhatsApp & vendor processors unmapped', pts: 7 },
      { text: 'No formal personal data exposure inventory yet', pts: 0 },
    ],
  },
  {
    id: 'consent',
    label: '02  Consent & Notice',
    kicker: 'LIVE QUESTION PREVIEW  ·  SECTION 6(4)',
    question: 'Can Data Principals withdraw consent as effortlessly as they granted it across every channel?',
    options: [
      { text: 'One-click preference center synced to backend APIs & downstream processors', pts: 15 },
      { text: 'Manual email support ticket processed within 3–5 business days', pts: 5 },
      { text: 'No standardized withdrawal flow exists yet', pts: 0 },
    ],
  },
  {
    id: 'breach',
    label: '03  72h Breach SLA',
    kicker: 'MODULE 03  ·  SECTION 8(5)–(6) SAFEGUARDS',
    question: 'Can your security team detect a breach and notify both the Data Protection Board and affected individuals within statutory timelines?',
    options: [
      { text: 'Automated SIEM triggers + pre-approved 72h DPB & principal notice runbook', pts: 15 },
      { text: 'General IR plan exists, but lacks DPB & CERT-In dual notification steps', pts: 6 },
      { text: 'Ad-hoc incident response with no statutory breach playbook', pts: 0 },
    ],
  },
  {
    id: 'scorecard',
    label: '04  Executive Scorecard',
    kicker: 'MODULE 04  ·  BOARD DELIVERABLE',
    question: 'Are your Data Protection Officer (or Grievance Officer) and Data Processor DPAs audit-ready today?',
    options: [
      { text: 'Signed processor DPAs, multilingual notices, and live grievance SLA tracking', pts: 15 },
      { text: 'Standard privacy policy published, but vendor DPAs and SLAs are incomplete', pts: 6 },
      { text: 'Not yet aligned with DPDP Act 2023 obligations', pts: 0 },
    ],
  },
];

export const PENALTY_MATRIX = [
  {
    amount: 'Up to ₹250 Cr',
    section: 'SEC. 8(5) · SCHEDULE I',
    title: 'Failure of Reasonable Security Safeguards',
    desc: 'Triggered when weak encryption, exposed customer databases, or lack of access controls leads to a personal data breach.',
  },
  {
    amount: 'Up to ₹200 Cr',
    section: 'SEC. 8(6) · SCHEDULE I',
    title: 'Breach Intimation Failure',
    desc: 'Imposed when a Data Fiduciary fails to promptly notify the Data Protection Board and each affected Data Principal of a breach.',
  },
  {
    amount: 'Up to ₹200 Cr',
    section: 'SEC. 9 · SCHEDULE I',
    title: 'Children’s Data Obligations',
    desc: 'Imposed for processing minor data without verifiable parental consent or running behavioral tracking / targeted ads on children.',
  },
  {
    amount: 'Up to ₹150 Cr',
    section: 'SEC. 10 · SCHEDULE I',
    title: 'Significant Data Fiduciary Obligations',
    desc: 'Applies if a notified SDF omits appointing an India-based DPO, conducting periodic DPIAs, or completing an independent audit.',
  },
];

export const RESOURCES_DATA = [
  {
    id: 'res-1',
    category: 'Checklists',
    meta: 'CHECKLIST  ·  PDF / BRIEF (18 PAGES)',
    title: 'Enterprise DPDPA Readiness Audit Checklist',
    desc: '42 verifiable controls mapped across DPDP Act obligations for Legal, Security, and Product teams.',
    action: 'Download Brief →',
  },
  {
    id: 'res-2',
    category: 'Notice Templates',
    meta: 'LEGAL TEMPLATE  ·  DOCX + JSON',
    title: 'Schedule VIII Multilingual Privacy Notice Kit',
    desc: 'Itemized notice templates covering purpose limitation, principal rights, and grievance officer details.',
    action: 'Download Kit →',
  },
  {
    id: 'res-3',
    category: 'Checklists',
    meta: 'RUNBOOK  ·  PDF (12 PAGES)',
    title: '72-Hour Data Breach Escalation & DPB Reporting Playbook',
    desc: 'Incident triage, CERT-In & Data Protection Board statutory reporting templates, and evidence logging.',
    action: 'Download Runbook →',
  },
  {
    id: 'res-4',
    category: 'Engineering Specs',
    meta: 'ENGINEERING SPEC  ·  OPENAPI 3.1',
    title: 'Consent Webhook & Withdrawal Architecture',
    desc: 'Reference schema for verifiable consent artifacts, granular revocation, and downstream purging.',
    action: 'View Schema →',
  },
  {
    id: 'res-5',
    category: 'Board Briefs',
    meta: 'BOARD BRIEF  ·  SLIDES + PDF',
    title: '₹250 Cr Penalty Risk Matrix for Executive Leadership',
    desc: 'Concise boardroom deck translating statutory penalty vectors into quarterly engineering milestones.',
    action: 'Download Deck →',
  },
  {
    id: 'res-6',
    category: 'Board Briefs',
    meta: 'DPIA WORKBOOK  ·  XLSX + PDF',
    title: 'Significant Data Fiduciary (SDF) Impact Assessment',
    desc: 'Periodic DPIA scoring sheet and independent auditor readiness workbook under Section 10.',
    action: 'Download Workbook →',
  },
];

export const BLOG_ARTICLES = [
  {
    id: 'blog-featured',
    category: 'DPDP Act',
    meta: 'FEATURED ESSAY  ·  6 MIN READ',
    title: 'Why Consent Fatigue Is Your Biggest Schedule I Liability.',
    excerpt: 'Bundled T&Cs and vague opt-ins won’t survive DPDP Act scrutiny. Here is how engineering teams rebuild itemized consent across Website & WhatsApp intakes.',
    image: './assets/lineage.png',
    body: [
      'Under Section 6 of the Digital Personal Data Protection Act, 2023, valid consent must be free, specific, informed, unconditional, and unambiguous—signified by a clear affirmative action. Legacy cookie banners and blanket footers fail that statutory threshold.',
      'Even more critical is Section 6(4): Withdrawal Parity. A Data Principal must be able to withdraw consent with the exact same ease with which they gave it across Website, WhatsApp, and Mobile App touchpoints.',
      'High-performing product teams resolve this by decoupling consent telemetry from UI clutter: presenting concise, itemized purpose notices at intake, recording each policy version, and firing asynchronous webhook events to downstream Data Processors.',
    ],
  },
  {
    id: 'blog-1',
    category: 'Consent Engineering',
    meta: 'CONSENT ENGINEERING  ·  5 MIN READ',
    title: 'Designing a 72-Hour Breach Playbook Before You Need One',
    excerpt: 'How to connect security telemetry straight to statutory DPB and Data Principal intimation workflows.',
    image: './assets/pipeline.png',
    body: [
      'Section 8(6) of the DPDP Act introduces strict breach notification duties: in the event of a personal data breach, the Data Fiduciary must notify both the Data Protection Board of India and every affected Data Principal in prescribed form.',
      'Combined with CERT-In’s 6-hour cybersecurity incident reporting directive, manual email chains are simply too slow. Automated telemetry rules cut triage time from days to under two hours.',
    ],
  },
  {
    id: 'blog-2',
    category: 'Governance',
    meta: 'GOVERNANCE  ·  4 MIN READ',
    title: 'Will Your Organization Qualify as a Significant Data Fiduciary?',
    excerpt: 'Evaluating data volume, sensitivity, and DPIA readiness criteria under Section 10.',
    image: './assets/chart.png',
    body: [
      'The Central Government notifies Significant Data Fiduciaries (SDFs) based on volume and sensitivity of personal data, risk to Data Principals’ rights, and national integrity considerations.',
      'Notified SDFs face three elevated obligations: appointing a Data Protection Officer (DPO) based in India accountable to the Board, engaging an independent data auditor, and conducting periodic DPIAs.',
    ],
  },
  {
    id: 'blog-3',
    category: 'Case Studies',
    meta: 'PRODUCT TRUST  ·  7 MIN READ',
    title: 'Turning Privacy Notices into Enterprise Buyer Confidence',
    excerpt: 'Why transparent Data Principal → Fiduciary → Processor data maps close enterprise reviews faster.',
    image: './assets/audit.png',
    body: [
      'Enterprise buyers conducting third-party risk assessments increasingly demand concrete proof of Indian DPDP Act readiness alongside ISO 27001 or SOC 2 certifications.',
      'Teams that publish clear data-flow lineage, multilingual notice kits, and verified erasure SLAs shorten enterprise procurement reviews dramatically.',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Who are Data Principals, Data Fiduciaries, and Data Processors under the DPDP Act?',
    a: 'The Data Principal (Sec. 2(j)) is the individual whose personal data (Name, Phone, Email, Address) is collected. The Data Fiduciary (Sec. 2(i)) is your organization—which determines why and how that data is processed and carries primary statutory compliance liability. Data Processors (Sec. 2(k)) are vendors (Cloud, CRM, Payment, Analytics) processing data strictly on your behalf under Sec. 8(2) contracts.',
  },
  {
    q: 'When is the deadline for full DPDP Rules compliance in India?',
    a: 'Under Rule 1 of the DPDP Rules, 2025 (notified November 13, 2025), the Data Protection Board setup took effect immediately, Consent Manager provisions activate at 12 months (November 13, 2026), and core Data Fiduciary obligations and Schedule I penalties activate at the 18-month deadline on May 13, 2027.',
  },
  {
    q: 'Why is the maximum Schedule I penalty ₹250 Crore?',
    a: 'Section 8(5) paired with Schedule I prescribes penalties up to ₹250 Crore per instance if a Data Fiduciary fails to maintain reasonable security safeguards to prevent a personal data breach. Under Section 33, the Board determines the exact quantum based on breach gravity, data sensitivity, duration, and proactive mitigation.',
  },
  {
    q: 'Does the DPDP Act 2023 apply to WhatsApp leads, B2B contacts, and non-Indian companies?',
    a: 'Yes. Any personal data collected digitally via Website forms, WhatsApp Business chats, mobile apps, or support mailboxes within India—or abroad when offering goods/services to individuals in India under Section 3(b)—falls within the Act unless exempted.',
  },
  {
    q: 'Can we load our own organization’s custom assessment schema into the DPDPA Compliance tool?',
    a: 'Yes. The Readiness Diagnostic is schema-driven—you can import a custom JSON question & scoring file directly on the Assessment Tool view or embed it straight into your mass email landing funnel.',
  },
];

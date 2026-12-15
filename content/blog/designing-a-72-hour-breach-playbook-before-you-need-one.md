---
title: "DPDP Data Breach Notification: A 72-Hour Playbook"
description: "How to report a personal data breach under the DPDP Act and Rule 7: what to tell the Board and users, the 72-hour report, CERT-In's 6 hours, and a playbook."
date: "2026-12-13"
updated: "2026-12-16"
category: "Breach Response"
author: "DPDPA Compliance"
cover: "/assets/blog/breach-playbook.jpg"
cover_alt: "Illustration of a data breach response pipeline"
featured: false
draft: false
---
<p><strong>DPDP data breach notification</strong> is one of the most time-critical duties in India's new privacy law. Section 8(6) of the Digital Personal Data Protection Act, 2023 requires every Data Fiduciary to inform both the Data Protection Board of India and each affected Data Principal when a personal data breach occurs. Rule 7 of the DPDP Rules, 2025 spells out how: without delay, and with a detailed report to the Board within 72 hours of becoming aware of the breach. These obligations apply from 13 May 2027.</p>
<p>Seventy-two hours sounds like a lot of time until you are in the middle of an incident. Teams lose the first day working out who is in charge, the second finding out which data was affected, and the third arguing about wording. The only reliable way to meet the DPDP breach notification timeline is to write the playbook before you need it. This guide explains what the law requires and gives you an hour-by-hour plan.</p>

<h2>What counts as a personal data breach under the DPDP Act?</h2>
<p>Section 2(u) of the Act defines a personal data breach broadly: any unauthorised processing of personal data, or accidental disclosure, acquisition, sharing, use, alteration, destruction or loss of access to personal data, that compromises its confidentiality, integrity or availability.</p>
<p>That definition goes well beyond hacking. All of these can be personal data breaches:</p>
<ul>
<li>a ransomware attack that encrypts customer records, even if nothing is stolen (loss of availability);</li>
<li>an email with a customer spreadsheet sent to the wrong recipient;</li>
<li>a misconfigured cloud storage bucket that exposes files to the internet;</li>
<li>a lost laptop or phone holding unencrypted personal data;</li>
<li>an employee or vendor accessing records without authorisation.</li>
</ul>
<p>The Act and the Rules do not set a minimum size. Rule 7 applies to any personal data breach, so your playbook needs a fast way to assess small incidents as well as large ones.</p>

<h2>Rule 7: two audiences, two timelines</h2>
<h3>1. Each affected Data Principal, without delay</h3>
<p>On becoming aware of a breach, the Data Fiduciary must inform each affected person, to the best of its knowledge, in a concise, clear and plain manner and without delay, through their user account or a contact method they registered. Rule 7(1) lists what the message must contain:</p>
<ul>
<li>a description of the breach, including its nature, extent and the timing of its occurrence;</li>
<li>the consequences relevant to the person that are likely to arise from the breach;</li>
<li>the measures the Data Fiduciary has taken or is taking to reduce the risk;</li>
<li>the safety measures the person can take to protect their interests;</li>
<li>business contact details of someone who can answer their questions.</li>
</ul>
<h3>2. The Data Protection Board: now, then within 72 hours</h3>
<p>Rule 7(2) sets a two-step report to the Board. First, without delay, a description of the breach covering its nature, extent, timing and location, and its likely impact. Second, within 72 hours of becoming aware of the breach, a detailed report with:</p>
<ul>
<li>updated and detailed information about the breach;</li>
<li>the broad facts about the events, circumstances and reasons that led to it;</li>
<li>measures taken or proposed to reduce the risk;</li>
<li>any findings about the person who caused the breach;</li>
<li>remedial measures taken to prevent it from happening again;</li>
<li>a report on the notifications sent to affected Data Principals.</li>
</ul>
<p>The Board may allow a longer period than 72 hours, but only on a request made in writing. Note that the clock starts when you become aware of the breach, not when the breach began. That makes fast detection and honest internal escalation essential.</p>

<h2>Do not forget CERT-In's 6-hour rule</h2>
<p>The DPDP Act is not the only reporting duty. Under the CERT-In Directions issued on 28 April 2022 under section 70B(6) of the Information Technology Act, 2000, service providers, intermediaries, data centres, companies and government organisations must report specified types of cyber incident to CERT-In within 6 hours of noticing them or being told about them. Partial information may be reported first and the rest later. The same Directions require logs of ICT systems to be kept securely for a rolling 180 days within India.</p>
<p>CERT-In reporting has been in force since 2022, and it covers cyber security incidents whether or not personal data is involved. DPDP breach notification covers personal data breaches whether or not they are cyber attacks. Many incidents trigger both, so one playbook should run both clocks.</p>

<h2>Penalties for missing a DPDP breach notification</h2>
<p>The Schedule to the DPDP Act allows the Data Protection Board to impose a penalty of up to ₹200 crore for failing to notify the Board or affected Data Principals of a personal data breach. Separately, failing to take reasonable security safeguards to prevent a breach can attract up to ₹250 crore, the highest penalty in the Act. Rule 6 describes the minimum safeguards, including encryption, masking or tokenisation, access controls, logging and monitoring, backups, and keeping logs for one year so that unauthorised access can be detected and investigated.</p>

<h2>The 72-hour DPDP breach playbook</h2>
<h3>Hour 0 to 1: detect and declare</h3>
<p>Decide in advance who can declare an incident and what triggers it. A clear severity scale stops teams from debating whether something "counts". Open an incident log at once and record when you became aware of the breach, because the 72-hour clock runs from that moment.</p>
<h3>Hour 1 to 6: contain and report to CERT-In</h3>
<p>Contain the incident: revoke compromised credentials, isolate affected systems and stop the data leak. Preserve evidence and logs. If the incident is a reportable cyber incident, file the CERT-In report within 6 hours, even if some details are still unknown.</p>
<h3>Hour 6 to 24: scope the personal data</h3>
<p>Work out which personal data was affected, whose it was, how many people are involved and which systems and Data Processors are in the picture. Send the first intimation to the Data Protection Board without delay; do not hold it back until the 72-hour mark. Start drafting the message to affected Data Principals using a pre-approved template.</p>
<h3>Hour 24 to 72: notify people and complete the Board report</h3>
<p>Notify affected Data Principals through their accounts or registered contact details, with practical steps they can take, such as changing passwords or watching for phishing. Gather the facts for the detailed report: causes, mitigation, findings about who caused the breach and remedial steps. File it with the Board within 72 hours, or request more time in writing before the deadline if the investigation genuinely needs it.</p>
<h3>After 72 hours: fix and learn</h3>
<p>Complete the remediation, update the Board if your findings change, and hold a review. Update the playbook, your security safeguards and your vendor contracts with what you learned.</p>

<h2>Prepare these before an incident</h2>
<ol>
<li><strong>Named roles.</strong> An incident lead, someone from legal or compliance, your Data Protection Officer or contact person, communications, engineering and a vendor manager, each with a deputy.</li>
<li><strong>A data inventory.</strong> You cannot tell people what was exposed if you do not know what you hold and where.</li>
<li><strong>Templates.</strong> Pre-approved drafts for the Board's initial intimation, the 72-hour report and the Data Principal message, covering every item Rule 7 requires.</li>
<li><strong>Logging that works.</strong> Logs that show who accessed which personal data, kept for at least one year under Rule 6 (and 180 days within India for CERT-In purposes).</li>
<li><strong>Processor contracts.</strong> Under Section 8(1), the Data Fiduciary remains responsible for processing done on its behalf, so contracts must require vendors to tell you about breaches immediately and to cooperate with the investigation.</li>
<li><strong>Practice.</strong> Run a tabletop exercise at least twice a year using a realistic scenario, and time each step against the 72-hour target.</li>
</ol>

<h2>DPDP breach notification: frequently asked questions</h2>
<h3>Does the 72-hour deadline start when the breach happens?</h3>
<p>No. Under Rule 7(2)(b), the 72 hours run from when the Data Fiduciary becomes aware of the breach. Delays in internal escalation still eat into that time, so make reporting easy for staff.</p>
<h3>Who notifies if the breach happens at our vendor?</h3>
<p>You do, as the Data Fiduciary. Your Data Processor should alert you at once under its contract, but the duty to notify the Board and affected people stays with you.</p>
<h3>Can we wait until we know everything before telling customers?</h3>
<p>No. Rule 7(1) requires notice without delay, to the best of your knowledge. Share what you know, what you are doing and what people should do, and update them as facts emerge.</p>

<h2>Test your breach readiness</h2>
<p>A breach playbook is only as good as the data map, logs and contracts behind it. Take our free <a href="/assessment/">DPDPA readiness assessment</a> to see how prepared your organisation is, and read our guides on <a href="/blog/why-consent-fatigue-is-your-biggest-schedule-i-liability/">DPDP Act consent requirements</a> and the <a href="/blog/will-your-organization-qualify-as-a-significant-data-fiduciary/">Significant Data Fiduciary obligations</a>.</p>
<p><em>Sources: the <a href="https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf" rel="noopener">Digital Personal Data Protection Act, 2023</a>, the <a href="https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf" rel="noopener">Digital Personal Data Protection Rules, 2025</a> and the <a href="https://www.cert-in.org.in/Directions70B.jsp" rel="noopener">CERT-In Directions of 28 April 2022</a>. This article is general information, not legal advice.</em></p>

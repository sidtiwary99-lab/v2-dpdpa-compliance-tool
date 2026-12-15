---
title: "DPDP Act Consent Requirements: How to Fix Consent Fatigue"
description: "What valid consent means under Section 6 of the DPDP Act and Rule 3 of the DPDP Rules 2025, and how to fix consent fatigue before the May 2027 deadline."
date: "2026-12-13"
updated: "2026-12-16"
category: "Consent Engineering"
author: "DPDPA Compliance"
cover: "/assets/blog/consent-fatigue.jpg"
cover_alt: "Diagram of personal data consent flowing from one source to several systems"
featured: true
draft: false
---
<p><strong>Consent under the DPDP Act</strong> is not a checkbox at the bottom of a sign-up form. Section 6 of the Digital Personal Data Protection Act, 2023 sets a high bar: consent must be free, specific, informed, unconditional and unambiguous, given through a clear affirmative action, and limited to the personal data needed for a stated purpose. From 13 May 2027, when the core obligations under the DPDP Rules, 2025 take effect, every consent your organisation relies on will be measured against that standard.</p>
<p>Most Indian businesses already collect some form of consent. The problem is how they collect it: long terms and conditions, pre-ticked boxes, a single "I agree" that covers marketing, analytics and data sharing at once, and cookie banners that nobody reads. This is consent fatigue. People click through because they are asked too often and told too little. Under the DPDP Act, consent gathered this way is fragile. This guide explains the DPDP Act consent requirements in plain language and shows how to rebuild consent so that it is valid, easy to withdraw and simple to prove.</p>

<h2>What the DPDP Act says about consent</h2>
<p>Section 4 of the Act allows personal data to be processed only for a lawful purpose, either with the consent of the Data Principal (the person the data is about) or for one of the "legitimate uses" listed in Section 7. Those legitimate uses include data a person voluntarily provides for a specific purpose, employment-related processing, responding to a medical emergency and complying with a law. For most commercial processing, such as marketing, personalisation and analytics, consent is the ground you will rely on. That makes Section 6 the centre of DPDP Act compliance.</p>
<p>Section 6(1) describes valid consent through five qualities:</p>
<ul>
<li><strong>Free:</strong> not forced, and not made a condition of something that does not need the data.</li>
<li><strong>Specific:</strong> tied to a specified purpose, not a blanket permission.</li>
<li><strong>Informed:</strong> preceded by a notice that explains what data is collected and why.</li>
<li><strong>Unconditional:</strong> no hidden strings attached.</li>
<li><strong>Unambiguous, with a clear affirmative action:</strong> the person actively agrees, for example by ticking an unticked box or tapping a clearly labelled button. Silence, inactivity or a pre-ticked box is not an affirmative action.</li>
</ul>
<p>The Act's own illustration makes the point. A telemedicine app asks for consent to provide telemedicine services and to read the user's phone contact list. The consent is valid only for the telemedicine services, because the contact list is not necessary for that purpose. In other words, consent under the DPDP Act is limited to the data that the purpose actually needs. Section 6(2) adds that any part of a consent that infringes the Act, such as a clause waiving the right to complain to the Data Protection Board of India, is invalid to that extent.</p>

<h2>The notice comes first: Section 5 and Rule 3</h2>
<p>Valid consent depends on a valid notice. Under Section 5, every request for consent must be accompanied or preceded by a notice that tells the Data Principal what personal data you will process and for what purpose, how to withdraw consent and exercise their rights, and how to complain to the Board. People must be able to read the notice in English or in any of the 22 languages listed in the Eighth Schedule to the Constitution.</p>
<p>Rule 3 of the DPDP Rules, 2025 adds detail. The consent notice must:</p>
<ul>
<li>be understandable on its own, without relying on other documents such as a long privacy policy;</li>
<li>give, in clear and plain language, an itemised description of the personal data and the specified purpose of processing, with a specific description of the goods, services or uses that the processing enables;</li>
<li>give a link to your website or app, and describe any other means, through which the person can withdraw consent as easily as they gave it, exercise their rights and complain to the Board.</li>
</ul>
<p>In practice, this means a short, layered consent notice at the point of collection, not a link to a 6,000-word privacy policy. For a deeper look at notice design, read our guide to <a href="/blog/turning-privacy-notices-into-enterprise-buyer-confidence/">DPDP privacy notice requirements</a>.</p>

<h2>Withdrawal parity: where most consent flows fail</h2>
<p>Section 6(4) gives every Data Principal the right to withdraw consent at any time, and withdrawing must be as easy as giving consent was. If a customer gave consent with one tap in your app, they should not have to email a support address and wait two weeks to withdraw it.</p>
<p>Once consent is withdrawn, Section 6(6) requires you to stop processing that person's personal data within a reasonable time, and to make your Data Processors stop too, unless the Act or another law requires or allows the processing to continue. The consequences of withdrawal fall on the Data Principal (a service that depends on the data may stop), and withdrawal does not make earlier processing unlawful.</p>
<p>Withdrawal parity has engineering consequences. Your systems must know which purposes each person has consented to, record every change, and pass that change to every tool that uses the data: your CRM, email platform, analytics, advertising audiences and vendors. A website that updates its own database but leaves the person in a marketing list held by a third-party tool has not really honoured the withdrawal of consent.</p>

<h2>Why consent fatigue is a compliance risk, not only a UX problem</h2>
<p>Consent fatigue sets in when people are asked for consent too often, in confusing ways, for too many purposes at once. They stop reading and click whatever closes the prompt. Under the DPDP Act this creates three risks.</p>
<p><strong>Consent that may not stand up.</strong> Bundled consent, pre-ticked boxes and vague purposes such as "to improve our services" make it hard to show that consent was specific and informed.</p>
<p><strong>The burden of proof is on you.</strong> Section 6(10) says that where consent is the basis of processing and a question arises in a proceeding, the Data Fiduciary must prove that a notice was given and that consent was given in line with the Act and the Rules. If your records cannot show who consented, to which notice version, for which purpose and when, you will struggle in any inquiry by the Data Protection Board.</p>
<p><strong>Penalties.</strong> Breaches of the consent and notice obligations fall under the Act's general penalty: up to ₹50 crore for breach of any provision not separately listed in the Schedule to the Act. Consent failures also tend to travel with bigger problems. Collecting data you do not need, without a clear inventory or processor contracts, raises the chance of a personal data breach, and the Schedule allows penalties of up to ₹250 crore for failing to take reasonable security safeguards and up to ₹200 crore for failing to notify a breach.</p>

<h2>Consent Managers under the DPDP Rules, 2025</h2>
<p>The Act introduces Consent Managers: entities registered with the Data Protection Board that give people a single, transparent and interoperable platform to give, manage, review and withdraw consent. Rule 4 and the First Schedule of the DPDP Rules set the conditions for registration, including that the Consent Manager is a company incorporated in India with a net worth of at least ₹2 crore. Rule 4 came into force on 13 November 2026, one year after the Rules were published.</p>
<p>Consent Managers do not remove your own consent obligations. But if your customers start using them, your systems will need to accept consent and withdrawal signals from them. Recording consent as structured, purpose-level data now makes that integration far easier later.</p>

<h2>How to fix consent fatigue: a seven-step plan</h2>
<ol>
<li><strong>Map your purposes.</strong> List every purpose for which you collect personal data across your website, app, WhatsApp, call centre and paper forms. Separate what is necessary to deliver the service from what is optional, such as marketing or personalisation.</li>
<li><strong>Choose the lawful ground for each purpose.</strong> Some processing may fit a legitimate use under Section 7. Do not ask for consent you do not need; every unnecessary prompt adds to fatigue.</li>
<li><strong>Unbundle consent.</strong> Ask for each optional purpose separately, with unticked boxes or clear toggles. Never make an optional purpose a condition of the core service.</li>
<li><strong>Rewrite the consent notice.</strong> Use short, itemised, plain-language notices that meet Rule 3, with English and regional-language versions where your customers need them.</li>
<li><strong>Keep a consent record.</strong> Store, for each person, the purpose, the notice version, the channel, the time and the action taken. This is how you meet the Section 6(10) burden of proof.</li>
<li><strong>Make withdrawal one step.</strong> Put a "manage consent" option where consent was given, such as the account page, the app settings or a WhatsApp keyword, and connect it to every downstream system and Data Processor.</li>
<li><strong>Test and review.</strong> Check consent flows on every channel before each release, and review your notices whenever you add a new purpose or vendor.</li>
</ol>

<h2>DPDP Act consent: frequently asked questions</h2>
<h3>Is a cookie banner enough for consent under the DPDP Act?</h3>
<p>Only if it meets the Section 6 standard. A banner that sets non-essential cookies before the person acts, or that offers "Accept" without an equally easy way to refuse, will find it hard to show free and unambiguous consent.</p>
<h3>Can we keep using consent collected before the Act?</h3>
<p>Section 5(2) requires you to send people who consented before the Act a notice describing their personal data and its purpose, as soon as reasonably practicable. You may continue processing until they withdraw consent.</p>
<h3>When do the DPDP consent requirements apply?</h3>
<p>The DPDP Rules, 2025 were published in the Gazette on 13 November 2025. The notice rule (Rule 3) and the core Data Fiduciary obligations apply from 13 May 2027, eighteen months after publication.</p>

<h2>Check your consent readiness</h2>
<p>Consent is where DPDP Act compliance usually starts, because it touches every channel where you collect personal data. Our free <a href="/assessment/">DPDPA readiness assessment</a> takes about three minutes and shows where your consent, notice and withdrawal practices stand today. You can also read how to prepare a <a href="/blog/designing-a-72-hour-breach-playbook-before-you-need-one/">DPDP data breach notification playbook</a>.</p>
<p><em>Sources: the <a href="https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf" rel="noopener">Digital Personal Data Protection Act, 2023</a> and the <a href="https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf" rel="noopener">Digital Personal Data Protection Rules, 2025</a>, published by the Ministry of Electronics and Information Technology. This article is general information, not legal advice.</em></p>

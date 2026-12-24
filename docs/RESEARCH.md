# Research record: milestone 0

All sources were checked on **23 December 2026** unless a row says otherwise. This is a working paper, not legal advice. Each institution's legal and compliance teams must validate the content (NEU-5).

## How to read the status

| Status | Meaning |
|---|---|
| **CONFIRMED** | Read in the official text or the publisher's own document |
| **PAGE ONLY** | The publisher's page was opened, but not the full document |
| **SECONDARY** | Known only from a search result or another party |
| **[A CONFIRMAR]** | Not settled. Must not be published as fact |

"In force" dates are calculated from the publication date and the period in the text. The notices do not print the resulting date unless noted.

---

## 1. What matters most

1. **A shutdown can start a 15-minute reporting clock.** If an electronic payment service is unavailable for more than 10 minutes, Banco de Moçambique must receive a preliminary report within 15 minutes, and an interim report within 60 minutes, both counted from the **start** (L-05). This applies whatever the cause, so it also covers a deliberate kill switch. The spec does not mention it.
2. **The 24-hour clock starts at occurrence, not detection** (L-01, L-02). A late detection uses up reporting time.
3. **A payment connection may be down for about 72 minutes a day at most.** The rule is 95% daily availability to the national payment network (L-05). A longer cut puts the institution below that level.
4. **Two official texts disagree on the final report deadline** (conflict C-1).
5. **`csirt.gov.mz` is the Government's CSIRT, not the National CSIRT.** The National CSIRT is nCSIRT.Mz, inside INTIC (L-08). The spec treats them as one.
6. **The financial-sector CSIRT may not be operating yet.** In October 2026 it was reported as still being created (L-09).
7. **There is no personal data protection law in force yet** (L-10).

---

## 2. Legal sources

| ID | Instrument | Published | In force | Status |
|---|---|---|---|---|
| L-01 | Aviso n.º 2/GBM/2024, de 15 de Março: Directrizes de Gestão do Risco e Resiliência Cibernética | BR I Série n.º 54, 15 Mar 2024 | 180 days: 11 Sep 2024 | CONFIRMED |
| L-02 | Aviso n.º 8/GBM/2025: reporte de incidentes tecnológicos e cibernéticos | BR I Série n.º 236, 9 Dec 2025 | 90 days: 9 Mar 2026 | CONFIRMED (scan; articles 1 to 6 and Annex 3 checked by eye) |
| L-03 | Circular n.º 01/EFI/2026, de 14 de Janeiro: report templates | BdM website, 14 Jan 2026 | 9 Mar 2026 (stated) | CONFIRMED (scan; deadline box checked by eye) |
| L-04 | Aviso n.º 2/GBM/2026, de 2 de Junho: ligação à Rede Única Nacional | BR I Série n.º 103, 2 Jun 2026 | 90 days: 31 Aug 2026 | CONFIRMED |
| L-05 | Circular on outages and incidents in the Rede Única Nacional, 2 Nov 2026 | BdM website | 2 Nov 2026 (stated) | CONFIRMED (scan; page 1 checked by eye). Number unclear: see C-3 |
| L-06 | Aviso n.º 1/GBM/2026: Sistema de Pagamentos Instantâneos (SPIM) | BR I Série n.º 37, 25 Feb 2026 | 2 Mar 2026 (stated) | CONFIRMED |
| L-07 | Lei n.º 13/2026 (Segurança Cibernética) and Lei n.º 14/2026 (Crimes Cibernéticos), de 1 de Julho | BR I Série n.º 123, 1 Jul 2026 | 90 days: 29 Sep 2026 (INTIC states the same date) | CONFIRMED |
| L-08 | nCSIRT.Mz, RFC 2350 description, version 1.1 | 13 Jul 2026 | n/a | CONFIRMED |
| L-09 | AIM news report on the national CSIRT network | 8 Oct 2026 | n/a | SECONDARY |
| L-10 | Proposta de Lei de Protecção de Dados Pessoais | Not published | **Not in force** | INTIC announcement seen in summary; details SECONDARY |
| L-11 | Aviso n.º 6/GBM/2026, de 18 de Agosto: processing and storage of data | BR I Série n.º 166, 31 Aug 2026 | 60 days: 30 Oct 2026 | CONFIRMED |
| L-12 | Aviso n.º 1/GBM/2024, de 15 de Março: own funds and prudential limits of payment service companies | BR I Série n.º 54, 15 Mar 2024 | 90 days: June 2024 | CONFIRMED for article 26. No later revocation was found |
| L-13 | Circular n.º 03/EFI/2025, de 19 de Novembro: cyber risk self-assessment | Regulator's page only | n/a | Page CONFIRMED: credit institutions and financial companies submit a self-assessment report and a remediation plan. Full text not found: [A CONFIRMAR] |
| L-14 | nCSIRT.Mz, list of CSIRTs in the national network | Undated page, read 23 Dec 2026 | n/a | CONFIRMED: lists as being created "CSIRT do Banco de Moçambique" and, as a separate item, "CSIRT dos sectores das Telecomunicações, Energia e Financeiro" |

### Links

- L-01: https://bancomoc.mz/media/53rfngce/aviso-n-º-02-gbm-2024-directrizes-de-gestão-do-risco-e-resilência-cibernética.pdf
- L-02: https://www.bancomoc.mz/media/ztwd33tl/aviso-n-8-gbm-2025-de-09-de-dezembro-directrizes-de-reporte-de-incidentes-tecnolo-gicos-e-ciberne-ticos.pdf
- L-03: https://www.bancomoc.mz/media/fjdnqd0a/circular-n-º-1-efi-2026-de-14-de-janeiro-modelo-de-reporte-de-incidentes-tecnológicos-e-cibernéticos.pdf
- L-04: https://www.bancomoc.mz/media/wztpx2vc/aviso-2-gbm-2026-de-2-de-junho-regras-de-ligação-à-rede-única-de-pagamentos.pdf
- L-05: https://www.bancomoc.mz/media/ropptqij/circular-02oef2026-reporte-sobre-indisponibilidade-e-incidentes-no-âmbito-da-rede-única-nacional.pdf
- L-06: https://www.bancomoc.mz/media/1bwihts1/aviso-1-gbm-2026.pdf
- L-07: https://www.incm.gov.mz/?sdm_process_download=1&download_id=5244
- L-08: https://ncsirt.mz/wp-content/uploads/2026/08/RFC_2350_nCSIRT_Mz.pdf
- L-09: https://aimnews.org/2026/10/08/governo-reforca-medidas-de-seguranca-cibernetica-em-mocambique/
- L-10: https://intic.gov.mz/?s=dados+pessoais and https://ceadigilaw.org/en/blog/mozambique-parliament-approves-data-protection-bill/
- L-14: https://ncsirt.mz/csirts/
- L-11: https://www.bancomoc.mz/media/j2fgaf3a/aviso-6_gbm_2026-de-18-de-agosto_-br_166_i_série_2026_31-de-agosto.pdf

### Deadlines and duties

| Duty | Who | Trigger | Deadline | Clock starts | Channel | Source |
|---|---|---|---|---|---|---|
| Outage, preliminary | Credit institutions and financial companies offering electronic payments; network operator | Any electronic payment service unavailable for more than 10 minutes | 15 minutes | Start of the occurrence | snp_incidentes@bancomoc.mz | L-05 n.º 2 to 4 |
| Outage, interim | Same | Same | 60 minutes | Start of the occurrence | Same | L-04 art. 6 n.º 2; L-05 n.º 2 |
| Incident, preliminary | Credit institutions and financial companies | Critical, high or medium incident | 24 hours | Occurrence | BSA portal; if unavailable, dsp_riscocibernetico@bancomoc.mz | L-02 art. 5, 6 n.º 1 a); L-03 n.º 3, 4 |
| Incident, interim | Same | Same | 10 working days | Submission of the preliminary report | Same | L-02 art. 6 n.º 1 b) |
| Incident, final | Same | Same | 30 working days | **Disputed: see C-1** | Same | L-02 art. 6 n.º 1 c); L-03 Annex I |
| Not resolved by the final deadline | Same | Same | Same date as the final report | n/a | Final report plus action plan | L-02 art. 6 n.º 2 |
| Resolved in under 24 hours | Same | Same | Preliminary as normal; interim and final within 5 days | **Not stated: see C-2** | Same | L-02 art. 6 n.º 3 |
| Low-severity incident | Same | Low severity | No report; document it and keep it available | n/a | Internal | L-02 art. 5 n.º 2 |
| Aggregate report | Same | Every quarter | Day 15 of the following month | End of quarter | Signed by a board member and the senior executive responsible | L-02 art. 8; L-03 Annex II |
| Keep evidence | Same | Reported incidents | At least 10 years | n/a | Internal | L-02 art. 9 n.º 1 |
| Instant payments outage | SPIM participants | Unplanned outage longer than 30 minutes | Not stated | n/a | Tell the managing entity **and clients** | L-06 art. 16 n.º 1 b) |
| Planned SPIM maintenance | Same | Planned | 3 working days before | n/a | Same | L-06 art. 16 n.º 1 a) |
| Data centre parity lost | Institutions | Anything that restricts parity between primary and secondary data centres, even temporarily | Immediately | Occurrence | Banco de Moçambique | L-11 art. 6 n.º 1 a) |
| Payment service companies | Payment service companies only | Severe operational or security incident | Immediately | Occurrence | Banco de Moçambique; also users whose financial interests may be affected. No channel named, and "severe" is not defined: [A CONFIRMAR] | L-12 art. 26 |
| Sector and National CSIRT | Essential service operators (credit institutions are listed), critical infrastructure operators, private sector | Incident with significant impact | **Set by the Autoridade Nacional de Segurança Cibernética: [A CONFIRMAR]** | [A CONFIRMAR] | Sector CSIRT and nCSIRT.Mz | L-07, Lei 13/2026 art. 57 to 60, Annex II |
| Monthly report on response and resolution | Essential service and critical infrastructure operators | Same | Monthly | n/a | Sector CSIRT and nCSIRT.Mz | Lei 13/2026 art. 59 n.º 7, 60 n.º 7 |

Fines for failing to notify under Lei 13/2026: 80 to 100 public-service minimum wages (art. 76 i)). Notifying does not increase the notifier's liability (art. 58 to 60, n.º 3).

### Severity levels (L-02, Annex 3), for PB-2

| Level | Operational | Clients affected | Financial loss (Tier 1 base own funds) |
|---|---|---|---|
| Crítico | Outage of 200% of RTO/SLA or more; continuity plan activated | 25% or more | 0.50% or more |
| Alto | 100% to under 200% of RTO/SLA; external resources needed | 10% to under 25% | 0.20% to under 0.50% |
| Médio | 50% to under 100% of RTO; internal resources | 5% to under 10% | 0.10% to under 0.20% |
| Baixo | Under 50% of RTO; minimal internal resources | Under 5% | Under 0.10% |

Annex 3 also has a reputational column. The annex does not say whether one criterion is enough or how to combine them: **[A CONFIRMAR]**.

### Rules that support the kill switch

| Provision (L-01 directrizes) | Use on the site |
|---|---|
| Art. 24: a process to identify, assess and approve emergency changes, with a review afterwards. It does not mention approval in advance | Emergency changes (KS-5). Pre-approval is our recommendation, helped by art. 25 |
| Art. 25: policies that prohibit changes and patches that were not pre-approved | We infer that a kill switch should be approved in advance (KS-1, KS-4). The article does not say so |
| Art. 30 n.º 5 and 34 n.º 2: detect early enough to allow proactive containment, and isolate the point of compromise | KS-1, KS-5 |
| Art. 35 n.º 2: take immediate measures to contain | KS-1 |
| Art. 38: a clear strategy for telling affected clients, including alternatives; excluding clickable links is given as an example | CC-1, CC-2, CC-8 |
| Art. 40: a plan to isolate and neutralise a threat promptly and restore services safely | KS-1, KS-7 |
| Art. 41: test response plans regularly | PB-7 |
| Art. 5: self-assessment as at 31 December, with the remediation plan, sent by 31 March of the following year | GOV-3, institution |
| Art. 9 n.º 1: cyber risk is part of organisational risk management | GOV-1, institution |
| Art. 10 a), b) and c): responsibilities of all management and oversight functions, "incluindo as linhas de defesa", and committees; cyber risk built into governance structures, including direct reporting lines to the board; a cyber security function with resources, authority and access to the board, "sempre que aplicável" | GOV-2, institution. The number of lines is not stated |
| Art. 11 n.º 1 and 2 e): strategy approved by the board, including cyber risk appetite. Art. 11 n.º 3: strategy reviewed at least yearly. Art. 12 n.º 1 and 2: tolerance at least yearly, and measures for technical and executive reports. Annex rr) defines cyber risk tolerance | GOV-3 (strategy, board) and GOV-8 (tolerance, institution) |
| Art. 13: "Responsabilidades do órgão de administração": ultimately responsible for compliance; oversees, and may delegate to a committee; five further duties in n.º 2 | GOV-3, board |
| Art. 14: "Responsabilidades da gestão de topo": a senior executive responsible for implementation, independent, with direct access to the board; a written report to the board at least yearly | GOV-4, top management, not the board. The text does not use the title CISO |
| Art. 16 n.º 1 j): governance and oversight of cyber security independent of operations in its reporting, to segregate duties | GOV-7. It does not expressly forbid a CISO from reporting to a CIO, but creates a conflict to resolve |
| Art. 31 n.º 1 b), 33 and 40 n.º 4: roles for security operations, timely escalation, functions in the response plan | GOV-5, GOV-6, institution |
| Art. 60 to 66: outsourcing. Art. 63 a): contracts define each party's roles on access to data | GOV-7, institution |
| Art. 30 to 33: detection, continuous monitoring, alerts, escalation | PB-1, PB-3 |
| Art. 42: analyse causes and feed them into the plans | PB-1 |
| Art. 45: continuous training for staff, education for clients | PB-1 |
| Art. 53: tell the board about test results that show control deficiencies which cannot be corrected in time. It does not cover every gap | PB-7, GOV-3 |
| Art. 55: vulnerability assessments at least quarterly (domestic systemically important institutions) or half-yearly (others) | PB-7 |
| Art. 56: scenario-based exercise every year | PB-7 |
| Art. 57: penetration tests at least yearly, or after material changes | PB-7 |
| Art. 48: take part in information-sharing groups | Purpose of `/reportar` |

These are duties to plan, contain and test. **None of them requires a "kill switch" by name**, and none uses the words CISO, CIO, RACI, risk owner or three lines. Read in full on 24 December 2026.

Lei n.º 13/2026, read on the same day in the official gazette: art. 48 n.º 1 i), 2 and 3 i) (a person responsible for information security, with authority), art. 50 n.º 2 (the person in charge of the administrative area appoints the person responsible for cyber security and its internal auditor) and n.º 4 (an institutional CSIRT). Used in GOV-3.

 Levels N1 to N5, the S0 to S6 sequence and all target times must be labelled as recommendations.

### Lei n.º 14/2026: evidence

- Art. 18: a judicial authority can order data to be preserved for up to 3 months, renewable up to 1 year. The criminal investigation body can order it in urgent cases.
- Art. 19 and 20: disclosure of traffic data and orders to produce data.
- No general duty for a victim institution to report to the police was found in a keyword search of the law. **[A CONFIRMAR]** with legal counsel. nCSIRT.Mz states that notifying it does not replace reporting to the judicial or criminal police authority (L-08, section 7).

### Reporting channels for `/notificacoes` and REP-10

| Body | Channel | Status |
|---|---|---|
| Banco de Moçambique, incidents | BSA portal; fallback dsp_riscocibernetico@bancomoc.mz | CONFIRMED (L-03) |
| Banco de Moçambique, payment outages | snp_incidentes@bancomoc.mz | CONFIRMED (L-05) |
| nCSIRT.Mz | https://ncsirt.mz/formulario_ncsirt/inicio.php or reportar@csirt.mz; out-of-hours phone (+258) 21 49 87 86/7; normal hours 07:30 to 15:30 | CONFIRMED (L-08). The ncsirt.mz home page shows a different address, ncsirt@ncsirt.mz: [A CONFIRMAR] |
| CSIRT.GOV | https://csirt.gov.mz/ serves public administration | Not a channel for private institutions |
| Financial-sector CSIRT | None found. Being created (L-14). Sector regulators must create sector CSIRTs: Lei 13/2026 art. 36 n.º 1, read in the official text | [A CONFIRMAR] |

---

## 3. Conflicts between sources

| ID | Conflict | Proposed treatment until confirmed |
|---|---|---|
| C-1 | **Final report.** L-02 art. 6 counts 30 working days from the **interim** report. The form in L-03 says 30 working days after the **preliminary** report | The Aviso ranks above the Circular, but the shorter reading is the safe one. Show both, recommend the earlier date, and mark [A CONFIRMAR] |
| C-2 | **Resolved in under 24 hours.** "Cinco dias" does not say working days or where the count starts | Recommend 5 calendar days from the preliminary report, labelled as a cautious reading |
| C-3 | **Number of the outage circular.** The document says 01/OEF/2026; the file name on the regulator's website says 02/OEF/2026. Another circular dated 12 June is also numbered 01/OEF/2026 | Cite by subject and date (2 November 2026) |
| C-4 | **Interim outage report at 60 minutes, preliminary at 15.** L-05 n.º 2 can be read as both reports within 60 minutes; n.º 3 and the form set 15 for the preliminary | Use 15 and 60 |
| C-5 | **The 10-minute threshold leaves 5 minutes to send the 15-minute report** | Recommend preparing the report as soon as a payment service is cut |
| C-6 | **24-hour rule in L-01 and L-02.** Both count from occurrence and L-02 does not revoke L-01. L-01 covers cyber incidents only and has no severity threshold; L-02 reports only medium and above | They agree on time. Whether low-severity cyber incidents still fall under L-01 is [A CONFIRMAR] |
| C-7 | **Date of Aviso 8/GBM/2025.** Its heading says 20 November; it was published, and is cited by the regulator, as 9 December | Cite as "de 9 de Dezembro", matching the regulator |
| C-8 | **L-06 art. 16 n.º 3 refers to Aviso 2/GBM/2015**, later revoked by L-04 | Do not cite the 2015 notice |
| C-9 | **Regulation of Lei 13/2026** is due 180 days after publication: 28 December 2026. None was found, and none again when rechecked on 23 December 2026. The personal data bill (L-10) was approved in detail on 18 December 2026; no final vote or publication was found | Recheck before release |
| C-10 | **IMF note number.** The PDF says NOTE/2026/005; a search summary reported another format on the IMF page | Cite by title and date |
| C-11 | **Breakout time.** The IMF calls it a 65% reduction in time; CrowdStrike calls it a 65% increase in speed | Quote only "29 minutes on average in 2025" |
| C-12 | **SWIFT controls count.** Secondary sources give 25 or 26 mandatory controls | Do not state a number |

---

## 4. Status of the spec's leads (RES-4)

| Lead in the spec | Result |
|---|---|
| Aviso 2/GBM/2024 | Confirmed. In force; no revocation found. 24 hours from occurrence |
| Aviso 8/GBM/2025 | Confirmed, including the shorter path and severity levels. See C-1 and C-2 |
| Circular 01/EFI/2026 | Confirmed. Templates and channel found |
| Lei 13/2026 | Confirmed. The notification deadline is not set in the law, and no regulation was found |
| Lei 14/2026 | Confirmed in force. Evidence articles recorded |
| Aviso 6/GBM/2026 | Confirmed. Primary data centres and core systems must be in Mozambique; secondary data centres may be abroad with authorisation. Contracts must cover incident resolution and 24/7 support (art. 11), which is useful for vendor shutdown clauses |
| Personal data protection law | **Not in force.** Approved in detail on 18 December 2026; final vote, promulgation and publication still pending. The bill reportedly includes breach notification |
| IMF note, 29 minutes | Confirmed in the IMF text, which attributes it to CrowdStrike. CrowdStrike's own page shows 27 seconds and the 65% figure; the 29-minute average was not seen there |

**Not in the spec, and must be added to `/notificacoes`:** L-04, L-05 and L-06.

---

## 5. Threats in the last 12 months (RES-1)

| ID | Threat | Evidence | Source | Status |
|---|---|---|---|---|
| T-01 | Automated vulnerability exploitation | Agents used to reverse-engineer patches and scale exploitation of internet-facing servers without human intervention | Google Threat Intelligence Group, 17 Nov 2026: https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold | CONFIRMED |
| T-02 | AI-developed zero-day exploit | First case the group identified, planned for mass exploitation | Google Threat Intelligence Group, May 2026: https://cloud.google.com/blog/topics/threat-intelligence/ai-vulnerability-exploitation-initial-access | CONFIRMED |
| T-03 | Autonomous intrusion agents | Most operations in the report used AI to execute or orchestrate; people chose the targets | Anthropic, Sep 2026: https://anthropic.com/threat-intelligence-report-september-2026 | CONFIRMED |
| T-04 | Same, financial institutions among the targets | AI performed 80 to 90% of one campaign against about 30 targets; few succeeded | Anthropic, Nov 2025: https://www.anthropic.com/news/disrupting-AI-espionage | CONFIRMED, slightly older than 12 months |
| T-05 | Adaptive malware | Agents rebuilt malware until security products no longer detected it | T-03 report | CONFIRMED |
| T-06 | Deepfake voice and video fraud | Used to authorise payments, redirect funds and defeat identity checks | FSSCC and FS-ISAC, 2026: https://fsscc.org/wp-content/uploads/2026/03/FSSCC-AI-Generated-Fraud.pdf | CONFIRMED |
| T-07 | AI-written phishing | Same paper: convincing messages and scripts that adapt during a conversation | T-06 paper | CONFIRMED |
| T-08 | Credential attacks at scale | Password spray and token theft described as standard tools | Microsoft Digital Defense Report 2026 | SECONDARY: the download failed three times |
| T-09 | Attacks on the institution's own AI systems | Prompt injection, over-privileged agents; recommends human control and rollback | Joint guidance by CISA, NSA and the Australian, Canadian, New Zealand and UK centres, 2026: https://cyber.gc.ca/en/guidance/careful-adoption-agentic-ai | CONFIRMED |
| T-10 | Breakout time | 29 minutes on average in 2025; fastest 27 seconds | IMF note, Jun 2026: https://www.imf.org/-/media/files/publications/imf-notes/2026/english/insea2026005.pdf ; CrowdStrike: https://www.crowdstrike.com/en-us/global-threat-report/ | 29 min: CONFIRMED via IMF. 27 s: CONFIRMED on the vendor's page |
| T-11 | Hand-off between attackers | Sometimes under 30 seconds; attackers also target backups, identity and virtualisation | Mandiant M-Trends 2026: https://cloud.google.com/security/resources/m-trends-executive-edition | PAGE ONLY |

**Caution for publication.** Most figures come from security vendors, measured on their own customers. None is specific to Mozambique. The 29-minute average covers criminal intrusions in general, not only AI-driven ones. The site should say so.

---

## 6. Frameworks (RES-2)

| ID | Framework | Current version | Status | Link |
|---|---|---|---|---|
| F-01 | NIST SP 800-61 Rev. 3 | April 2025. Supersedes Rev. 2 | CONFIRMED | https://csrc.nist.gov/pubs/sp/800/61/r3/final |
| F-02 | NIST SP 800-61 Rev. 2 | August 2012. Withdrawn 3 April 2025 | CONFIRMED | https://csrc.nist.gov/pubs/sp/800/61/r2/final |
| F-03 | NIST CSF | 2.0 | PAGE ONLY | https://www.nist.gov/cyberframework |
| F-04 | NIST SP 800-207, Zero Trust | August 2020 | PAGE ONLY | https://csrc.nist.gov/pubs/sp/800/207/final |
| F-05 | MITRE ATT&CK | v20.1, from 13 October 2026 | CONFIRMED | https://attack.mitre.org/resources/versions/ |
| F-06 | MITRE D3FEND | 1.6.0 | PAGE ONLY | https://d3fend.mitre.org/ |
| F-07 | MITRE ATLAS | Data release v2026.11, 27 November 2026 | PAGE ONLY | https://atlas.mitre.org/ |
| F-18 | Three Lines Model | The Institute of Internal Auditors, Statement of Position, 2026 | CONFIRMED, read 24 Dec 2026. It replaces the 2020 paper, which is not cited. First line owns the risk, second line supports and challenges, third line gives independent assurance; outsourcing does not change accountability | https://www.theiia.org/globalassets/site/resources/statements-of-position/tlm_assurance_advice_support_effective_gov_en.pdf |
| F-19 | COSO ERM, Executive Summary | June 2017 | CONFIRMED, read 24 Dec 2026. Board risk oversight and risk appetite | https://www.coso.org/_files/ugd/3059fc_61ea5985b03c4293960642fdce408eaa.pdf |
| n/a | ISO 31000 | n/a | The publisher's page could not be opened. Not cited | n/a |
| F-08 | FIRST TLP | 2.0, authoritative from August 2022 | CONFIRMED | https://www.first.org/tlp/ |
| F-09 | CISA incident and vulnerability response playbooks | Date not checked | PAGE ONLY | https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks |
| F-10 | SANS Incident Handler's Handbook | Date not checked | PAGE ONLY | https://www.sans.org/white-papers/33901 |
| F-11 | ISO/IEC 27035 | Parts 1 and 2: 2023; part 3: 2020; part 4: 2024 | SECONDARY (ISO blocked access) | https://www.iso.org/standard/78973.html |
| F-12 | FSB FIRE, incident reporting format | Final report, 15 April 2025 | PAGE ONLY | https://www.fsb.org/2025/04/format-for-incident-reporting-exchange-fire-final-report/ |
| F-13 | FSB effective practices for response and recovery | October 2020 | PAGE ONLY | https://www.fsb.org/2020/10/effective-practices-for-cyber-incident-response-and-recovery-final-report/ |
| F-14 | CPMI-IOSCO cyber resilience guidance | 29 June 2016 | PAGE ONLY | https://www.bis.org/cpmi/publ/d146.htm |
| F-15 | SWIFT CSP controls | v2026; attestation by 31 December 2026 | SECONDARY (site returned an error) | https://www.swift.com/myswift/customer-security-programme/understand-controls |
| F-16 | PCI DSS | v4.0.1 | PAGE ONLY | https://www.pcisecuritystandards.org/document_library/ |
| F-17 | CIS Controls | v8.1 | PAGE ONLY | https://www.cisecurity.org/controls |

### Four phases mapped to CSF 2.0 (PB-1)

This is NIST's own mapping, from Table 1 of SP 800-61 Rev. 3:

| Phase (Rev. 2) | CSF 2.0 Functions |
|---|---|
| Preparação | Govern, Identify (all categories), Protect |
| Detecção e Análise | Detect, Identify (Improvement) |
| Contenção, Erradicação e Recuperação | Respond, Recover, Identify (Improvement) |
| Actividades Pós-Incidente | Identify (Improvement) |

**Reuse.** Text will be original and credited. Licence terms for ISO, SWIFT, PCI, CIS and MITRE material were not reviewed: name and link to them, and do not copy tables or text. Check terms before reusing any ATT&CK technique descriptions.

---

## 7. Existing playbooks (RES-3)

| ID | Source | What it offers | Status |
|---|---|---|---|
| P-01 | G7 Cyber Expert Group, Reconnection Framework Best Practice (2025): https://home.treasury.gov/system/files/216/G7-CEG-Reconnection-Framework-Best-Practice.pdf | When and how to reconnect a quarantined organisation; independent assurance; communication | Read in extracts |
| P-02 | G7 Cyber Expert Group, Technical Annex (2026): https://assets.publishing.service.gov.uk/media/6a6a24210ddb7e4831c629de/G7_Cyber_Expert_Group_Reconnection_Framework_Best_Practice_Technical_Annex.pdf | Adds "Phase 0: Disconnection". In urgent cases the cybersecurity function may start the cut; the decision to reconnect normally stays with the accountable business | Read in extracts |
| P-03 | SIFMA and FSSCC, Reconnection Framework (Dec 2025): https://www.sifma.org/wp-content/uploads/2025/12/SIFMA-FSSCC-Reconnection-Framework-December-2025.pdf | Assess, Remediate, Assure, Reconnect, Recover, with attestation guidance | Read in extracts |

P-01 and P-02 state that they do not set regulatory expectations. P-02 is strong support for KS-4 (act without waiting) and KS-7 (a different, slower decision to restore).

**Gap:** no public playbook was found that covers endpoint registers linked to shutdown cards. FS-ISAC, CMORG and other national CSIRT playbooks were not reviewed in full. That gap does not block milestone 1.

---

## 8. Still to confirm

See the `[A CONFIRMAR]` list in `PROGRESS.md`. It is the single list, and `src/data/open-points.ts`, shown on `/recursos`, uses the same numbers.

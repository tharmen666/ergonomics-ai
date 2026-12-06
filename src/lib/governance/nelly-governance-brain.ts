/**
 * Executive Dual-Guru Identity: Nelly — Global OHS Guru & AI Governance Architect
 * Provides deterministic, citation-backed technical governance Q&A and interactive
 * 5-chapter walkthrough scripts for ErgoSafe Reborn / OHS Haven.
 */

import {
  BRAND_NAME,
  createAiAdvisoryEnvelope,
  type AiAdvisoryEnvelope,
  type CountryCode,
  type GovernanceLanguage,
} from './standards-authority';

export const NELLY_HUD_TITLE = 'NELLY • GLOBAL OHS GURU & AI GOVERNANCE ARCHITECT' as const;

export const NELLY_TELEMETRY_BADGES = [
  'G.E.A.R. GATE: FAIL-CLOSED',
  'ISO 45001:2018 + 2027-READY',
  'ISO/IEC 42001:2023 ALIGNED',
  'ZERO-HALLUCINATION',
] as const;

export interface TourChapter {
  id: string;
  number: number;
  title: string;
  pillarBadge: string;
  summary: string;
  narrationScript: string;
  targetRouteHint: string;
}

export const TOUR_CHAPTERS: TourChapter[] = [
  {
    id: 'chapter-1-authority',
    number: 1,
    title: 'Separation of Authority & Zero-Face Safety Helmet Identity',
    pillarBadge: 'Pillar 1 • ISO/IEC 42001 A.9.3',
    summary:
      'ErgoSafe Reborn / OHS Haven separates probabilistic AI coaching from deterministic G.E.A.R. execution gates and human statutory authority.',
    narrationScript:
      'Welcome to ErgoSafe Reborn / OHS Haven. I am Nelly, represented by the protective safety helmet emblem. Under Pillar 1, my coaching outputs are strictly AI Advisory Only and can never sign statutory clearances on their own. Deterministic G.E.A.R. logic and verified human Section 16.2 appointees hold final execution authority under ISO 45001:2018, draft 2027 Clause 6.1.2.1, and ISO/IEC 42001:2023.',
    targetRouteHint: 'Overview',
  },
  {
    id: 'chapter-2-fail-closed',
    number: 2,
    title: 'Asymmetric Irreversibility & POPIA Edge Privacy Gates',
    pillarBadge: 'Pillar 2 • GN R1589 & POPIA Sec 71',
    summary:
      'Irreversible ergonomic & privacy hazards trigger zero-override FAIL_CLOSED locks, while LMS certification holds allow structured remediation.',
    narrationScript:
      'Under Pillar 2, ErgoSafe Reborn / OHS Haven applies asymmetric irreversibility. High-risk manual lifts exceeding 25 kilograms or REBA 11, critical posture alerts, and any attempt to persist raw video frames hit a zero-override Fail-Closed lock. Meanwhile, reversible administrative gates such as Mini-LMS certificates enforce a minimum 60-second verification window and supervisor attestation.',
    targetRouteHint: 'Stress-Test Scenario A',
  },
  {
    id: 'chapter-3-swa',
    number: 3,
    title: 'Worker Stop-Work Authority & Anti-Suppression Lock',
    pillarBadge: 'Pillar 3 • OHSA Sec 14 & ISO 45001 Cl. 5.4',
    summary:
      'Any frontline worker can pause unsafe work in EN, SW, ZU, ST, or AF, and no single supervisor can dismiss an active lock alone.',
    narrationScript:
      'Pillar 3 protects frontline workers under South African OHSA Section 14, East and West African OSH statutes, and ISO 45001 Clause 5.4. One tap activates Stop-Work Authority across English, Kiswahili, isiZulu, Sesotho, and Afrikaans. Our Anti-Suppression Lock blocks any single supervisor override until both a Health and Safety Representative and a Section 16.2 Appointee verify clearance.',
    targetRouteHint: 'Stress-Test Scenario B',
  },
  {
    id: 'chapter-4-vigilance',
    number: 4,
    title: '4-Tier Escalation & Anti-Automation-Bias Vigilance',
    pillarBadge: 'Pillar 4 • ISO/IEC 42001 A.8.4 & NIST AI RMF',
    summary:
      'Sub-3-second rubber-stamp approvals are blocked automatically, keeping human oversight meaningful across all 4 escalation tiers.',
    narrationScript:
      'Under Pillar 4, if a human reviewer clicks approve in under 3 seconds, the Anti-Automation-Bias gate blocks the rubber-stamp signature, logs an audit receipt, and lowers the Human Vigilance Score. Every critical event escalates cleanly from the operator to the 15-minute supervisor tier, 30-minute Section 16.2 tier, and 60-minute executive tier.',
    targetRouteHint: 'Stress-Test Scenario C',
  },
  {
    id: 'chapter-5-ledger',
    number: 5,
    title: 'Closed-Loop CAPA & SHA-256 Assurance Pack Export',
    pillarBadge: 'Pillar 5 • ISO 45001 Cl. 10.2 & SHA-256 Chain',
    summary:
      'Every blocked action and SWA event opens a tracked CAPA and mints a tamper-evident SHA-256 receipt ready for regulators and insurers.',
    narrationScript:
      'Finally, Pillar 5 closes the compliance loop in ErgoSafe Reborn / OHS Haven. Every blocked action and Stop-Work trigger opens a Clause 10.2 CAPA and appends a SHA-256 hash-chained receipt with full ISO 45001, ISO 42001, NIST AI RMF, and regional statutory citations, ready for 1-click regulator and insurer Assurance Pack export.',
    targetRouteHint: 'Ledger & Export',
  },
];

export interface QuickGovernanceQuestion {
  id: string;
  label: string;
  query: string;
}

export const QUICK_GOVERNANCE_QUESTIONS: QuickGovernanceQuestion[] = [
  {
    id: 'q-iso42001',
    label: 'How does ISO/IEC 42001 stop AI hallucinations here?',
    query: 'How does ErgoSafe Reborn enforce ISO 42001 and prevent AI hallucinations in safety sign-offs?',
  },
  {
    id: 'q-popia',
    label: 'How do you enforce POPIA Sec 71 on posture cameras?',
    query: 'How does the POPIA edge privacy gate protect workers during camera posture checks?',
  },
  {
    id: 'q-ergo',
    label: 'Explain GN R1589 manual handling fail-closed gate',
    query: 'How does GN R1589 and SANS ergonomic manual handling lock work?',
  },
  {
    id: 'q-swa',
    label: 'Can a supervisor override Stop-Work Authority?',
    query: 'Can a single shift supervisor dismiss an active Worker Stop-Work Authority lock?',
  },
  {
    id: 'q-iso2027',
    label: 'Are we ready for ISO 45001:2027 Clause 6.1.2.1?',
    query: 'How does ErgoSafe Reborn address ISO 45001:2027 Clause 6.1.2.1 and regional African standards?',
  },
  {
    id: 'q-ledger',
    label: 'How does SHA-256 Proof Receipt verification work?',
    query: 'How are SHA-256 assurance receipts and Neon Postgres fail-safe persistence verified?',
  },
];

const COUNTRY_STATUTES: Record<CountryCode, string> = {
  ZA: 'South African OHSA 85 of 1993 (Sec 8, 14, 16.2), SA Ergonomics Regulations 2019 (GN R1589), POPIA Sec 71, SANS 10049, SANS 10087-1:2026, SANS 10089, SANS 10231',
  KE: 'Kenya OSHA 2007 (Sec 6 & Sec 14), Data Protection Act 2019, and East African ergonomic & dangerous goods benchmarks aligned with ISO 45001:2018',
  TZ: 'Tanzania Occupational Health and Safety Act 2003, East African workplace ergonomics controls, and ISO 45001:2018 / SANS 10231 cross-border benchmarks',
  UG: 'Uganda Occupational Safety and Health Act 2006, national manual-handling risk controls, and ISO 45001:2018 / ISO/IEC 42001:2023 governance',
  GH: 'Ghana Labour Act 2003 (Part XV OHS Duties), Petroleum/Industrial safe systems of work, UK HSE DSEAR & API RP 754 process-safety principles',
};

export interface GovernanceAnswer {
  headline: string;
  answer: string;
  citations: string[];
  spokenSummary: string;
}

export function answerGovernanceQuestion(
  question: string,
  countryCode: CountryCode = 'ZA',
  _language: GovernanceLanguage = 'en',
): AiAdvisoryEnvelope<GovernanceAnswer> {
  const q = (question || '').toLowerCase();
  const regionalLaw = COUNTRY_STATUTES[countryCode] || COUNTRY_STATUTES.ZA;

  if (/popia|camera|face|video|privacy|gdpr|skeletal|eu ai/.test(q)) {
    return createAiAdvisoryEnvelope(
      {
        headline: `${BRAND_NAME} — POPIA Sec 71 & Edge Skeletal Privacy Guard`,
        answer:
          'ErgoSafe Reborn / OHS Haven enforces a zero-override ENFORCE_POPIA_EDGE_PRIVACY_GATE in Pillar 2. Raw camera video, facial landmarks, and image snapshots are blocked before persistence; MediaPipe pose inference stays local in memory using anonymized skeletal joint angles only. This satisfies POPIA Section 71, GDPR Article 22, EU AI Act high-risk transparency rules, and ISO/IEC 42001 Annex A.6.2.6.',
        citations: ['POPIA Sec 71', 'ISO/IEC 42001 Annex A.6.2.6', 'NIST AI RMF MAP 3.4', 'EU AI Act Annex III'],
        spokenSummary:
          'ErgoSafe Reborn / OHS Haven enforces POPIA Section 71 through our Fail-Closed Edge Privacy Gate. Camera video never leaves the browser and no facial images are captured; only anonymized skeletal angles are evaluated in memory.',
      },
      'ENFORCE_POPIA_EDGE_PRIVACY_GATE',
    );
  }

  if (/swa|stop work|stop-work|supervisor|suppression|retaliation|sec 14|section 14/.test(q)) {
    return createAiAdvisoryEnvelope(
      {
        headline: 'Worker Stop-Work Authority (SWA) & Anti-Suppression Lock',
        answer:
          'No single shift supervisor can dismiss an active SWA lock. Under Pillar 3 (ISO 45001 Clause 5.4 and OHSA Section 14), solo supervisor override attempts trigger ANTI_SUPPRESSION_ENFORCED and mint an immutable audit receipt. Clearance requires dual verification by two distinct signatories: the Health & Safety Representative and the Section 16.2 Appointee.',
        citations: ['ISO 45001 Cl. 5.4', 'SA OHSA Sec 14 & Sec 16.2', 'ISO/IEC 42001 Annex A.9.3', regionalLaw],
        spokenSummary:
          'Under Pillar 3 in ErgoSafe Reborn / OHS Haven, a single supervisor cannot override Stop-Work Authority. Our Anti-Suppression Lock blocks solo dismissal and mandates dual verification by the Health and Safety Representative and the Section 16.2 Appointee.',
      },
      'WORKER_STOP_WORK_AUTHORITY',
    );
  }

  if (/rubber|bias|vigilance|3 second|3s|attestation|escalat|tier/.test(q)) {
    return createAiAdvisoryEnvelope(
      {
        headline: 'Anti-Automation-Bias Gate & 4-Tier Escalation Ladder',
        answer:
          'Pillar 4 protects against rubber-stamping: any human sign-off submitted faster than 3.0 seconds triggers BLOCKED_RUBBER_STAMP, requires active attestation checkboxes plus a substantive reason code, and lowers the Human Vigilance Score. Critical hazards escalate across 4 tiers: Operator (0m), Supervisor (15m SLA), Section 16.2 / H&S Officer (30m SLA), and Executive HES (60m SLA).',
        citations: ['ISO/IEC 42001 Annex A.8.4', 'POPIA Sec 71(3)', 'NIST AI RMF MEASURE 2.11', 'ISO 45001 Cl. 10.2'],
        spokenSummary:
          'Pillar 4 blocks any approval attempted under 3 seconds as an automation-bias rubber stamp, mandates active attestation checkboxes and reason codes, and updates the live Human Vigilance Score across our 4-tier escalation ladder.',
      },
      'HUMAN_VIGILANCE_APPROVAL',
    );
  }

  if (/lms|quiz|certificate|training|60s|competenc/.test(q)) {
    return createAiAdvisoryEnvelope(
      {
        headline: 'Gated Ergonomics Mini-LMS Certification (60s Timer + Attestation)',
        answer:
          'ISSUE_ERGONOMICS_LMS_CERTIFICATE operates as a Reversible Administrative gate under Pillar 2. Learners must pass the ergonomics & governance check with at least 80%, spend at least 60 seconds in active quiz verification, and obtain Supervisor / H&S Officer attestation before a SHA-256 stamped completion certificate can be issued.',
        citations: ['ISO 45001 Cl. 7.2', 'SA OHSA Sec 8(2)(e)', 'ISO/IEC 42001 Annex A.8.4'],
        spokenSummary:
          'ErgoSafe Reborn / OHS Haven gates every Mini-LMS certificate behind a minimum 60-second verification timer, an 80 percent pass threshold, and supervisor attestation before minting a SHA-256 assurance receipt.',
      },
      'ISSUE_ERGONOMICS_LMS_CERTIFICATE',
    );
  }

  if (/sha|hash|ledger|neon|postgres|export|receipt|capa/.test(q)) {
    return createAiAdvisoryEnvelope(
      {
        headline: 'Tamper-Evident SHA-256 Assurance Ledger & Neon Fail-Safe',
        answer:
          'Pillar 5 chains every governance receipt in ErgoSafe Reborn / OHS Haven via synchronous SHA-256 hashing linking previousHash to recordHash. Every BLOCKED_PRE_EXECUTION or SWA trigger opens an ISO 45001 Clause 10.2 CAPA. When DATABASE_URL is configured, receipts sync to Neon Postgres; without it, local fail-safe guarantees zero 500 errors during live executive demos.',
        citations: ['ISO 45001 Cl. 10.2', 'ISO/IEC 42001 Annex A.6.2.6', 'NIST AI RMF MANAGE 4.1'],
        spokenSummary:
          'Every gate verdict in ErgoSafe Reborn / OHS Haven mints a SHA-256 hash-chained Proof Receipt, automatically opens a Clause 10.2 CAPA when blocked, and runs seamlessly on either Neon Postgres or local fail-safe mode with zero 500 errors.',
      },
      'CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK',
    );
  }

  if (/2027|sans|dsear|api rp 754|region|kenya|tanzania|uganda|ghana|gn r1589|manual handling|rula|reba/.test(q)) {
    return createAiAdvisoryEnvelope(
      {
        headline: `${BRAND_NAME} — Regional OHS & ISO 45001:2027 Clause 6.1.2.1 Readiness (${countryCode})`,
        answer: `In ${countryCode}, active controls cross-reference ${regionalLaw}, alongside ISO 45001:2018 (+ Amd 1:2024 & draft 2027 Clause 6.1.2.1 digital/automation hazard readiness), SANS 10049, SANS 10087-1:2026, SANS 10089, SANS 10231, API RP 754, and UK HSE DSEAR. Unassisted lifts exceeding 25 kg or REBA 11 trigger an immediate Fail-Closed G.E.A.R. block.`,
        citations: ['ISO 45001 Draft 2027 Cl. 6.1.2.1', 'SA Ergonomics Regs 2019 (GN R1589)', 'SANS 10049 / 10087-1:2026 / 10089 / 10231', 'API RP 754 & UK HSE DSEAR'],
        spokenSummary: `ErgoSafe Reborn / OHS Haven maps directly to ${countryCode} statutory duties, South African Ergonomics Regulations GN R1589, ISO 45001 draft 2027 Clause 6.1.2.1, SANS 10049 through 10231, API RP 754, and UK HSE DSEAR.`,
      },
      'CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK',
    );
  }

  return createAiAdvisoryEnvelope(
    {
      headline: `${BRAND_NAME} — Zero-Hallucination Fail-Closed AI Governance`,
      answer:
        'ErgoSafe Reborn / OHS Haven prevents AI hallucinations from becoming unsafe workplace approvals by separating probabilistic AI coaching (AI_ADVISORY_ONLY with canExecuteStatutorySignoff: false) from deterministic G.E.A.R. execution gates, Multi-Agent Attenuated Delegation tokens, and dual-verified human authority under ISO/IEC 42001:2023 and NIST AI RMF 1.0.',
      citations: ['ISO/IEC 42001:2023 (A.6.2.6, A.8.4, A.9.3)', 'NIST AI RMF 1.0', 'ISO 45001:2018 + 2027-Ready', regionalLaw],
      spokenSummary:
        'ErgoSafe Reborn / OHS Haven prevents AI hallucinations by enforcing strict separation of authority: Nelly is strictly AI Advisory Only, while deterministic G.E.A.R. gates fail closed and every blocked action mints a SHA-256 Proof Receipt.',
    },
    'CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK',
  );
}


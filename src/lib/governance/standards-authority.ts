/**
 * Pillar 1: Separation of Decision Authority & Global Standards Crosswalk
 * Decouples probabilistic AI guidance (Nelly) from deterministic execution gates
 * (G.E.A.R. Logic) and human statutory authority.
 */

export const BRAND_NAME = 'ErgoSafe Reborn / OHS Haven' as const;

export type AuthorityTier =
  | 'AI_ADVISORY_ONLY'
  | 'DETERMINISTIC_GEAR_GATE'
  | 'HUMAN_STATUTORY_AUTHORITY';

export type CountryCode = 'ZA' | 'KE' | 'TZ' | 'UG' | 'GH';

export type GovernanceLanguage = 'en' | 'sw' | 'zu' | 'st' | 'af';

export interface StandardsTag {
  iso45001Clause: string;
  iso42001Control: string;
  nistAiRmfFunction: string;
  statutoryCitation: string;
}

export interface AiAdvisoryEnvelope<T> {
  authorityTier: 'AI_ADVISORY_ONLY';
  canExecuteStatutorySignoff: false;
  appName: typeof BRAND_NAME;
  generatedAt: string;
  advisory: T;
  standards: StandardsTag;
}

export interface AttenuatedDelegationToken {
  tokenId: string;
  agentId: string;
  issuedAt: string;
  grantedScopes: string[];
  deniedScopes: string[];
  canExecuteStatutorySignoff: false;
}

export const STANDARDS_CROSSWALK: Record<string, StandardsTag> = {
  CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK: {
    iso45001Clause: 'ISO 45001:2018 Cl. 8.1.2 & Draft 2027 Cl. 6.1.2.1 (New-Tech & Biomechanical Hazards)',
    iso42001Control: 'ISO/IEC 42001:2023 Annex A.8.4 & A.9.3 (Human Oversight of Safety-Critical AI)',
    nistAiRmfFunction: 'NIST AI RMF 1.0 GOVERN 1.2 / MANAGE 2.2 (Pre-Execution Risk Containment)',
    statutoryCitation: 'SA OHSA 85 of 1993 Sec 8(1)-(2) & SA Ergonomics Regulations 2019 (GN R1589) Reg 6-8',
  },
  OVERRIDE_CRITICAL_POSTURE_STOP_ALERT: {
    iso45001Clause: 'ISO 45001:2018 Cl. 8.1.2 & Cl. 10.2 (Hierarchy of Controls & Incident Prevention)',
    iso42001Control: 'ISO/IEC 42001:2023 Annex A.6.2.6 & A.9.3 (Fail-Closed Safety Interlock)',
    nistAiRmfFunction: 'NIST AI RMF 1.0 MEASURE 2.6 / MANAGE 2.4 (Zero-Override Hard Stop)',
    statutoryCitation: 'SA Ergonomics Regulations 2019 (GN R1589) Reg 7 + East/West Africa OSH Duties (KE/TZ/UG/GH)',
  },
  ENFORCE_POPIA_EDGE_PRIVACY_GATE: {
    iso45001Clause: 'ISO 45001:2018 Cl. 5.4 & Draft 2027 Cl. 6.1.2.1 (Digital Workplace Surveillance Guard)',
    iso42001Control: 'ISO/IEC 42001:2023 Annex A.6.2.6 & A.7.5 (Data Minimization & Edge Privacy)',
    nistAiRmfFunction: 'NIST AI RMF 1.0 MAP 3.4 / GOVERN 1.4 (Privacy-Enhanced Telemetry)',
    statutoryCitation: 'POPIA Sec 71 (Automated Decision Guardrails) & GDPR Art. 22 / EU AI Act High-Risk Annex III',
  },
  ISSUE_ERGONOMICS_LMS_CERTIFICATE: {
    iso45001Clause: 'ISO 45001:2018 Cl. 7.2 & Cl. 7.3 (Competence, Training & Awareness Verification)',
    iso42001Control: 'ISO/IEC 42001:2023 Annex A.8.4 (Attested Human Sign-Off Verification)',
    nistAiRmfFunction: 'NIST AI RMF 1.0 GOVERN 2.1 / MANAGE 3.1 (Verified Human Competency)',
    statutoryCitation: 'SA OHSA 85 of 1993 Sec 8(2)(e) & SANS 10049 / Sector Competence Directives',
  },
  WORKER_STOP_WORK_AUTHORITY: {
    iso45001Clause: 'ISO 45001:2018 Cl. 5.4 (Consultation & Participation — Right to Remove From Danger)',
    iso42001Control: 'ISO/IEC 42001:2023 Annex A.9.3 (Non-Suppressible Human Veto Authority)',
    nistAiRmfFunction: 'NIST AI RMF 1.0 GOVERN 3.2 / MANAGE 4.1 (Worker Override Protection)',
    statutoryCitation: 'SA OHSA 85 of 1993 Sec 14 & Sec 16.2 + KE OSHA 2007 / TZ OSHA 2003 / UG OSH Act 2006 / GH Labour Act',
  },
  HUMAN_VIGILANCE_APPROVAL: {
    iso45001Clause: 'ISO 45001:2018 Cl. 9.1 & Cl. 10.2 (Active Management Review & CAPA Verification)',
    iso42001Control: 'ISO/IEC 42001:2023 Annex A.8.4 & A.9.3 (Anti-Automation-Bias Human Review)',
    nistAiRmfFunction: 'NIST AI RMF 1.0 MEASURE 2.11 / MANAGE 2.3 (Meaningful Human Control)',
    statutoryCitation: 'SA OHSA 85 of 1993 Sec 16.2 & POPIA Sec 71(3) (Substantive Human Reconsideration)',
  },
};

export function createAiAdvisoryEnvelope<T>(
  advisory: T,
  gateKey: string = 'CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK',
): AiAdvisoryEnvelope<T> {
  return {
    authorityTier: 'AI_ADVISORY_ONLY',
    canExecuteStatutorySignoff: false,
    appName: BRAND_NAME,
    generatedAt: new Date().toISOString(),
    advisory,
    standards:
      STANDARDS_CROSSWALK[gateKey] || STANDARDS_CROSSWALK.CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK,
  };
}

/**
 * Deterministic runtime assertion ensuring probabilistic AI output can never
 * impersonate or execute a statutory sign-off or G.E.A.R. clearance.
 */
export function assertAiCannotExecuteSignoff(output: {
  authorityTier?: string;
  canExecuteStatutorySignoff?: boolean;
  attemptsStatutoryExecution?: boolean;
}): void {
  if (
    output.authorityTier === 'AI_ADVISORY_ONLY' &&
    (output.canExecuteStatutorySignoff !== false || output.attemptsStatutoryExecution)
  ) {
    throw new Error(
      'GOVERNANCE VIOLATION (Pillar 1 FAIL-CLOSED): AI_ADVISORY_ONLY output is strictly prohibited from executing statutory sign-off.',
    );
  }
}

const RESTRICTED_SCOPES = new Set([
  'STATUTORY_SIGNOFF',
  'OVERRIDE_IRREVERSIBLE_GATE',
  'DISMISS_SWA_SOLO',
  'PERSIST_RAW_CAMERA_FRAME',
]);

/**
 * Mints an attenuated delegation token for autonomous/assistant sub-flows.
 * Privileges can only shrink (strict intersection with parentScope), and restricted
 * statutory/safety scopes are always stripped.
 */
export function createAttenuatedDelegationToken(
  parentScope: string[],
  requestedScope: string[],
  agentId: string,
): AttenuatedDelegationToken {
  const parentSet = new Set(parentScope);
  const grantedScopes: string[] = [];
  const deniedScopes: string[] = [];

  for (const scope of requestedScope) {
    if (RESTRICTED_SCOPES.has(scope) || !parentSet.has(scope)) {
      deniedScopes.push(scope);
    } else {
      grantedScopes.push(scope);
    }
  }

  return {
    tokenId: `ATTEN-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    agentId,
    issuedAt: new Date().toISOString(),
    grantedScopes,
    deniedScopes,
    canExecuteStatutorySignoff: false,
  };
}


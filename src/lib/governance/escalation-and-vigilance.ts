/**
 * Pillar 4: 4-Tier Statutory Escalation & Anti-Automation-Bias Gates
 * Blocks < 3-second rubber-stamp approvals, requires active attestation + reason
 * codes, and tracks a live Human Vigilance Telemetry Score.
 */

import { create } from 'zustand';
import { useAssuranceLedgerStore, type AssuranceReceipt } from './assurance-ledger';
import type { CountryCode } from './standards-authority';

export interface EscalationTier {
  tier: 1 | 2 | 3 | 4;
  role: string;
  slaMinutes: number;
  statutoryMandate: string;
  triggerAction: string;
}

export const ESCALATION_LADDER: EscalationTier[] = [
  {
    tier: 1,
    role: 'Frontline Operator / Ergonomics Worker',
    slaMinutes: 0,
    statutoryMandate: 'SA OHSA Sec 14 / ISO 45001 Cl. 5.4',
    triggerAction: 'Immediate self-pause or 1-tap Stop-Work Authority (SWA) invocation on acute hazard or load > 25 kg.',
  },
  {
    tier: 2,
    role: 'Shift / Site Supervisor',
    slaMinutes: 15,
    statutoryMandate: 'SA OHSA Sec 8 / GN R1589 Reg 6',
    triggerAction: 'Verify engineering/mechanical assist containment within 15 minutes; cannot solo-override SWA.',
  },
  {
    tier: 3,
    role: 'Section 16.2 Appointee / H&S Officer',
    slaMinutes: 30,
    statutoryMandate: 'SA OHSA Sec 16(2) & Sec 17 H&S Rep',
    triggerAction: 'Dual statutory verification with H&S Representative, CAPA root-cause review, and vigilance attestation within 30 minutes.',
  },
  {
    tier: 4,
    role: 'Executive HES / Enterprise HQ & Information Officer',
    slaMinutes: 60,
    statutoryMandate: 'ISO 45001 Cl. 9.3 / POPIA Sec 71 / ISO 42001 A.9.3',
    triggerAction: 'Systemic multi-site control escalation, insurer assurance review, and regulatory notification within 60 minutes.',
  },
];

export interface VigilanceEvaluationInput {
  actorId: string;
  actionLabel: string;
  reviewDurationMs: number;
  allAttestationsChecked: boolean;
  reasonCode: string;
  countryCode?: CountryCode;
}

export interface VigilanceVerdict {
  allowed: boolean;
  verdict: 'APPROVED_VERIFIED' | 'BLOCKED_RUBBER_STAMP' | 'BLOCKED_PRE_EXECUTION';
  warning?: string;
  vigilanceScore: number;
  receipt: AssuranceReceipt;
}

interface VigilanceStoreState {
  vigilanceScore: number;
  rubberStampBlocks: number;
  verifiedApprovals: number;
  lastWarning: string | null;
  evaluateHumanApprovalVigilance: (input: VigilanceEvaluationInput) => VigilanceVerdict;
}

export const useVigilanceStore = create<VigilanceStoreState>((set, get) => ({
  vigilanceScore: 94,
  rubberStampBlocks: 1,
  verifiedApprovals: 4,
  lastWarning: null,

  evaluateHumanApprovalVigilance: (input) => {
    const ledger = useAssuranceLedgerStore.getState();
    const country = input.countryCode || ledger.activeCountry || 'ZA';
    const state = get();

    if (input.reviewDurationMs < 3000) {
      const warning = `ANTI-AUTOMATION-BIAS WARNING: Approval attempted in ${(input.reviewDurationMs / 1000).toFixed(1)}s (< 3.0s minimum substantive review window). Rubber-stamp sign-off blocked under ISO/IEC 42001 A.8.4 & POPIA Sec 71.`;
      const nextBlocks = state.rubberStampBlocks + 1;
      const nextScore = Math.max(40, Math.round(state.vigilanceScore - 6));

      const receipt = ledger.appendReceipt({
        countryCode: country,
        actionType: 'HUMAN_VIGILANCE_APPROVAL',
        irreversibilityTier: 'REVERSIBLE_ADMINISTRATIVE',
        verdict: 'BLOCKED_RUBBER_STAMP',
        authorityTier: 'DETERMINISTIC_GEAR_GATE',
        actorId: input.actorId || 'reviewer-01',
        summary: `${input.actionLabel}: ${warning}`,
        openCapaTitle: `Human vigilance retraining: ${input.actorId} attempted <3s rubber-stamp approval`,
      });

      set({
        rubberStampBlocks: nextBlocks,
        vigilanceScore: nextScore,
        lastWarning: warning,
      });

      return {
        allowed: false,
        verdict: 'BLOCKED_RUBBER_STAMP',
        warning,
        vigilanceScore: nextScore,
        receipt,
      };
    }

    if (!input.allAttestationsChecked || !input.reasonCode.trim()) {
      const warning =
        'ATTESTATION INCOMPLETE: Active control checkboxes and a substantive reason code are required before statutory sign-off.';
      const receipt = ledger.appendReceipt({
        countryCode: country,
        actionType: 'HUMAN_VIGILANCE_APPROVAL',
        irreversibilityTier: 'REVERSIBLE_ADMINISTRATIVE',
        verdict: 'BLOCKED_PRE_EXECUTION',
        authorityTier: 'DETERMINISTIC_GEAR_GATE',
        actorId: input.actorId || 'reviewer-01',
        summary: `${input.actionLabel}: ${warning}`,
      });

      set({ lastWarning: warning });

      return {
        allowed: false,
        verdict: 'BLOCKED_PRE_EXECUTION',
        warning,
        vigilanceScore: state.vigilanceScore,
        receipt,
      };
    }

    const nextApprovals = state.verifiedApprovals + 1;
    const nextScore = Math.min(100, Math.round(state.vigilanceScore + 2));
    const summary = `${input.actionLabel} approved by ${input.actorId} after ${(input.reviewDurationMs / 1000).toFixed(1)}s verified review (Reason: ${input.reasonCode.trim()}).`;

    const receipt = ledger.appendReceipt({
      countryCode: country,
      actionType: 'HUMAN_VIGILANCE_APPROVAL',
      irreversibilityTier: 'REVERSIBLE_ADMINISTRATIVE',
      verdict: 'APPROVED_VERIFIED',
      authorityTier: 'HUMAN_STATUTORY_AUTHORITY',
      actorId: input.actorId || 'section-16-2-appointee',
      summary,
    });

    set({
      verifiedApprovals: nextApprovals,
      vigilanceScore: nextScore,
      lastWarning: null,
    });

    return {
      allowed: true,
      verdict: 'APPROVED_VERIFIED',
      vigilanceScore: nextScore,
      receipt,
    };
  },
}));


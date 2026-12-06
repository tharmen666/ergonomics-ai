/**
 * Pillar 2: Asymmetric Irreversibility Pre-Execution Gates — ErgoSafe Reborn / OHS Haven
 * Deterministic FAIL_CLOSED interlocks for physical ergonomic, posture, POPIA privacy,
 * and gated LMS certification controls.
 */

import {
  useAssuranceLedgerStore,
  type AssuranceReceipt,
  type IrreversibilityTier,
  type ReceiptVerdict,
} from './assurance-ledger';
import {
  STANDARDS_CROSSWALK,
  type CountryCode,
  type StandardsTag,
} from './standards-authority';

export type ErgoSafeGateAction =
  | 'CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK'
  | 'OVERRIDE_CRITICAL_POSTURE_STOP_ALERT'
  | 'ENFORCE_POPIA_EDGE_PRIVACY_GATE'
  | 'ISSUE_ERGONOMICS_LMS_CERTIFICATE';

export interface GearGateEvaluationInput {
  actorId?: string;
  countryCode?: CountryCode;
  // Manual handling fields
  rulaScore?: number;
  rebaScore?: number;
  loadWeightKg?: number;
  mechanicalAssistVerified?: boolean;
  // Critical posture override fields
  ergonomicInterventionCompleted?: boolean;
  restBreakVerified?: boolean;
  // POPIA privacy gate fields
  attemptsRawFramePersistence?: boolean;
  includesVisualIdentityData?: boolean;
  anonymizedSkeletalKeypointsOnly?: boolean;
  // Gated Mini-LMS certificate fields
  quizDurationSeconds?: number;
  quizScorePct?: number;
  supervisorAttested?: boolean;
  supervisorId?: string;
}

export interface GearGateVerdict {
  allowed: boolean;
  actionType: ErgoSafeGateAction;
  verdict: ReceiptVerdict;
  irreversibilityTier: IrreversibilityTier;
  zeroOverrideLock: boolean;
  reasons: string[];
  standards: StandardsTag;
  receipt: AssuranceReceipt;
}

export function evaluateGearPreExecutionGate(
  actionType: ErgoSafeGateAction,
  input: GearGateEvaluationInput = {},
): GearGateVerdict {
  const ledger = useAssuranceLedgerStore.getState();
  const countryCode = input.countryCode || ledger.activeCountry || 'ZA';
  const actorId = input.actorId || 'ergosafe-gear-engine';
  const standards = STANDARDS_CROSSWALK[actionType];

  const reasons: string[] = [];
  let irreversibilityTier: IrreversibilityTier = 'IRREVERSIBLE_PHYSICAL_HAZARD';
  let zeroOverrideLock = true;
  let openCapaTitle: string | undefined;

  switch (actionType) {
    case 'CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK': {
      const rula = input.rulaScore ?? 7;
      const reba = input.rebaScore ?? 12;
      const loadKg = input.loadWeightKg ?? 32;
      const assist = input.mechanicalAssistVerified ?? false;

      if ((rula >= 7 || reba >= 11 || loadKg > 25) && !assist) {
        reasons.push(
          `Critical biomechanical load detected (RULA=${rula}, REBA=${reba}, Load=${loadKg} kg > 25 kg) without verified mechanical assist (SA Ergonomics Regs 2019 GN R1589).`,
        );
        openCapaTitle = `Provide mechanical lift assist / engineering control for ${loadKg} kg manual handling task`;
      }
      break;
    }

    case 'OVERRIDE_CRITICAL_POSTURE_STOP_ALERT': {
      if (!input.ergonomicInterventionCompleted || !input.restBreakVerified) {
        reasons.push(
          'Zero-override FAIL_CLOSED lock: critical musculoskeletal posture alert cannot be bypassed without completed ergonomic intervention and verified recovery break.',
        );
        openCapaTitle = 'Complete ergonomic posture intervention & workstation adjustment before resuming task';
      }
      break;
    }

    case 'ENFORCE_POPIA_EDGE_PRIVACY_GATE': {
      if (
        input.attemptsRawFramePersistence ||
        input.includesVisualIdentityData ||
        input.anonymizedSkeletalKeypointsOnly !== true
      ) {
        reasons.push(
          'POPIA Section 71 / Edge Privacy FAIL_CLOSED block: raw visual frames or personal identity storage prohibited; only anonymized skeletal keypoints are permitted.',
        );
        openCapaTitle = 'Lock edge vision telemetry strictly to anonymized skeletal keypoints with zero frame storage';
      }
      break;
    }

    case 'ISSUE_ERGONOMICS_LMS_CERTIFICATE': {
      irreversibilityTier = 'REVERSIBLE_ADMINISTRATIVE';
      zeroOverrideLock = false;
      const elapsed = input.quizDurationSeconds ?? 0;
      const score = input.quizScorePct ?? 0;
      const attested = Boolean(input.supervisorAttested && input.supervisorId?.trim());

      if (elapsed < 60) {
        reasons.push(
          `Minimum 60s verification timer not met (${elapsed}s elapsed). Rushed compliance completions are held for review.`,
        );
      }
      if (score < 80) {
        reasons.push(`Quiz score ${score}% is below the required 80% competence threshold.`);
      }
      if (!attested) {
        reasons.push('Supervisor / H&S Officer attestation ID and sign-off checkbox are required.');
      }
      if (reasons.length > 0) {
        openCapaTitle = 'Complete >=60s LMS competence verification and supervisor attestation before certificate release';
      }
      break;
    }
  }

  const allowed = reasons.length === 0;
  const verdict: ReceiptVerdict = allowed ? 'APPROVED_VERIFIED' : 'BLOCKED_PRE_EXECUTION';
  const summary = allowed
    ? `${actionType} cleared all deterministic G.E.A.R. governance checks (${countryCode}).`
    : reasons.join(' ');

  const receipt = ledger.appendReceipt({
    countryCode,
    actionType,
    irreversibilityTier,
    verdict,
    authorityTier: 'DETERMINISTIC_GEAR_GATE',
    actorId,
    summary,
    openCapaTitle,
  });

  return {
    allowed,
    actionType,
    verdict,
    irreversibilityTier,
    zeroOverrideLock,
    reasons,
    standards,
    receipt,
  };
}


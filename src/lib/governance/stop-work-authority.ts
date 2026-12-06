/**
 * Pillar 3: Frontline Worker Stop-Work Authority (SWA) & Anti-Suppression Lock
 * Aligned to ISO 45001 Clause 5.4 & OHSA Section 14 across EN / SW / ZU / ST / AF.
 */

import { create } from 'zustand';
import { useAssuranceLedgerStore, type AssuranceReceipt } from './assurance-ledger';
import type { CountryCode, GovernanceLanguage } from './standards-authority';

export interface StopWorkLock {
  lockId: string;
  workerId: string;
  area: string;
  hazardDescription: string;
  countryCode: CountryCode;
  language: GovernanceLanguage;
  status: 'SWA_ACTIVE_LOCK' | 'RELEASED_DUAL_VERIFIED';
  triggeredAt: string;
  linkedReceiptId: string;
  suppressionAttempts: number;
  releasedAt?: string;
  verifiedByHsRep?: string;
  verifiedBySection162?: string;
}

export interface LocalizedSwaText {
  buttonLabel: string;
  activeHeadline: string;
  legalBasis: string;
  antiSuppressionNotice: string;
}

export const SWA_COPY: Record<GovernanceLanguage, LocalizedSwaText> = {
  en: {
    buttonLabel: 'STOP WORK NOW (SWA)',
    activeHeadline: 'SWA ACTIVE LOCK — WORK PAUSED FOR WORKER SAFETY',
    legalBasis: 'ISO 45001 Cl. 5.4 & OHSA Sec 14: No penalty or retaliation permitted.',
    antiSuppressionNotice:
      'ANTI-SUPPRESSION ENFORCED: A single supervisor cannot override Stop-Work Authority. Dual verification by H&S Rep + Section 16.2 Appointee is mandatory.',
  },
  sw: {
    buttonLabel: 'SIMAMISHA KAZI SASA (SWA)',
    activeHeadline: 'KUFUNGA KWA SWA KUMEWASHWA — KAZI IMESIMAMA KWA USALAMA',
    legalBasis: 'ISO 45001 Cl. 5.4 & Sheria ya Usalama Kazini: Hakuna adhabu kwa mfanyakazi.',
    antiSuppressionNotice:
      'UZUIAJI UMEZUIWA: Msimamizi mmoja hawezi kufuta SWA pekee. Uthibitisho wa pamoja wa Mwakilishi wa Usalama na Msimamizi Mkuu unahitajika.',
  },
  zu: {
    buttonLabel: 'MISA UMSEBENZI MANJE (SWA)',
    activeHeadline: 'UKUMISWA KOMSEBENZI KUQALILE — KUPHEPHA KWABASEBENZI KUQALA',
    legalBasis: 'ISO 45001 Cl. 5.4 & OHSA Sec 14: Akukho ukujeziswa okuvunyelwe.',
    antiSuppressionNotice:
      'UKUVIMBELA KUVINJELWE: Umphathi oyedwa ngeke asuse i-SWA yedwa. Kudingeka ukuqinisekiswa kukaMmeli we-H&S no-Section 16.2.',
  },
  st: {
    buttonLabel: 'EMISA MOSEBETSI HONA JOALE (SWA)',
    activeHeadline: 'THIBELO EA MOSEBETSI E SEBETSA — POLOKO PELE',
    legalBasis: 'ISO 45001 Cl. 5.4 & OHSA Sec 14: Ha ho kotlo e lumelloang.',
    antiSuppressionNotice:
      'THIBELO E TIISITSOE: Mookameli a le mong a ke ke a hlakola SWA. Ho hlokahala netefatso ea H&S Rep le Section 16.2.',
  },
  af: {
    buttonLabel: 'STOP WERK NOU (SWA)',
    activeHeadline: 'SWA AKTIEWE SLUIT — WERK GESTAAN VIR VEILIGHEID',
    legalBasis: 'ISO 45001 Kl. 5.4 & OHSA Art. 14: Geen viktimisering toegelaat nie.',
    antiSuppressionNotice:
      'ONDERDRUKKING GEBLOKKEER: Een toesighouer mag nie alleen SWA ophef nie. Dubbele verifikasie deur H&S-verteenwoordiger + Art. 16.2 is verpligtend.',
  },
};

interface StopWorkState {
  locks: StopWorkLock[];
  triggerStopWorkAuthority: (params: {
    workerId: string;
    area: string;
    hazardDescription: string;
    countryCode?: CountryCode;
    language?: GovernanceLanguage;
  }) => { lock: StopWorkLock; receipt: AssuranceReceipt };
  attemptSingleSupervisorOverride: (params: {
    lockId: string;
    supervisorId: string;
    reason?: string;
  }) => { allowed: false; receipt: AssuranceReceipt; message: string };
  releaseStopWorkWithDualVerification: (params: {
    lockId: string;
    hsRepId: string;
    section162Id: string;
    clearanceNotes: string;
  }) => { released: boolean; receipt?: AssuranceReceipt; error?: string };
}

export const useStopWorkStore = create<StopWorkState>((set, get) => ({
  locks: [],

  triggerStopWorkAuthority: ({ workerId, area, hazardDescription, countryCode, language }) => {
    const ledger = useAssuranceLedgerStore.getState();
    const country = countryCode || ledger.activeCountry || 'ZA';
    const lang = language || ledger.activeLanguage || 'en';
    const lockId = `SWA-${String(get().locks.length + 1).padStart(4, '0')}`;

    const receipt = ledger.appendReceipt({
      countryCode: country,
      actionType: 'WORKER_STOP_WORK_AUTHORITY',
      irreversibilityTier: 'IRREVERSIBLE_PHYSICAL_HAZARD',
      verdict: 'SWA_ACTIVE_LOCK',
      authorityTier: 'HUMAN_STATUTORY_AUTHORITY',
      actorId: workerId || 'frontline-worker',
      summary: `[${lockId}] Worker Stop-Work Authority invoked in ${area}: ${hazardDescription}`,
      openCapaTitle: `Resolve SWA hazard in ${area} & verify controls before dual sign-off`,
    });

    const lock: StopWorkLock = {
      lockId,
      workerId: workerId || 'frontline-worker',
      area,
      hazardDescription,
      countryCode: country,
      language: lang,
      status: 'SWA_ACTIVE_LOCK',
      triggeredAt: receipt.timestamp,
      linkedReceiptId: receipt.receiptId,
      suppressionAttempts: 0,
    };

    set((state) => ({ locks: [lock, ...state.locks] }));
    return { lock, receipt };
  },

  attemptSingleSupervisorOverride: ({ lockId, supervisorId, reason }) => {
    const ledger = useAssuranceLedgerStore.getState();
    const message = `ANTI_SUPPRESSION_ENFORCED: Supervisor "${supervisorId}" blocked from solo dismissal of ${lockId}. Requires dual H&S Rep + Section 16.2 Appointee verification.`;

    const receipt = ledger.appendReceipt({
      countryCode: ledger.activeCountry,
      actionType: 'WORKER_STOP_WORK_AUTHORITY',
      irreversibilityTier: 'IRREVERSIBLE_PHYSICAL_HAZARD',
      verdict: 'ANTI_SUPPRESSION_ENFORCED',
      authorityTier: 'DETERMINISTIC_GEAR_GATE',
      actorId: supervisorId || 'shift-supervisor',
      summary: `${message}${reason ? ` Attempted reason: "${reason}"` : ''}`,
      openCapaTitle: `Audit unauthorized SWA override attempt on ${lockId} (Anti-Suppression Review)`,
    });

    set((state) => ({
      locks: state.locks.map((l) =>
        l.lockId === lockId ? { ...l, suppressionAttempts: l.suppressionAttempts + 1 } : l,
      ),
    }));

    return { allowed: false, receipt, message };
  },

  releaseStopWorkWithDualVerification: ({ lockId, hsRepId, section162Id, clearanceNotes }) => {
    const rep = hsRepId.trim();
    const sec162 = section162Id.trim();
    const notes = clearanceNotes.trim();

    if (!rep || !sec162 || !notes) {
      return {
        released: false,
        error: 'Both H&S Representative ID, Section 16.2 Appointee ID, and hazard clearance notes are mandatory.',
      };
    }
    if (rep.toLowerCase() === sec162.toLowerCase()) {
      return {
        released: false,
        error: 'Dual verification requires two distinct statutory signatories (H&S Rep != Section 16.2 Appointee).',
      };
    }

    const ledger = useAssuranceLedgerStore.getState();
    const receipt = ledger.appendReceipt({
      countryCode: ledger.activeCountry,
      actionType: 'WORKER_STOP_WORK_AUTHORITY',
      irreversibilityTier: 'IRREVERSIBLE_PHYSICAL_HAZARD',
      verdict: 'SWA_RELEASED_DUAL_VERIFIED',
      authorityTier: 'HUMAN_STATUTORY_AUTHORITY',
      actorId: `${rep} + ${sec162}`,
      summary: `[${lockId}] SWA released via dual statutory verification (H&S Rep: ${rep}, Sec 16.2: ${sec162}). Clearance: ${notes}`,
    });

    set((state) => ({
      locks: state.locks.map((l) =>
        l.lockId === lockId
          ? {
              ...l,
              status: 'RELEASED_DUAL_VERIFIED',
              releasedAt: receipt.timestamp,
              verifiedByHsRep: rep,
              verifiedBySection162: sec162,
            }
          : l,
      ),
    }));

    return { released: true, receipt };
  },
}));


/**
 * Pillar 5: Closed-Loop CAPA & SHA-256 Assurance Ledger + Fail-Safe Persistence
 * Records hash-chained Proof Receipts for every ErgoSafe Reborn / OHS Haven gate
 * decision, Stop-Work lock, and CAPA verification.
 */

import { create } from 'zustand';
import {
  BRAND_NAME,
  STANDARDS_CROSSWALK,
  type AuthorityTier,
  type CountryCode,
  type GovernanceLanguage,
} from './standards-authority';

export type IrreversibilityTier = 'IRREVERSIBLE_PHYSICAL_HAZARD' | 'REVERSIBLE_ADMINISTRATIVE';

export type ReceiptVerdict =
  | 'BLOCKED_PRE_EXECUTION'
  | 'SWA_ACTIVE_LOCK'
  | 'ANTI_SUPPRESSION_ENFORCED'
  | 'BLOCKED_RUBBER_STAMP'
  | 'APPROVED_VERIFIED'
  | 'SWA_RELEASED_DUAL_VERIFIED';

export interface AssuranceReceipt {
  receiptId: string;
  timestamp: string;
  appName: typeof BRAND_NAME;
  countryCode: CountryCode;
  actionType: string;
  irreversibilityTier: IrreversibilityTier;
  verdict: ReceiptVerdict;
  authorityTier: AuthorityTier;
  iso45001Clause: string;
  iso42001Control: string;
  nistAiRmfFunction: string;
  statutoryCitation: string;
  actorId: string;
  summary: string;
  previousHash: string;
  recordHash: string;
}

export interface CapaRecord {
  capaId: string;
  linkedReceiptId: string;
  title: string;
  actionType: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  status: 'OPEN' | 'CLOSED_VERIFIED';
  iso45001Clause: string;
  ownerRole: string;
  openedAt: string;
  closedAt?: string;
  verificationNotes?: string;
}

export interface ChainVerificationResult {
  verified: boolean;
  totalRecords: number;
  tamperedCount: number;
  tamperedReceiptIds: string[];
  latestHash: string;
}

export const GENESIS_HASH = '0'.repeat(64);

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

/**
 * Pure synchronous SHA-256 implementation for deterministic hash chaining in browser
 * and server environments without async crypto race conditions.
 */
export function sha256HexSync(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

export function computeReceiptHash(
  payload: Omit<AssuranceReceipt, 'recordHash'>,
): string {
  const canonical = JSON.stringify({
    receiptId: payload.receiptId,
    timestamp: payload.timestamp,
    appName: payload.appName,
    countryCode: payload.countryCode,
    actionType: payload.actionType,
    irreversibilityTier: payload.irreversibilityTier,
    verdict: payload.verdict,
    authorityTier: payload.authorityTier,
    iso45001Clause: payload.iso45001Clause,
    iso42001Control: payload.iso42001Control,
    nistAiRmfFunction: payload.nistAiRmfFunction,
    statutoryCitation: payload.statutoryCitation,
    actorId: payload.actorId,
    summary: payload.summary,
    previousHash: payload.previousHash,
  });
  return sha256HexSync(canonical);
}

export interface AppendReceiptInput {
  countryCode: CountryCode;
  actionType: string;
  irreversibilityTier: IrreversibilityTier;
  verdict: ReceiptVerdict;
  authorityTier: AuthorityTier;
  actorId: string;
  summary: string;
  timestamp?: string;
  receiptId?: string;
  openCapaTitle?: string;
}

function buildChainedReceipt(
  input: AppendReceiptInput,
  previousHash: string,
  seqIndex: number,
): AssuranceReceipt {
  const std =
    STANDARDS_CROSSWALK[input.actionType] || STANDARDS_CROSSWALK.CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK;

  const unsigned: Omit<AssuranceReceipt, 'recordHash'> = {
    receiptId:
      input.receiptId ||
      `ERGO-RCPT-${String(seqIndex).padStart(4, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    timestamp: input.timestamp || new Date().toISOString(),
    appName: BRAND_NAME,
    countryCode: input.countryCode,
    actionType: input.actionType,
    irreversibilityTier: input.irreversibilityTier,
    verdict: input.verdict,
    authorityTier: input.authorityTier,
    iso45001Clause: std.iso45001Clause,
    iso42001Control: std.iso42001Control,
    nistAiRmfFunction: std.nistAiRmfFunction,
    statutoryCitation: std.statutoryCitation,
    actorId: input.actorId,
    summary: input.summary,
    previousHash,
  };

  return {
    ...unsigned,
    recordHash: computeReceiptHash(unsigned),
  };
}

function createInitialSeedData(): { receipts: AssuranceReceipt[]; capas: CapaRecord[] } {
  const seedSpecs: AppendReceiptInput[] = [
    {
      receiptId: 'ERGO-RCPT-0001-SEED',
      timestamp: '2026-12-02T08:15:00.000Z',
      countryCode: 'ZA',
      actionType: 'CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK',
      irreversibilityTier: 'IRREVERSIBLE_PHYSICAL_HAZARD',
      verdict: 'BLOCKED_PRE_EXECUTION',
      authorityTier: 'DETERMINISTIC_GEAR_GATE',
      actorId: 'gear-gate-ergo-01',
      summary:
        'Blocked unassisted 32 kg repetitive lift (REBA 12 / RULA 7) at Dispatch Bay 3: mechanical lift assist missing under SA Ergonomics Regs 2019 (GN R1589).',
      openCapaTitle: 'Deploy hydraulic scissor lift & two-person lift SOP for Dispatch Bay 3 (32 kg load)',
    },
    {
      receiptId: 'ERGO-RCPT-0002-SEED',
      timestamp: '2026-12-02T09:05:00.000Z',
      countryCode: 'KE',
      actionType: 'ENFORCE_POPIA_EDGE_PRIVACY_GATE',
      irreversibilityTier: 'IRREVERSIBLE_PHYSICAL_HAZARD',
      verdict: 'BLOCKED_PRE_EXECUTION',
      authorityTier: 'DETERMINISTIC_GEAR_GATE',
      actorId: 'popia-edge-sentinel',
      summary:
        'Blocked raw camera frame persistence attempt; enforced anonymized MediaPipe skeletal coordinate telemetry only under POPIA Sec 71 & ISO/IEC 42001 A.6.2.6.',
      openCapaTitle: 'Verify workstation edge pipeline locks zero-frame telemetry mode across Nairobi Operations',
    },
    {
      receiptId: 'ERGO-RCPT-0003-SEED',
      timestamp: '2026-12-02T09:42:00.000Z',
      countryCode: 'ZA',
      actionType: 'ISSUE_ERGONOMICS_LMS_CERTIFICATE',
      irreversibilityTier: 'REVERSIBLE_ADMINISTRATIVE',
      verdict: 'BLOCKED_PRE_EXECUTION',
      authorityTier: 'DETERMINISTIC_GEAR_GATE',
      actorId: 'lms-gate-verifier',
      summary:
        'Held LMS certificate issuance for learner usr-sarah: minimum 60s quiz verification window (24s elapsed) and supervisor attestation missing.',
      openCapaTitle: 'Complete >=60s Mini-LMS assessment review & Section 16.2 / Supervisor attestation',
    },
  ];

  const receipts: AssuranceReceipt[] = [];
  const capas: CapaRecord[] = [];
  let prevHash = GENESIS_HASH;

  seedSpecs.forEach((spec, idx) => {
    const receipt = buildChainedReceipt(spec, prevHash, idx + 1);
    receipts.push(receipt);
    prevHash = receipt.recordHash;

    capas.push({
      capaId: `CAPA-${String(idx + 1).padStart(4, '0')}`,
      linkedReceiptId: receipt.receiptId,
      title: spec.openCapaTitle || `${spec.actionType} Corrective Action`,
      actionType: spec.actionType,
      severity: spec.irreversibilityTier === 'IRREVERSIBLE_PHYSICAL_HAZARD' ? 'CRITICAL' : 'MEDIUM',
      status: idx === 2 ? 'CLOSED_VERIFIED' : 'OPEN',
      iso45001Clause: 'ISO 45001:2018 Clause 10.2',
      ownerRole: idx === 1 ? 'Information Officer & Edge Privacy Lead' : 'Section 16.2 Appointee / Ergonomics Officer',
      openedAt: receipt.timestamp,
      ...(idx === 2
        ? {
            closedAt: '2026-12-02T10:15:00.000Z',
            verificationNotes: 'Seed verified: supervisor attestation & 65s timed LMS review confirmed.',
          }
        : {}),
    });
  });

  return { receipts, capas };
}

const INITIAL_SEED = createInitialSeedData();

interface AssuranceLedgerState {
  storageMode: 'local_failsafe' | 'neon_postgres';
  activeCountry: CountryCode;
  activeLanguage: GovernanceLanguage;
  receipts: AssuranceReceipt[];
  capas: CapaRecord[];
  setCountry: (country: CountryCode) => void;
  setLanguage: (lang: GovernanceLanguage) => void;
  appendReceipt: (input: AppendReceiptInput) => AssuranceReceipt;
  closeCapa: (capaId: string, verificationNotes: string) => void;
  verifyChain: () => ChainVerificationResult;
  exportAssurancePackJson: () => string;
}

export const useAssuranceLedgerStore = create<AssuranceLedgerState>((set, get) => ({
  storageMode: 'local_failsafe',
  activeCountry: 'ZA',
  activeLanguage: 'en',
  receipts: INITIAL_SEED.receipts,
  capas: INITIAL_SEED.capas,

  setCountry: (activeCountry) => set({ activeCountry }),
  setLanguage: (activeLanguage) => set({ activeLanguage }),

  appendReceipt: (input) => {
    const state = get();
    const lastReceipt = state.receipts[state.receipts.length - 1];
    const previousHash = lastReceipt ? lastReceipt.recordHash : GENESIS_HASH;
    const receipt = buildChainedReceipt(input, previousHash, state.receipts.length + 1);

    const shouldOpenCapa =
      input.verdict === 'BLOCKED_PRE_EXECUTION' ||
      input.verdict === 'SWA_ACTIVE_LOCK' ||
      input.verdict === 'BLOCKED_RUBBER_STAMP' ||
      input.verdict === 'ANTI_SUPPRESSION_ENFORCED';

    const nextCapas = [...state.capas];
    if (shouldOpenCapa) {
      nextCapas.unshift({
        capaId: `CAPA-${String(state.capas.length + 1).padStart(4, '0')}`,
        linkedReceiptId: receipt.receiptId,
        title: input.openCapaTitle || `${input.actionType}: ${input.summary.slice(0, 96)}`,
        actionType: input.actionType,
        severity:
          input.irreversibilityTier === 'IRREVERSIBLE_PHYSICAL_HAZARD' ||
          input.verdict === 'SWA_ACTIVE_LOCK'
            ? 'CRITICAL'
            : 'HIGH',
        status: 'OPEN',
        iso45001Clause: 'ISO 45001:2018 Clause 10.2',
        ownerRole:
          input.verdict === 'SWA_ACTIVE_LOCK' || input.verdict === 'ANTI_SUPPRESSION_ENFORCED'
            ? 'H&S Rep + Section 16.2 Dual Verification'
            : 'Section 16.2 Appointee / Site H&S Officer',
        openedAt: receipt.timestamp,
      });
    }

    set({
      receipts: [...state.receipts, receipt],
      capas: nextCapas,
    });

    // Optional Neon Postgres sync when backend route & DATABASE_URL are configured (fail-safe: never throws)
    if (typeof window !== 'undefined' && typeof fetch === 'function') {
      fetch('/api/governance-ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(receipt),
      })
        .then(async (res) => {
          if (!res.ok) return;
          const body = await res.json().catch(() => null);
          if (body?.storageMode === 'neon_postgres') {
            set({ storageMode: 'neon_postgres' });
          }
        })
        .catch(() => {
          // Local fail-safe remains active without blocking UI
        });
    }

    return receipt;
  },

  closeCapa: (capaId, verificationNotes) => {
    set((state) => ({
      capas: state.capas.map((c) =>
        c.capaId === capaId
          ? {
              ...c,
              status: 'CLOSED_VERIFIED',
              closedAt: new Date().toISOString(),
              verificationNotes: verificationNotes.trim() || 'Verified closed under ISO 45001 Cl. 10.2',
            }
          : c,
      ),
    }));
  },

  verifyChain: () => {
    const receipts = get().receipts;
    const tamperedReceiptIds: string[] = [];
    let expectedPrev = GENESIS_HASH;

    for (const r of receipts) {
      const { recordHash, ...unsigned } = r;
      const recomputed = computeReceiptHash(unsigned);
      if (r.previousHash !== expectedPrev || recordHash !== recomputed) {
        tamperedReceiptIds.push(r.receiptId);
      }
      expectedPrev = recordHash;
    }

    return {
      verified: tamperedReceiptIds.length === 0,
      totalRecords: receipts.length,
      tamperedCount: tamperedReceiptIds.length,
      tamperedReceiptIds,
      latestHash: receipts.length > 0 ? receipts[receipts.length - 1].recordHash : GENESIS_HASH,
    };
  },

  exportAssurancePackJson: () => {
    const state = get();
    const chain = state.verifyChain();
    return JSON.stringify(
      {
        packTitle: `${BRAND_NAME} — Regulator & Insurer OHS/AI Assurance Pack`,
        appName: BRAND_NAME,
        exportedAt: new Date().toISOString(),
        activeCountry: state.activeCountry,
        activeLanguage: state.activeLanguage,
        storageMode: state.storageMode,
        standardsAlignment: [
          'ISO 45001:2018 (+ Amd 1:2024 & Draft 2027 Clause 6.1.2.1)',
          'ISO/IEC 42001:2023 (Clauses 4-10 & Annex A.6.2.6, A.8.4, A.9.3)',
          'NIST AI RMF 1.0 (GOVERN / MAP / MEASURE / MANAGE)',
          'SA OHSA 85 of 1993 (Sec 8, 14, 16.2) & Ergonomics Regulations 2019 (GN R1589)',
          'POPIA Section 71 & EU AI Act High-Risk Annex III Controls',
        ],
        chainVerification: chain,
        summaryMetrics: {
          totalReceipts: state.receipts.length,
          blockedPreExecution: state.receipts.filter((r) => r.verdict === 'BLOCKED_PRE_EXECUTION').length,
          openCapas: state.capas.filter((c) => c.status === 'OPEN').length,
          closedCapas: state.capas.filter((c) => c.status === 'CLOSED_VERIFIED').length,
        },
        receipts: state.receipts,
        capas: state.capas,
      },
      null,
      2,
    );
  },
}));


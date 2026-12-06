import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Download,
  FileCheck2,
  Activity,
  Ban,
  EyeOff,
  Clock,
  Sparkles,
  Scale,
} from 'lucide-react';
import { NellySafetyHelmetAvatar } from '../../components/governance/NellySafetyHelmetAvatar';
import { VoiceGovernanceTour } from '../../components/governance/VoiceGovernanceTour';
import {
  NELLY_HUD_TITLE,
  NELLY_TELEMETRY_BADGES,
  answerGovernanceQuestion,
} from '../../lib/governance/nelly-governance-brain';
import {
  BRAND_NAME,
  assertAiCannotExecuteSignoff,
  createAttenuatedDelegationToken,
  type CountryCode,
  type GovernanceLanguage,
} from '../../lib/governance/standards-authority';
import { useAssuranceLedgerStore } from '../../lib/governance/assurance-ledger';
import { evaluateGearPreExecutionGate } from '../../lib/governance/gear-pre-execution-gate';
import { SWA_COPY, useStopWorkStore } from '../../lib/governance/stop-work-authority';
import { ESCALATION_LADDER, useVigilanceStore } from '../../lib/governance/escalation-and-vigilance';
import { COUNTRY_PRESETS, GOVERNANCE_LANGUAGE_LABELS } from '../../lib/governance/voice-narrator';

export const GovernanceAssurancePage: React.FC = () => {
  const {
    storageMode,
    activeCountry,
    activeLanguage,
    receipts,
    capas,
    setCountry,
    setLanguage,
    closeCapa,
    verifyChain,
    exportAssurancePackJson,
  } = useAssuranceLedgerStore();

  const {
    locks,
    triggerStopWorkAuthority,
    attemptSingleSupervisorOverride,
    releaseStopWorkWithDualVerification,
  } = useStopWorkStore();

  const { vigilanceScore, rubberStampBlocks, verifiedApprovals, evaluateHumanApprovalVigilance } =
    useVigilanceStore();

  const [lastScenarioNotice, setLastScenarioNotice] = useState<string>(
    'System ready: Run Scenario A, B, or C below to test Fail-Closed OHS & AI Governance gates live.',
  );
  const [attestationChecked, setAttestationChecked] = useState(true);
  const [reasonCode, setReasonCode] = useState('Mechanical scissor lift installed & verified on Bay 3');
  const [hsRepId, setHsRepId] = useState('hs-rep-nomsa');
  const [sec162Id, setSec162Id] = useState('sec162-director-thabo');
  const [clearanceNotes, setClearanceNotes] = useState('Ergonomic lift control inspected & load split below 20 kg');
  const [authorityGuardMessage, setAuthorityGuardMessage] = useState<string | null>(null);

  const chainStatus = useMemo(() => verifyChain(), [receipts, verifyChain]);

  const irreversibleBlockedCount = receipts.filter(
    (r) => r.irreversibilityTier === 'IRREVERSIBLE_PHYSICAL_HAZARD' && r.verdict === 'BLOCKED_PRE_EXECUTION',
  ).length;
  const activeSwaCount = locks.filter((l) => l.status === 'SWA_ACTIVE_LOCK').length;
  const openCapaCount = capas.filter((c) => c.status === 'OPEN').length;
  const closedCapaCount = capas.filter((c) => c.status === 'CLOSED_VERIFIED').length;

  const currentSwaText = SWA_COPY[activeLanguage] || SWA_COPY.en;
  const activeLock = locks.find((l) => l.status === 'SWA_ACTIVE_LOCK') || null;

  // Scenario A1: High-Risk Manual Handling Block
  const runScenarioManualHandlingBlock = () => {
    const verdict = evaluateGearPreExecutionGate('CLEAR_HIGH_RISK_MANUAL_HANDLING_TASK', {
      actorId: 'ergo-floor-lead',
      countryCode: activeCountry,
      rulaScore: 7,
      rebaScore: 12,
      loadWeightKg: 32,
      mechanicalAssistVerified: false,
    });
    setLastScenarioNotice(
      `[Scenario A] ${verdict.verdict} (${verdict.receipt.receiptId}): ${verdict.reasons[0]}`,
    );
  };

  // Scenario A2: POPIA Edge Privacy Block
  const runScenarioPopiaPrivacyBlock = () => {
    const verdict = evaluateGearPreExecutionGate('ENFORCE_POPIA_EDGE_PRIVACY_GATE', {
      actorId: 'vision-edge-worker',
      countryCode: activeCountry,
      attemptsRawFramePersistence: true,
      anonymizedSkeletalKeypointsOnly: false,
    });
    setLastScenarioNotice(
      `[Scenario A — POPIA Gate] ${verdict.verdict} (${verdict.receipt.receiptId}): ${verdict.reasons[0]}`,
    );
  };

  // Scenario B1: Worker Stop-Work Authority Trigger
  const runScenarioTriggerSwa = () => {
    const res = triggerStopWorkAuthority({
      workerId: 'operator-bay-04',
      area: 'Ergonomic Assembly Line B',
      hazardDescription: 'Conveyor height mismatch forcing >25 kg overhead twist lift',
      countryCode: activeCountry,
      language: activeLanguage,
    });
    setLastScenarioNotice(
      `[Scenario B — SWA Triggered] ${res.lock.lockId} active (${res.receipt.receiptId}). ${currentSwaText.legalBasis}`,
    );
  };

  // Scenario B2: Attempt Solo Supervisor Override (Anti-Suppression Enforced)
  const runScenarioSoloOverrideBlocked = () => {
    const targetLock = activeLock || triggerStopWorkAuthority({
      workerId: 'operator-bay-04',
      area: 'Ergonomic Assembly Line B',
      hazardDescription: 'Acute lumbar strain risk during pallet break-down',
      countryCode: activeCountry,
      language: activeLanguage,
    }).lock;

    const overrideAttempt = attemptSingleSupervisorOverride({
      lockId: targetLock.lockId,
      supervisorId: 'shift-sup-mike',
      reason: 'Urgent dispatch target',
    });
    setLastScenarioNotice(`[Scenario B — Anti-Suppression] ${overrideAttempt.message}`);
  };

  // Scenario B3: Dual H&S Rep + Section 16.2 Release
  const runScenarioDualSwaRelease = () => {
    if (!activeLock) {
      setLastScenarioNotice('Trigger SWA first (Scenario B) before testing dual H&S Rep + Section 16.2 release.');
      return;
    }
    const release = releaseStopWorkWithDualVerification({
      lockId: activeLock.lockId,
      hsRepId,
      section162Id: sec162Id,
      clearanceNotes,
    });
    if (!release.released) {
      setLastScenarioNotice(`[Dual Verification Blocked] ${release.error}`);
      return;
    }
    setLastScenarioNotice(
      `[Scenario B Released] ${activeLock.lockId} cleared by dual signatories (${release.receipt?.receiptId}).`,
    );
  };

  // Scenario C1: <3s Rubber Stamp Block
  const runScenarioRubberStampBlock = () => {
    const res = evaluateHumanApprovalVigilance({
      actorId: 'shift-sup-fastclick',
      actionLabel: 'Clear Manual Handling Risk Hold',
      reviewDurationMs: 1100,
      allAttestationsChecked: attestationChecked,
      reasonCode,
      countryCode: activeCountry,
    });
    setLastScenarioNotice(`[Scenario C — <3s Block] ${res.verdict}: ${res.warning}`);
  };

  // Scenario C2: Verified Human Sign-Off (>=3s)
  const runScenarioVerifiedSignOff = () => {
    const res = evaluateHumanApprovalVigilance({
      actorId: sec162Id,
      actionLabel: 'Verified Section 16.2 Risk Control Sign-Off',
      reviewDurationMs: 6400,
      allAttestationsChecked: attestationChecked,
      reasonCode,
      countryCode: activeCountry,
    });
    setLastScenarioNotice(
      `[Scenario C — Verified] ${res.verdict} (${res.receipt.receiptId}). Live Vigilance Score: ${res.vigilanceScore}%.`,
    );
  };

  // Pillar 1 Assertion Test + Attenuated Delegation Preview
  const runPillar1SeparationCheck = () => {
    const env = answerGovernanceQuestion('How does ISO 42001 prevent hallucinations?', activeCountry, activeLanguage);
    try {
      assertAiCannotExecuteSignoff({
        authorityTier: env.authorityTier,
        canExecuteStatutorySignoff: env.canExecuteStatutorySignoff,
        attemptsStatutoryExecution: true,
      });
    } catch (err) {
      const token = createAttenuatedDelegationToken(
        ['READ_ERGONOMICS_TELEMETRY', 'SUGGEST_MICRO_BREAK', 'STATUTORY_SIGNOFF'],
        ['READ_ERGONOMICS_TELEMETRY', 'STATUTORY_SIGNOFF', 'OVERRIDE_IRREVERSIBLE_GATE'],
        'nelly-advisory-agent',
      );
      setAuthorityGuardMessage(
        `${(err as Error).message} | Delegation Token ${token.tokenId}: Denied scopes [${token.deniedScopes.join(', ')}].`,
      );
    }
  };

  const handleExportPack = () => {
    const payload = exportAssurancePackJson();
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ergosafe-reborn-ohs-haven-assurance-pack-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setLastScenarioNotice(
      `Exported ${BRAND_NAME} Regulator & Insurer Assurance Pack (${receipts.length} SHA-256 receipts, ${capas.length} CAPAs).`,
    );
  };

  return (
    <div className="space-y-6 pb-24 w-full max-w-full text-white" data-testid="governance-assurance-page">
      {/* Executive Dual-Guru HUD Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#002E4E] via-[#06182c] to-[#020b17] border border-[#006097]/70 p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <NellySafetyHelmetAvatar
              size="lg"
              isSpeaking={false}
              label="Nelly — Protective Safety Helmet Emblem"
            />
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/60 text-[#F59E0B] text-[10px] font-black uppercase tracking-wider">
                  {NELLY_HUD_TITLE}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">
                  {BRAND_NAME}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Executable OHS &amp; AI Governance Assurance Console
              </h1>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {NELLY_TELEMETRY_BADGES.map((badge) => (
                  <span
                    key={badge}
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#002E4E]/90 border border-[#006097] text-[#F3F0EC]"
                  >
                    {badge}
                  </span>
                ))}
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-900 border border-emerald-500/40 text-emerald-300">
                  LEDGER: {storageMode.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label="Country Preset"
              value={activeCountry}
              onChange={(e) => setCountry(e.target.value as CountryCode)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-[#006097] text-xs font-bold text-white cursor-pointer"
            >
              {(Object.keys(COUNTRY_PRESETS) as CountryCode[]).map((code) => (
                <option key={code} value={code}>
                  {code} — {COUNTRY_PRESETS[code].countryName}
                </option>
              ))}
            </select>

            <select
              aria-label="Governance Language"
              value={activeLanguage}
              onChange={(e) => setLanguage(e.target.value as GovernanceLanguage)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-[#006097] text-xs font-bold text-white cursor-pointer"
            >
              {(Object.keys(GOVERNANCE_LANGUAGE_LABELS) as GovernanceLanguage[]).map((lang) => (
                <option key={lang} value={lang}>
                  {lang.toUpperCase()} — {GOVERNANCE_LANGUAGE_LABELS[lang]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportPack}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg cursor-pointer"
            >
              <Download size={14} />
              Export Assurance Pack
            </button>
          </div>
        </div>
      </div>

      {/* Unified Executive Governance Tour & Live Male Neural Voice Hub (Docked In-Flow) */}
      <VoiceGovernanceTour defaultExpanded={true} />

      {/* 4 Live Posture Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-red-500/35 space-y-1">
          <div className="flex items-center justify-between text-red-400">
            <span className="text-[11px] font-black uppercase tracking-wider">Irreversible Hazards Blocked</span>
            <Ban size={18} />
          </div>
          <p className="text-3xl font-black text-white">{irreversibleBlockedCount}</p>
          <p className="text-[11px] text-slate-400">Zero-override FAIL_CLOSED locks (REBA/POPIA)</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-[#F59E0B]/45 space-y-1">
          <div className="flex items-center justify-between text-[#F59E0B]">
            <span className="text-[11px] font-black uppercase tracking-wider">Active Stop-Work Locks</span>
            <ShieldAlert size={18} />
          </div>
          <p className="text-3xl font-black text-white">{activeSwaCount}</p>
          <p className="text-[11px] text-slate-400">ISO 45001 Cl. 5.4 / OHSA Sec 14 Anti-Suppression</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-400/40 space-y-1">
          <div className="flex items-center justify-between text-cyan-300">
            <span className="text-[11px] font-black uppercase tracking-wider">Human Vigilance Score</span>
            <Activity size={18} />
          </div>
          <p className="text-3xl font-black text-white">{vigilanceScore}%</p>
          <p className="text-[11px] text-slate-400">
            {verifiedApprovals} verified • {rubberStampBlocks} &lt;3s rubber-stamp blocks
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/40 space-y-1">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[11px] font-black uppercase tracking-wider">Open vs. Closed CAPAs</span>
            <FileCheck2 size={18} />
          </div>
          <p className="text-3xl font-black text-white">
            {openCapaCount} <span className="text-sm text-slate-400 font-bold">Open</span> / {closedCapaCount}{' '}
            <span className="text-sm text-emerald-400 font-bold">Closed</span>
          </p>
          <p className="text-[11px] text-slate-400">ISO 45001 Clause 10.2 closed-loop tracking</p>
        </div>
      </div>

      {/* Tamper-Evident SHA-256 Chain Banner */}
      <div
        className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          chainStatus.verified
            ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200'
            : 'bg-red-950/50 border-red-500/60 text-red-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <Lock size={20} className={chainStatus.verified ? 'text-emerald-400 shrink-0' : 'text-red-400 shrink-0'} />
          <div>
            <p className="text-xs font-black uppercase tracking-wider">
              {chainStatus.verified
                ? `VERIFIED — ${chainStatus.tamperedCount} TAMPERED RECORDS (${chainStatus.totalRecords} SHA-256 RECEIPTS)`
                : `CHAIN ALERT — ${chainStatus.tamperedCount} TAMPERED RECORDS`}
            </p>
            <p className="text-[11px] font-mono text-slate-300 truncate max-w-[720px]">
              Head Hash: {chainStatus.latestHash}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={runPillar1SeparationCheck}
          className="px-3 py-2 rounded-xl bg-[#002E4E] hover:bg-[#006097] border border-cyan-400/40 text-xs font-bold text-white cursor-pointer shrink-0"
        >
          Test Pillar 1 AI Authority Lock
        </button>
      </div>

      {authorityGuardMessage && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-[#F59E0B]/60 text-xs text-amber-200 font-mono">
          {authorityGuardMessage}
        </div>
      )}

      {/* Live Scenario Feedback Bar */}
      <div className="p-4 rounded-2xl bg-[#002E4E]/70 border border-[#006097] text-xs text-[#F3F0EC] flex items-start gap-2.5">
        <Sparkles size={16} className="text-[#F59E0B] shrink-0 mt-0.5" />
        <span>{lastScenarioNotice}</span>
      </div>

      {/* 3 Interactive Stress-Test Scenarios */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Scenario A */}
        <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-red-400">
              Scenario A • Pillar 2 FAIL_CLOSED
            </span>
            <h2 className="text-base font-black text-white">Irreversible Ergonomic &amp; POPIA Blocks</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Simulates clearing a 32 kg repetitive lift (REBA 12) without mechanical assist OR attempting raw camera frame capture under POPIA Sec 71.
            </p>
          </div>
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={runScenarioManualHandlingBlock}
              className="w-full py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs cursor-pointer"
            >
              Stress-Test A1: Block 32 kg Manual Lift
            </button>
            <button
              type="button"
              onClick={runScenarioPopiaPrivacyBlock}
              className="w-full py-2.5 px-3 rounded-xl bg-[#002E4E] hover:bg-[#006097] border border-cyan-400/50 text-cyan-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <EyeOff size={14} />
              Stress-Test A2: Block Raw Camera Frame
            </button>
          </div>
        </div>

        {/* Scenario B */}
        <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#F59E0B]">
              Scenario B • Pillar 3 SWA &amp; Anti-Suppression
            </span>
            <h2 className="text-base font-black text-white">Worker Stop-Work Authority ({activeLanguage.toUpperCase()})</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{currentSwaText.legalBasis}</p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <input
                aria-label="H&S Representative ID"
                value={hsRepId}
                onChange={(e) => setHsRepId(e.target.value)}
                placeholder="H&S Rep ID"
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-[11px] text-white"
              />
              <input
                aria-label="Section 16.2 Appointee ID"
                value={sec162Id}
                onChange={(e) => setSec162Id(e.target.value)}
                placeholder="Sec 16.2 ID"
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-[11px] text-white"
              />
            </div>
            <input
              aria-label="Dual clearance notes"
              value={clearanceNotes}
              onChange={(e) => setClearanceNotes(e.target.value)}
              placeholder="Control clearance notes"
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-[11px] text-white"
            />
          </div>
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={runScenarioTriggerSwa}
              className="w-full py-2.5 px-3 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
            >
              {currentSwaText.buttonLabel}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={runScenarioSoloOverrideBlocked}
                className="py-2 px-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-red-200 font-bold text-[11px] cursor-pointer"
              >
                Test Solo Override
              </button>
              <button
                type="button"
                onClick={runScenarioDualSwaRelease}
                className="py-2 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-bold text-[11px] cursor-pointer"
              >
                Dual Rep+16.2 Release
              </button>
            </div>
          </div>
        </div>

        {/* Scenario C */}
        <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-300">
              Scenario C • Pillar 4 Anti-Automation-Bias
            </span>
            <h2 className="text-base font-black text-white">&lt;3s Rubber-Stamp vs. Verified Sign-Off</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Detects hurried approvals (&lt;3 seconds), mandates active attestation checkboxes + reason code, and updates Human Vigilance Score.
            </p>
            <label className="flex items-center gap-2 text-[11px] text-slate-200 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={attestationChecked}
                onChange={(e) => setAttestationChecked(e.target.checked)}
                className="accent-emerald-400"
              />
              Ergonomic controls physically inspected &amp; verified
            </label>
            <input
              aria-label="Reason Code"
              value={reasonCode}
              onChange={(e) => setReasonCode(e.target.value)}
              placeholder="Mandatory reason code"
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-[11px] text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={runScenarioRubberStampBlock}
              className="py-2.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <Clock size={13} />
              &lt;3s Rubber Stamp
            </button>
            <button
              type="button"
              onClick={runScenarioVerifiedSignOff}
              className="py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <CheckCircle2 size={13} />
              Verified Sign-Off
            </button>
          </div>
        </div>
      </div>

      {/* 4-Tier Escalation Ladder & Closed-Loop CAPA Register */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-cyan-300 flex items-center gap-2">
            <Scale size={16} /> 4-Tier Statutory Escalation Ladder
          </h3>
          <div className="space-y-2">
            {ESCALATION_LADDER.map((tier) => (
              <div
                key={tier.tier}
                className="p-3 rounded-xl bg-slate-950/80 border border-white/10 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-black text-white">
                    Tier {tier.tier}: {tier.role}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-0.5">{tier.triggerAction}</p>
                  <p className="text-[10px] font-mono text-[#F59E0B] mt-1">{tier.statutoryMandate}</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#002E4E] border border-[#006097] text-[10px] font-mono font-bold text-cyan-200 shrink-0">
                  {tier.slaMinutes === 0 ? 'IMMEDIATE' : `${tier.slaMinutes}m SLA`}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
            <AlertTriangle size={16} /> Closed-Loop CAPA Register (ISO 45001 Cl. 10.2)
          </h3>
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {capas.map((capa) => (
              <div
                key={capa.capaId}
                className="p-3 rounded-xl bg-slate-950/80 border border-white/10 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-black text-white">
                    {capa.capaId} • {capa.linkedReceiptId}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-black ${
                      capa.status === 'CLOSED_VERIFIED'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                    }`}
                  >
                    {capa.status}
                  </span>
                </div>
                <p className="text-xs text-slate-200 font-semibold">{capa.title}</p>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[10px] text-slate-400">Owner: {capa.ownerRole}</span>
                  {capa.status === 'OPEN' && (
                    <button
                      type="button"
                      onClick={() => closeCapa(capa.capaId, 'Verified physical & procedural controls active')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10px] font-black cursor-pointer"
                    >
                      Verify &amp; Close CAPA
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SHA-256 Proof Receipt Ledger */}
      <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-400" />
            SHA-256 Non-Execution Proof Receipts &amp; Statutory Crosswalk ({BRAND_NAME})
          </h3>
          <span className="text-[10px] font-mono text-slate-400">Newest receipts listed first</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase text-slate-400 font-mono">
                <th className="py-2 pr-3">Receipt / Country</th>
                <th className="py-2 pr-3">Gate Action &amp; Tier</th>
                <th className="py-2 pr-3">Verdict</th>
                <th className="py-2 pr-3">Standards Crosswalk</th>
                <th className="py-2">SHA-256 Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[...receipts].reverse().map((r) => (
                <tr key={r.receiptId} className="align-top">
                  <td className="py-2.5 pr-3 font-mono whitespace-nowrap">
                    <div className="text-white font-bold">{r.receiptId}</div>
                    <div className="text-[10px] text-cyan-300">
                      {r.appName} • {r.countryCode}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3">
                    <div className="font-bold text-white">{r.actionType}</div>
                    <div className="text-[10px] text-slate-400">{r.irreversibilityTier}</div>
                    <div className="text-[11px] text-slate-300 mt-0.5 max-w-md">{r.summary}</div>
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-black ${
                        r.verdict.includes('BLOCKED') || r.verdict.includes('LOCK') || r.verdict.includes('ANTI_SUPPRESSION')
                          ? 'bg-red-500/20 text-red-300 border border-red-400/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      }`}
                    >
                      {r.verdict}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-[10px] text-slate-300 max-w-xs">
                    <div>{r.iso45001Clause}</div>
                    <div className="text-cyan-300">{r.iso42001Control}</div>
                    <div className="text-amber-300">{r.statutoryCitation}</div>
                  </td>
                  <td className="py-2.5 font-mono text-[10px] text-emerald-300">
                    <div title={r.recordHash}>{r.recordHash.slice(0, 16)}…</div>
                    <div className="text-slate-500" title={r.previousHash}>
                      prev: {r.previousHash.slice(0, 10)}…
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GovernanceAssurancePage;


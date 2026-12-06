import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { TrainingModule } from './TrainingModule';
import { GlassCard } from '../../components/ui/GlassCard';
import { useAgentLog } from '../../store/agentLogStore';
import { useNellyStore } from '../../store/nellyStore';
import { useLpsStore } from '../../store/lpsStore';
import { useTenantStore } from '../../store/tenantStore';
import { CheckCircle, Play, ShieldAlert, Award, FileCheck, CheckSquare, Sparkles, X, Printer, Lock, Clock } from 'lucide-react';
import { NOTEBOOK_LM_LIBRARIES, OperationalLibrary } from '../../data/notebookLM_content';
import { evaluateGearPreExecutionGate, type GearGateVerdict } from '../../lib/governance/gear-pre-execution-gate';
import { BRAND_NAME } from '../../lib/governance/standards-authority';

export const TrainingPage = () => {
    const { addLog } = useAgentLog();
    const { completedModules, recommendations, completeModule } = useNellyStore();
    const { incidents } = useLpsStore();
    const { companyId, userId, companies } = useTenantStore();
    const [selectedModule, setSelectedModule] = useState<any>(null);
    const [certificateModule, setCertificateModule] = useState<OperationalLibrary | null>(null);

    // G.E.A.R. Gated Mini-LMS Verification State (ISSUE_ERGONOMICS_LMS_CERTIFICATE)
    const [lmsElapsedSeconds, setLmsElapsedSeconds] = useState(0);
    const [lmsAnswers, setLmsAnswers] = useState<Record<number, string>>({
        0: 'b',
        1: 'a',
        2: 'c',
    });
    const [supervisorId, setSupervisorId] = useState('sup-sec162-thabo');
    const [supervisorAttested, setSupervisorAttested] = useState(false);
    const [lmsGateResult, setLmsGateResult] = useState<GearGateVerdict | null>(null);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setLmsElapsedSeconds((prev) => prev + 1);
        }, 1000);
        return () => window.clearInterval(timer);
    }, []);

    const MINI_LMS_QUIZ = [
        {
            q: 'Under SA Ergonomics Regs 2019 (GN R1589), when must manual lifting >25 kg / REBA >= 11 be blocked?',
            correct: 'b',
            options: [
                { id: 'a', text: 'Only after an injury occurs' },
                { id: 'b', text: 'Fail-Closed pre-execution when mechanical assist is unverified' },
                { id: 'c', text: 'Only on weekends' },
            ],
        },
        {
            q: 'How does ErgoSafe Reborn / OHS Haven enforce POPIA Sec 71 on posture camera telemetry?',
            correct: 'a',
            options: [
                { id: 'a', text: 'Zero camera frame persistence; anonymized skeletal coordinates only in memory' },
                { id: 'b', text: 'Upload facial snapshots to cloud storage' },
                { id: 'c', text: 'Record video clips for HR scoring' },
            ],
        },
        {
            q: 'Who must verify before releasing an active Worker Stop-Work Authority (SWA) lock?',
            correct: 'c',
            options: [
                { id: 'a', text: 'AI Coach alone' },
                { id: 'b', text: 'Single shift supervisor override' },
                { id: 'c', text: 'Dual verification: H&S Representative + Section 16.2 Appointee' },
            ],
        },
    ];

    const computedQuizScore = Math.round(
        (MINI_LMS_QUIZ.filter((item, idx) => lmsAnswers[idx] === item.correct).length / MINI_LMS_QUIZ.length) * 100,
    );

    const handleVerifyLmsGate = (overrideElapsed?: number) => {
        const effectiveSeconds = overrideElapsed ?? lmsElapsedSeconds;
        const result = evaluateGearPreExecutionGate('ISSUE_ERGONOMICS_LMS_CERTIFICATE', {
            actorId: userId || 'usr-sarah',
            quizDurationSeconds: effectiveSeconds,
            quizScorePct: computedQuizScore,
            supervisorAttested,
            supervisorId,
        });
        setLmsGateResult(result);
        return result;
    };

    const handleOpenCertificate = (lib: OperationalLibrary) => {
        const result = handleVerifyLmsGate();
        if (result.allowed) {
            setCertificateModule(lib);
        }
    };

    const hasAssignedTraining = incidents.some(inc => inc.status === 'corrective_action_assigned');
    const totalModules = NOTEBOOK_LM_LIBRARIES.length;
    const progressPct = Math.round((completedModules.length / totalModules) * 100);

    const handleStart = (lib: OperationalLibrary) => {
        addLog('Nelly', `Initiating OHS training module: ${lib.title}.`);
        
        const mod = {
            id: lib.id,
            title: lib.title,
            description: lib.description,
            duration: lib.duration,
            steps: lib.sections.map(s => `[${s.format.toUpperCase()}] ${s.title}`),
            onComplete: () => completeModule(lib.id)
        };
        setSelectedModule(mod);
    };

    return (
        <div className="space-y-8 pb-32 font-sans w-full max-w-full overflow-x-hidden box-border">
            {/* Header Banner */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6 w-full max-w-full">
                <div className="min-w-0">
                    <span className="text-[10px] font-black text-ohs-orange uppercase tracking-[0.3em] block mb-1 truncate">
                        Ergonomics & Workplace Safety Curriculum
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-white flex items-center gap-3 break-words">
                        <Award size={36} className="text-ohs-orange shrink-0" />
                        Enterprise OHS Ergonomics Curriculum
                    </h1>
                    <p className="text-gray-300 text-sm mt-1 break-words">
                        Multi-module biomechanics, fleet driving ergonomics, manual material handling, and industrial safety compliance.
                    </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    <GlassCard className="py-2.5 px-5 bg-emerald-500/10 border-emerald-500/30">
                        <span className="text-emerald-400 font-black uppercase text-xs tracking-wider flex items-center gap-2">
                            <CheckCircle size={16} className="shrink-0" /> Progress: {progressPct}% ({completedModules.length}/{totalModules} Completed)
                        </span>
                    </GlassCard>
                </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="w-full max-w-full bg-slate-900 border border-white/10 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-xs font-bold text-gray-300">
                    <span className="break-words">Enterprise Certification Compliance Score</span>
                    <span className="text-ohs-orange font-mono font-black shrink-0">{progressPct}% Complete</span>
                </div>
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-white/5">
                    <div 
                        className="h-full bg-gradient-to-r from-ohs-orange via-yellow-400 to-emerald-400 transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                    />
                </div>
            </div>

            {hasAssignedTraining && (
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 sm:p-6 rounded-2xl border bg-ohs-orange/20 border-ohs-orange/50 w-full max-w-full"
                >
                    <div className="flex items-center gap-4">
                        <ShieldAlert className="text-ohs-orange animate-bounce shrink-0" size={32} />
                        <div className="min-w-0">
                            <h3 className="text-xl font-black text-ohs-orange break-words">
                                H&S OFFICER ASSIGNED CORRECTIVE TRAINING
                            </h3>
                            <p className="text-gray-300 font-medium text-xs sm:text-sm break-words">
                                A Health & Safety Officer has flagged a recent LPS incident for corrective action. Please complete a relevant module.
                            </p>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Course Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full max-w-full min-w-0">
                {NOTEBOOK_LM_LIBRARIES.map((lib, i) => {
                    const isCompleted = completedModules.includes(lib.id);
                    const isRecommended = recommendations.includes(lib.id) || (hasAssignedTraining && !isCompleted);

                    return (
                        <motion.div
                            key={lib.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className={`relative group rounded-2xl p-1 transition-all duration-300 w-full max-w-full ${isRecommended ? 'bg-gradient-to-br from-ohs-orange to-red-500 shadow-[0_0_20px_rgba(249,168,37,0.3)]' : 'bg-transparent'
                                }`}
                        >
                            <GlassCard className="h-full hover:bg-white/5 transition-colors relative overflow-hidden flex flex-col justify-between p-4 sm:p-6 w-full max-w-full">
                                {isRecommended && (
                                    <div className="absolute top-0 right-0 bg-ohs-orange text-ohs-navy text-[9px] font-black px-2.5 py-1 rounded-bl-lg uppercase tracking-widest z-10">
                                        Required Module
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isCompleted ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-white/10 text-white'
                                            }`}>
                                            {isCompleted ? <CheckCircle size={24} /> : <Play size={24} fill="currentColor" />}
                                        </div>
                                        <span className="text-xs font-mono font-bold text-ohs-orange bg-ohs-orange/10 px-3 py-1 rounded-full border border-ohs-orange/20 shrink-0">{lib.duration}</span>
                                    </div>

                                    <div>
                                        <span className="text-[10px] uppercase font-black tracking-widest text-ohs-orange block mb-1 truncate">
                                            OHS Category: {lib.category.toUpperCase()}
                                        </span>
                                        <h4 className="text-xl font-black text-white leading-tight break-words">{lib.title}</h4>
                                    </div>

                                    <p className="text-sm text-gray-300 leading-relaxed flex-1">{lib.description}</p>
                                    
                                    <div className="pt-2 grid grid-cols-3 gap-2">
                                        {lib.sections.map((sec, idx) => (
                                            <div key={idx} className="text-center bg-white/5 rounded-lg p-2 border border-white/5">
                                                <span className="text-[9px] font-black uppercase text-gray-400 block truncate">{sec.title}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-3">
                                    <button
                                        onClick={() => handleStart(lib)}
                                        className="flex-1 py-3 bg-ohs-orange hover:bg-yellow-400 text-ohs-navy rounded-xl font-black text-xs transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <Play size={16} fill="currentColor" /> {isCompleted ? 'REVIEW MODULE' : 'START COURSE'}
                                    </button>

                                    {isCompleted && (
                                        <button
                                            onClick={() => handleOpenCertificate(lib)}
                                            className="px-4 py-3 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 rounded-xl font-black text-xs transition-all flex items-center gap-2 cursor-pointer"
                                            title="Run G.E.A.R. Gate & Issue Verified OHS Certificate"
                                        >
                                            <Award size={16} /> CERTIFICATE
                                        </button>
                                    )}
                                </div>
                            </GlassCard>
                        </motion.div>
                    );
                })}
            </div>

            {/* G.E.A.R. Gated Mini-LMS Competence & Certification Panel */}
            <div className="rounded-3xl bg-[#041427]/95 border border-[#006097]/80 p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#F59E0B] flex items-center gap-1.5">
                            <Lock size={12} /> Pillar 2 • Gated Mini-LMS Gate (`ISSUE_ERGONOMICS_LMS_CERTIFICATE`)
                        </span>
                        <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                            {BRAND_NAME} — Verified Ergonomics Competence &amp; Attestation Gate
                        </h2>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-3 py-1 rounded-xl text-xs font-mono font-black border ${
                            lmsElapsedSeconds >= 60
                                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                                : 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                        }`}>
                            <Clock size={12} className="inline mr-1" />
                            Timer: {lmsElapsedSeconds}s / 60s min
                        </span>
                        {lmsElapsedSeconds < 60 && (
                            <button
                                type="button"
                                onClick={() => setLmsElapsedSeconds(65)}
                                className="px-2.5 py-1 rounded-lg bg-[#006097] hover:bg-cyan-700 text-white text-[11px] font-bold cursor-pointer"
                            >
                                Fast-Forward 65s Demo
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {MINI_LMS_QUIZ.map((item, idx) => (
                        <div key={idx} className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2">
                            <p className="text-xs font-bold text-white leading-snug">
                                Q{idx + 1}. {item.q}
                            </p>
                            <div className="space-y-1.5">
                                {item.options.map((opt) => (
                                    <label key={opt.id} className="flex items-start gap-2 text-[11px] text-slate-300 cursor-pointer">
                                        <input
                                            type="radio"
                                            name={`lms-q-${idx}`}
                                            checked={lmsAnswers[idx] === opt.id}
                                            onChange={() => setLmsAnswers((prev) => ({ ...prev, [idx]: opt.id }))}
                                            className="mt-0.5 accent-[#F59E0B]"
                                        />
                                        <span>{opt.text}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
                    <div className="flex flex-wrap items-center gap-3">
                        <input
                            aria-label="Supervisor Attestation ID"
                            value={supervisorId}
                            onChange={(e) => setSupervisorId(e.target.value)}
                            placeholder="Supervisor / H&S Officer ID"
                            className="px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
                        />
                        <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={supervisorAttested}
                                onChange={(e) => setSupervisorAttested(e.target.checked)}
                                className="accent-emerald-400"
                            />
                            Supervisor practical competence attestation signed (Score: {computedQuizScore}%)
                        </label>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => handleVerifyLmsGate(lmsElapsedSeconds)}
                            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                        >
                            Evaluate &amp; Mint Certificate Receipt
                        </button>
                    </div>
                </div>

                {lmsGateResult && (
                    <div className={`p-3.5 rounded-2xl border text-xs ${
                        lmsGateResult.allowed
                            ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
                            : 'bg-red-950/60 border-red-400/50 text-red-200'
                    }`}>
                        <p className="font-black uppercase">
                            {lmsGateResult.verdict} • {lmsGateResult.receipt.receiptId}
                        </p>
                        <p className="mt-1">{lmsGateResult.receipt.summary}</p>
                        <p className="mt-1 font-mono text-[10px] opacity-85">
                            SHA-256: {lmsGateResult.receipt.recordHash}
                        </p>
                    </div>
                )}
            </div>

            {/* Selected Course Modal */}
            <AnimatePresence>
                {selectedModule && (
                    <TrainingModule
                        {...selectedModule}
                        onClose={() => setSelectedModule(null)}
                    />
                )}
            </AnimatePresence>

            {/* OHS Certificate Generator Modal */}
            <AnimatePresence>
                {certificateModule && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-4 overflow-y-auto"
                    >
                        <div className="max-w-2xl w-full bg-slate-900 border-2 border-emerald-400/50 rounded-3xl p-6 sm:p-10 shadow-[0_0_100px_rgba(16,185,129,0.3)] space-y-6 relative text-white">
                            <button
                                onClick={() => setCertificateModule(null)}
                                className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white"
                            >
                                <X size={20} />
                            </button>

                            <div className="border-4 border-double border-emerald-400/40 p-6 rounded-2xl bg-black/40 text-center space-y-4">
                                <div className="flex justify-center">
                                    <div className="p-4 bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/40">
                                        <Award size={48} />
                                    </div>
                                </div>

                                {/* TODO(legal-verify): renamed from CERTIFICATE OF COMPETENCY to Certificate of Ergonomic Training Attendance / Completion, removed unverified statutory/ISO certifications and hardcoded Sovereign Health Ltd */}
                                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.4em] block">
                                    {BRAND_NAME} — ERGONOMICS TRAINING &amp; WELLNESS
                                </span>
                                
                                <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
                                    Certificate of Ergonomic Training Attendance / Completion
                                </h2>

                                <p className="text-xs text-gray-300 font-medium max-w-md mx-auto">
                                    This certifies that <span className="font-bold text-white underline">{userId || 'Participant'}</span> has completed the ergonomic awareness learning module:
                                </p>

                                <div className="py-3 bg-white/5 border border-white/10 rounded-xl max-w-lg mx-auto">
                                    <h3 className="text-lg font-black text-ohs-orange">{certificateModule.title}</h3>
                                    <p className="text-[10px] font-mono text-gray-400 mt-1">Ergonomic Awareness & Movement Training</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-left text-xs bg-slate-950 p-4 rounded-xl border border-white/5 max-w-lg mx-auto">
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase block">Company / Tenant:</span>
                                        <span className="font-bold text-white">{companies.find(c => c.id === companyId)?.name || companyId || 'Enterprise Tenant'}</span>
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase block">Issue Date:</span>
                                        <span className="font-mono font-bold text-emerald-400">{new Date().toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => window.print()}
                                    className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <Printer size={16} /> PRINT OFFICIAL CERTIFICATE
                                </button>
                                <button
                                    onClick={() => setCertificateModule(null)}
                                    className="py-3 px-6 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs"
                                >
                                    CLOSE
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};


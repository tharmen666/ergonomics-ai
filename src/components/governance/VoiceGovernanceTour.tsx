import React, { useState } from 'react';
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  ChevronRight,
  MessageSquare,
  Send,
  ShieldCheck,
  Minimize2,
} from 'lucide-react';
import { NellySafetyHelmetAvatar } from './NellySafetyHelmetAvatar';
import {
  NELLY_HUD_TITLE,
  TOUR_CHAPTERS,
  QUICK_GOVERNANCE_QUESTIONS,
  answerGovernanceQuestion,
} from '../../lib/governance/nelly-governance-brain';
import {
  COUNTRY_PRESETS,
  GOVERNANCE_LANGUAGE_LABELS,
  governanceVoiceNarrator,
} from '../../lib/governance/voice-narrator';
import { BRAND_NAME, type CountryCode, type GovernanceLanguage } from '../../lib/governance/standards-authority';
import { useAssuranceLedgerStore } from '../../lib/governance/assurance-ledger';
import { resolveErgoMaleNeuralVoice } from '../../utils/neuralVoiceRegistry';

interface VoiceGovernanceTourProps {
  onOpenGovernance?: () => void;
}

export const VoiceGovernanceTour: React.FC<VoiceGovernanceTourProps> = ({ onOpenGovernance }) => {
  const { activeCountry, activeLanguage, setCountry, setLanguage } = useAssuranceLedgerStore();
  const [isOpen, setIsOpen] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeVoiceLabel, setActiveVoiceLabel] = useState<string>(
    () => resolveErgoMaleNeuralVoice(activeCountry, activeLanguage).displayName
  );
  const [captionText, setCaptionText] = useState<string>(TOUR_CHAPTERS[0].narrationScript);
  const [qaInput, setQaInput] = useState('');
  const [qaCitations, setQaCitations] = useState<string[]>([]);

  const chapter = TOUR_CHAPTERS[chapterIdx] || TOUR_CHAPTERS[0];

  const speakText = async (text: string, country: CountryCode = activeCountry, lang: GovernanceLanguage = activeLanguage) => {
    setCaptionText(text);
    setIsPaused(false);
    setIsSpeaking(true);
    const label = await governanceVoiceNarrator.speak({
      text,
      countryCode: country,
      language: lang,
      onStart: (resolvedLabel) => setActiveVoiceLabel(resolvedLabel),
      onEnd: () => {
        setIsSpeaking(false);
        setIsPaused(false);
      },
    });
    setActiveVoiceLabel(label);
  };

  const handlePlayChapter = (idx: number) => {
    const ch = TOUR_CHAPTERS[idx] || TOUR_CHAPTERS[0];
    setChapterIdx(idx);
    void speakText(ch.narrationScript);
  };

  const handlePauseToggle = () => {
    if (!isSpeaking) return;
    if (isPaused) {
      governanceVoiceNarrator.resume();
      setIsPaused(false);
    } else {
      governanceVoiceNarrator.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    governanceVoiceNarrator.stop();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  const handleMuteToggle = () => {
    const nextMuted = governanceVoiceNarrator.setMuted(!isMuted);
    setIsMuted(nextMuted);
    if (nextMuted) {
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  const handleCountrySwitch = (code: CountryCode) => {
    setCountry(code);
    const preset = COUNTRY_PRESETS[code];
    const nextLang = preset.supportedLanguages.includes(activeLanguage)
      ? activeLanguage
      : preset.supportedLanguages[0];
    setLanguage(nextLang);
    setActiveVoiceLabel(resolveErgoMaleNeuralVoice(code, nextLang).displayName);
  };

  const handleAskNelly = (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    const result = answerGovernanceQuestion(trimmed, activeCountry, activeLanguage);
    setQaCitations(result.advisory.citations);
    setQaInput('');
    void speakText(`${result.advisory.headline}. ${result.advisory.spokenSummary}`);
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-4 left-4 z-[7900] pointer-events-auto">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          data-testid="voice-governance-tour-launcher"
          className="flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-[#002E4E]/95 hover:bg-[#006097] border-2 border-[#F59E0B]/70 shadow-[0_10px_35px_rgba(0,46,78,0.8)] text-white transition-all cursor-pointer"
        >
          <NellySafetyHelmetAvatar size="sm" isSpeaking={isSpeaking} />
          <div className="text-left leading-tight">
            <span className="block text-[10px] font-black text-[#F59E0B] uppercase tracking-wider">
              Executive Governance Tour
            </span>
            <span className="block text-[11px] font-bold text-[#F3F0EC]">
              Safety Helmet Narrator ({activeCountry})
            </span>
          </div>
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="voice-governance-tour-dock"
      className="fixed bottom-4 left-4 z-[7950] w-[calc(100vw-2rem)] max-w-[430px] max-h-[82dvh] flex flex-col bg-[#041224]/98 backdrop-blur-2xl border-2 border-[#006097] rounded-2xl shadow-2xl text-white overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 bg-[#002E4E] border-b border-[#006097]/80 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <NellySafetyHelmetAvatar size="sm" isSpeaking={isSpeaking && !isPaused} />
          <div className="min-w-0">
            <p className="text-[10px] font-black text-[#F59E0B] uppercase tracking-wider truncate">
              {NELLY_HUD_TITLE}
            </p>
            <p className="text-[11px] font-bold text-[#F3F0EC] truncate">
              {BRAND_NAME} • {activeVoiceLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {onOpenGovernance && (
            <button
              type="button"
              onClick={onOpenGovernance}
              className="px-2 py-1 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-slate-950 text-[10px] font-black cursor-pointer"
            >
              Console
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Minimize Governance Tour"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <Minimize2 size={14} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-3.5 space-y-3 overflow-y-auto flex-1 min-h-0">
        {/* Country Accent Switcher + Language */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-cyan-300">
            <span>Country Accent Switcher (Zero UK Default)</span>
            <span className="font-mono text-[#F59E0B]">{COUNTRY_PRESETS[activeCountry].accentBadge}</span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {(Object.keys(COUNTRY_PRESETS) as CountryCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleCountrySwitch(code)}
                className={`py-1.5 rounded-lg text-[11px] font-black border cursor-pointer transition-all ${
                  activeCountry === code
                    ? 'bg-[#F59E0B] text-slate-950 border-[#F59E0B]'
                    : 'bg-slate-900 text-slate-200 border-white/15 hover:bg-white/10'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1 pt-0.5">
            {(Object.keys(GOVERNANCE_LANGUAGE_LABELS) as GovernanceLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setLanguage(lang);
                  setActiveVoiceLabel(resolveErgoMaleNeuralVoice(activeCountry, lang).displayName);
                }}
                className={`px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                  activeLanguage === lang
                    ? 'bg-[#006097] text-white border-cyan-400'
                    : 'bg-slate-900/80 text-slate-300 border-white/10'
                }`}
              >
                {lang.toUpperCase()} • {GOVERNANCE_LANGUAGE_LABELS[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handlePlayChapter(chapterIdx)}
            className="flex-1 py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play size={13} fill="currentColor" />
            Play Ch.{chapter.number}
          </button>
          <button
            type="button"
            onClick={handlePauseToggle}
            disabled={!isSpeaking}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white cursor-pointer"
            title={isPaused ? 'Resume' : 'Pause'}
          >
            <Pause size={14} />
          </button>
          <button
            type="button"
            onClick={handleStop}
            className="p-2 rounded-xl bg-white/10 hover:bg-red-500/30 text-white cursor-pointer"
            title="Stop Voiceover"
          >
            <Square size={14} />
          </button>
          <button
            type="button"
            onClick={handleMuteToggle}
            className={`p-2 rounded-xl border cursor-pointer ${
              isMuted
                ? 'bg-red-500/20 border-red-400/50 text-red-300'
                : 'bg-white/10 border-white/15 text-amber-300'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        </div>

        {/* 5-Chapter Walkthrough Selector */}
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase text-slate-400">
            5-Chapter Executive Walkthrough
          </span>
          <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
            {TOUR_CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => handlePlayChapter(idx)}
                className={`w-full text-left px-2.5 py-2 rounded-xl border text-[11px] flex items-center justify-between gap-2 cursor-pointer ${
                  idx === chapterIdx
                    ? 'bg-[#006097]/45 border-cyan-400/60 text-white font-bold'
                    : 'bg-slate-900/70 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <span className="truncate">
                  {ch.number}. {ch.title}
                </span>
                <ChevronRight size={13} className="shrink-0 text-[#F59E0B]" />
              </button>
            ))}
          </div>
        </div>

        {/* Synchronized Captions */}
        <div className="p-3 rounded-xl bg-slate-950 border border-[#006097]/70 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#F59E0B]">
            <span>SYNCHRONIZED CAPTION</span>
            <span>{chapter.pillarBadge}</span>
          </div>
          <p className="text-[11px] text-[#F3F0EC] leading-relaxed">{captionText}</p>
          {qaCitations.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {qaCitations.map((c) => (
                <span
                  key={c}
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                >
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Live "Ask Nelly" Technical Governance Q&A */}
        <div className="space-y-2 pt-1 border-t border-white/10">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-cyan-300">
            <MessageSquare size={12} />
            <span>Ask Nelly — Live Governance Q&amp;A (Spoken in {activeCountry})</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {QUICK_GOVERNANCE_QUESTIONS.slice(0, 4).map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => handleAskNelly(q.query)}
                className="text-left text-[10px] px-2 py-1 rounded-lg bg-white/5 hover:bg-[#006097]/50 border border-white/10 text-slate-200 cursor-pointer"
              >
                {q.label}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskNelly(qaInput);
            }}
            className="flex gap-1.5"
          >
            <input
              type="text"
              value={qaInput}
              onChange={(e) => setQaInput(e.target.value)}
              placeholder="Ask about ISO 45001:2027, POPIA, SWA..."
              className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
            />
            <button
              type="submit"
              aria-label="Ask Governance Question"
              className="px-3 py-1.5 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1 cursor-pointer"
            >
              <Send size={13} />
            </button>
          </form>
          <p className="text-[9px] text-slate-400 flex items-center gap-1">
            <ShieldCheck size={11} className="text-emerald-400 shrink-0" />
            AI_ADVISORY_ONLY (`canExecuteStatutorySignoff: false`) — G.E.A.R. gates stay deterministic.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VoiceGovernanceTour;


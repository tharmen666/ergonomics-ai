/**
 * Country-Authentic Accent & Language Voice Engine
 * Binds SpeechSynthesis dynamically to ZA / KE / TZ / UG / GH presets and
 * EN / SW / ZU / ST / AF languages — never defaulting to UK en-GB when African
 * or neutral English voices exist.
 */

import type { CountryCode, GovernanceLanguage } from './standards-authority';
import {
  EXCLUDED_FEMALE_VOICE_REGEX,
  fetchNeuralTtsAudioUrl,
  resolveErgoMaleNeuralVoice,
} from '../../utils/neuralVoiceRegistry';

export interface CountryVoicePreset {
  countryCode: CountryCode;
  countryName: string;
  flagLabel: string;
  preferredEnglishLocales: string[];
  supportedLanguages: GovernanceLanguage[];
  localeMap: Record<GovernanceLanguage, string>;
  accentBadge: string;
}

export const COUNTRY_PRESETS: Record<CountryCode, CountryVoicePreset> = {
  ZA: {
    countryCode: 'ZA',
    countryName: 'South Africa',
    flagLabel: 'ZA',
    preferredEnglishLocales: ['en-ZA'],
    supportedLanguages: ['en', 'zu', 'st', 'af'],
    localeMap: {
      en: 'en-ZA',
      zu: 'zu-ZA',
      st: 'st-ZA',
      af: 'af-ZA',
      sw: 'en-ZA',
    },
    accentBadge: 'en-ZA • zu-ZA • st-ZA • af-ZA',
  },
  KE: {
    countryCode: 'KE',
    countryName: 'Kenya',
    flagLabel: 'KE',
    preferredEnglishLocales: ['en-KE', 'en-TZ', 'en-ZA'],
    supportedLanguages: ['en', 'sw'],
    localeMap: {
      en: 'en-KE',
      sw: 'sw-KE',
      zu: 'en-KE',
      st: 'en-KE',
      af: 'en-KE',
    },
    accentBadge: 'en-KE • sw-KE',
  },
  TZ: {
    countryCode: 'TZ',
    countryName: 'Tanzania',
    flagLabel: 'TZ',
    preferredEnglishLocales: ['en-TZ', 'en-KE', 'en-ZA'],
    supportedLanguages: ['en', 'sw'],
    localeMap: {
      en: 'en-TZ',
      sw: 'sw-TZ',
      zu: 'en-TZ',
      st: 'en-TZ',
      af: 'en-TZ',
    },
    accentBadge: 'en-TZ • sw-TZ',
  },
  UG: {
    countryCode: 'UG',
    countryName: 'Uganda',
    flagLabel: 'UG',
    preferredEnglishLocales: ['en-UG', 'en-KE', 'en-ZA'],
    supportedLanguages: ['en', 'sw'],
    localeMap: {
      en: 'en-UG',
      sw: 'sw-UG',
      zu: 'en-UG',
      st: 'en-UG',
      af: 'en-UG',
    },
    accentBadge: 'en-UG • sw-UG',
  },
  GH: {
    countryCode: 'GH',
    countryName: 'Ghana',
    flagLabel: 'GH',
    preferredEnglishLocales: ['en-GH', 'en-NG', 'en-ZA'],
    supportedLanguages: ['en'],
    localeMap: {
      en: 'en-GH',
      sw: 'en-GH',
      zu: 'en-GH',
      st: 'en-GH',
      af: 'en-GH',
    },
    accentBadge: 'en-GH (West African English)',
  },
};

export const GOVERNANCE_LANGUAGE_LABELS: Record<GovernanceLanguage, string> = {
  en: 'English',
  sw: 'Kiswahili',
  zu: 'isiZulu',
  st: 'Sesotho',
  af: 'Afrikaans',
};

function isUkDefaultVoice(v: SpeechSynthesisVoice): boolean {
  const lang = (v.lang || '').toLowerCase();
  const name = (v.name || '').toLowerCase();
  return lang === 'en-gb' || name.includes('google uk english');
}

function isAfricanVoice(v: SpeechSynthesisVoice): boolean {
  const lang = (v.lang || '').toLowerCase();
  const name = (v.name || '').toLowerCase();
  return (
    /-(za|ke|tz|ug|gh|ng)$/.test(lang) ||
    lang.startsWith('sw') ||
    lang.startsWith('zu') ||
    lang.startsWith('st') ||
    lang.startsWith('af') ||
    /luke|themba|willem|chilemba|elimu|rafiki|daudi|abeo|south africa|kenya|tanzania|uganda|ghana|swahili|zulu|afrikaans/.test(name)
  );
}

function scoreMaleVoice(v: SpeechSynthesisVoice): number {
  const name = (v.name || '').toLowerCase();
  const lang = (v.lang || '').toLowerCase();
  let score = 0;
  if (/\b(luke|themba|willem|chilemba|elimu|rafiki|daudi|abeo)\b/.test(name)) score += 220;
  if (/\bmale\b/.test(name)) score += 140;
  if (/\b(ryan|thomas|andrew|brian|guy|christopher|eric|george|daniel|david|mark)\b/.test(name)) score += 110;
  if (/natural|online|neural/.test(name)) score += 80;
  if (isAfricanVoice(v)) score += 60;
  if (/en-za/.test(lang)) score += 40;
  if (isUkDefaultVoice(v) && !/\b(ryan|thomas|george|daniel|male)\b/.test(name)) score -= 80;
  return score;
}

function pickBestMale(pool: SpeechSynthesisVoice[]): SpeechSynthesisVoice {
  return [...pool].sort((a, b) => scoreMaleVoice(b) - scoreMaleVoice(a))[0];
}

/**
 * Selects a male-only, country-authentic SpeechSynthesis voice.
 * Priority: exact regional male match -> African male voice family ->
 * warm neutral non-female English male voice -> any non-female voice.
 */
export function selectCountryAuthenticVoice(
  voices: SpeechSynthesisVoice[],
  countryCode: CountryCode,
  language: GovernanceLanguage,
): { voice: SpeechSynthesisVoice | null; targetLocale: string; label: string } {
  const preset = COUNTRY_PRESETS[countryCode] || COUNTRY_PRESETS.ZA;
  const targetLocale = preset.localeMap[language] || preset.localeMap.en;
  const targetLangPrefix = targetLocale.split('-')[0].toLowerCase();
  const neural = resolveErgoMaleNeuralVoice(countryCode, language);

  const nonFemaleVoices = (voices || []).filter(
    (v) => !EXCLUDED_FEMALE_VOICE_REGEX.test(v.name || ''),
  );

  if (nonFemaleVoices.length === 0) {
    return {
      voice: null,
      targetLocale,
      label: neural.displayName,
    };
  }

  // 1. Exact regional locale male match (e.g. en-ZA, sw-KE, zu-ZA, en-GH)
  const exactPool = nonFemaleVoices.filter(
    (v) => (v.lang || '').toLowerCase() === targetLocale.toLowerCase(),
  );
  if (exactPool.length > 0) {
    const exact = pickBestMale(exactPool);
    return { voice: exact, targetLocale, label: `${exact.name} (${exact.lang})` };
  }

  // 2. Language prefix within African locales (e.g. en-KE -> en-ZA, sw-TZ -> sw-KE)
  const africanSameLangPool = nonFemaleVoices.filter(
    (v) =>
      isAfricanVoice(v) &&
      (v.lang || '').toLowerCase().startsWith(`${targetLangPrefix}-`) &&
      !isUkDefaultVoice(v),
  );
  if (africanSameLangPool.length > 0) {
    const africanSameLang = pickBestMale(africanSameLangPool);
    return {
      voice: africanSameLang,
      targetLocale,
      label: `${africanSameLang.name} (${africanSameLang.lang} -> ${targetLocale})`,
    };
  }

  // 3. Any African English / Bantu male voice
  const anyAfricanPool = nonFemaleVoices.filter(
    (v) => isAfricanVoice(v) && !isUkDefaultVoice(v),
  );
  if (anyAfricanPool.length > 0) {
    const anyAfrican = pickBestMale(anyAfricanPool);
    return {
      voice: anyAfrican,
      targetLocale,
      label: `${anyAfrican.name} (${anyAfrican.lang} -> ${targetLocale})`,
    };
  }

  // 4. Non-female English male voice (Andrew, Brian, Ryan, Thomas, Guy, etc.)
  const maleSameLangPool = nonFemaleVoices.filter(
    (v) => (v.lang || '').toLowerCase().startsWith(`${targetLangPrefix}`),
  );
  if (maleSameLangPool.length > 0) {
    const chosen = pickBestMale(maleSameLangPool);
    return {
      voice: chosen,
      targetLocale,
      label: `${chosen.name} (${chosen.lang} -> ${targetLocale})`,
    };
  }

  const chosen = pickBestMale(nonFemaleVoices);
  return {
    voice: chosen,
    targetLocale,
    label: `${chosen.name} (${targetLocale})`,
  };
}

class GovernanceVoiceNarratorEngine {
  private muted = false;
  private activeAudio: HTMLAudioElement | null = null;
  private activeAbort: AbortController | null = null;
  private keepAliveTimer: number | null = null;
  private sessionSeq = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): boolean {
    this.muted = mute;
    if (mute) this.stop();
    return this.muted;
  }

  public stop(): void {
    this.sessionSeq += 1;
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }
    if (this.keepAliveTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
    if (this.activeAudio) {
      this.activeAudio.onended = null;
      this.activeAudio.onerror = null;
      this.activeAudio.pause();
      this.activeAudio.currentTime = 0;
      this.activeAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public pause(): void {
    if (this.activeAudio && !this.activeAudio.paused) {
      this.activeAudio.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
    }
  }

  public resume(): void {
    if (this.activeAudio && this.activeAudio.paused) {
      void this.activeAudio.play().catch(() => {});
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
  }

  public async speak(params: {
    text: string;
    countryCode: CountryCode;
    language: GovernanceLanguage;
    onStart?: (voiceLabel: string) => void;
    onEnd?: () => void;
  }): Promise<string> {
    this.stop();
    const mySession = this.sessionSeq;
    const neural = resolveErgoMaleNeuralVoice(params.countryCode, params.language);

    if (this.muted || !params.text.trim()) {
      params.onEnd?.();
      return 'Muted';
    }

    // Primary engine: Live Edge Neural TTS (/api/tts) with male-only country/language voices
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      const controller = new AbortController();
      this.activeAbort = controller;
      try {
        const tts = await fetchNeuralTtsAudioUrl({
          text: params.text,
          countryCode: params.countryCode,
          language: params.language,
          rate: 0.94,
          voiceId: neural.voiceId,
          signal: controller.signal,
        });
        if (this.activeAbort === controller) {
          this.activeAbort = null;
        }
        if (mySession !== this.sessionSeq) {
          return neural.displayName;
        }

        const audio = new Audio(tts.url);
        this.activeAudio = audio;
        const label = `${neural.voiceId} (${neural.accentBadge})`;
        const started = await new Promise<boolean>((resolve) => {
          let settled = false;
          let hasStarted = false;
          const finish = (ok: boolean) => {
            if (settled) return;
            settled = true;
            resolve(ok);
          };
          audio.onended = () => {
            if (this.activeAudio === audio) {
              this.activeAudio = null;
            }
            if (mySession === this.sessionSeq) {
              params.onEnd?.();
            }
          };
          audio.onerror = () => {
            if (this.activeAudio === audio) {
              this.activeAudio = null;
            }
            if (!hasStarted) {
              finish(false);
            } else if (mySession === this.sessionSeq) {
              params.onEnd?.();
            }
          };
          audio
            .play()
            .then(() => {
              if (mySession !== this.sessionSeq) {
                audio.pause();
                if (this.activeAudio === audio) {
                  this.activeAudio = null;
                }
                finish(false);
                return;
              }
              hasStarted = true;
              params.onStart?.(label);
              finish(true);
            })
            .catch(() => {
              if (this.activeAudio === audio) {
                this.activeAudio = null;
              }
              finish(false);
            });
        });

        if (started || mySession !== this.sessionSeq) {
          return label;
        }
      } catch {
        if (this.activeAbort === controller) {
          this.activeAbort = null;
        }
        if (mySession !== this.sessionSeq) {
          return neural.displayName;
        }
        // Fall through cleanly to hardened male-only Web Speech synthesis
      }
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      params.onEnd?.();
      return `${params.countryCode} / ${params.language} Caption Mode`;
    }

    const voices = window.speechSynthesis.getVoices();
    const resolved = selectCountryAuthenticVoice(voices, params.countryCode, params.language);
    const utterance = new SpeechSynthesisUtterance(params.text);
    utterance.lang = resolved.voice?.lang || resolved.targetLocale;
    if (resolved.voice) {
      utterance.voice = resolved.voice;
    }
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      params.onStart?.(resolved.label);
    };
    utterance.onend = () => {
      if (this.keepAliveTimer !== null) {
        window.clearInterval(this.keepAliveTimer);
        this.keepAliveTimer = null;
      }
      params.onEnd?.();
    };
    utterance.onerror = () => {
      if (this.keepAliveTimer !== null) {
        window.clearInterval(this.keepAliveTimer);
        this.keepAliveTimer = null;
      }
      params.onEnd?.();
    };

    params.onStart?.(resolved.label);
    window.speechSynthesis.speak(utterance);

    // Chrome pause/resume keep-alive prevents long governance speeches cutting off at ~15s
    this.keepAliveTimer = window.setInterval(() => {
      if (!window.speechSynthesis.speaking) {
        if (this.keepAliveTimer !== null) {
          window.clearInterval(this.keepAliveTimer);
          this.keepAliveTimer = null;
        }
        return;
      }
      if (!window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 10000);

    return resolved.label;
  }
}

export const governanceVoiceNarrator = new GovernanceVoiceNarratorEngine();


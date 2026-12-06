export const DEFAULT_NEURAL_VOICE_ID = 'en-ZA-LukeNeural' as const;

export const NATIVE_MALE_NEURAL_LANGS = new Set<string>([
  'zu',
  'af',
  'sw',
  'fr',
  'de',
  'zh',
]);

export const EXCLUDED_FEMALE_VOICE_REGEX =
  /\b(leah|leah online|zira|jenny|aria|susan|hazel|libby|sonia|maisie|samantha|karen|victoria|ayanda|asilia|wanjiku|ezinne|imani|rehema|zuri|thando|adri|tanja|yvette|xiaoxiao|xiaoyi|natasha|ava|emma|michelle|kate|serena|martha|moira|tessa|claire|elena|laura|helena|sabina|hedda|hortense|julie|pauline|female|woman|girl)\b/i;

export interface ErgoMaleNeuralVoice {
  voiceId: string;
  locale: string;
  displayName: string;
  accentBadge: string;
  speaksNativeLang: boolean;
}

export function resolveErgoMaleNeuralVoice(
  countryCode?: string,
  language?: string
): ErgoMaleNeuralVoice {
  const cc = (countryCode || 'ZA').trim().toUpperCase();
  const langRaw = (language || 'en').trim().toLowerCase();
  const lang = langRaw.split('-')[0];

  if (lang === 'zu') {
    return {
      voiceId: 'zu-ZA-ThembaNeural',
      locale: 'zu-ZA',
      displayName: 'South Africa · isiZulu (ThembaNeural Male)',
      accentBadge: 'zu-ZA (ThembaNeural)',
      speaksNativeLang: true,
    };
  }
  if (lang === 'af') {
    return {
      voiceId: 'af-ZA-WillemNeural',
      locale: 'af-ZA',
      displayName: 'South Africa · Afrikaans (WillemNeural Male)',
      accentBadge: 'af-ZA (WillemNeural)',
      speaksNativeLang: true,
    };
  }
  if (lang === 'sw') {
    if (cc === 'TZ' || langRaw === 'sw-tz') {
      return {
        voiceId: 'sw-TZ-DaudiNeural',
        locale: 'sw-TZ',
        displayName: 'Tanzania · Kiswahili (DaudiNeural Male)',
        accentBadge: 'sw-TZ (DaudiNeural)',
        speaksNativeLang: true,
      };
    }
    const isUganda = cc === 'UG' || langRaw === 'sw-ug';
    return {
      voiceId: 'sw-KE-RafikiNeural',
      locale: isUganda ? 'sw-UG' : 'sw-KE',
      displayName: isUganda
        ? 'Uganda · Kiswahili (RafikiNeural Male)'
        : 'Kenya · Kiswahili (RafikiNeural Male)',
      accentBadge: isUganda ? 'sw-UG (RafikiNeural)' : 'sw-KE (RafikiNeural)',
      speaksNativeLang: true,
    };
  }
  if (lang === 'fr') {
    return {
      voiceId: 'fr-FR-YvesNeural',
      locale: 'fr-FR',
      displayName: 'France · Français (YvesNeural Male)',
      accentBadge: 'fr-FR (YvesNeural)',
      speaksNativeLang: true,
    };
  }
  if (lang === 'de') {
    return {
      voiceId: 'de-DE-ChristophNeural',
      locale: 'de-DE',
      displayName: 'Germany · Deutsch (ChristophNeural Male)',
      accentBadge: 'de-DE (ChristophNeural)',
      speaksNativeLang: true,
    };
  }
  if (lang === 'zh') {
    return {
      voiceId: 'zh-CN-YunyangNeural',
      locale: 'zh-CN',
      displayName: 'China · Mandarin (YunyangNeural Male)',
      accentBadge: 'zh-CN (YunyangNeural)',
      speaksNativeLang: true,
    };
  }
  if (lang === 'xh') {
    return {
      voiceId: DEFAULT_NEURAL_VOICE_ID,
      locale: 'xh-ZA',
      displayName: 'South Africa · isiXhosa Regional (LukeNeural Male)',
      accentBadge: 'en-ZA (LukeNeural)',
      speaksNativeLang: false,
    };
  }
  if (lang === 'st') {
    return {
      voiceId: DEFAULT_NEURAL_VOICE_ID,
      locale: 'st-ZA',
      displayName: 'South Africa · Sesotho Regional (LukeNeural Male)',
      accentBadge: 'en-ZA (LukeNeural)',
      speaksNativeLang: false,
    };
  }

  const hasExplicitCountry = Boolean(countryCode && countryCode.trim());
  if (hasExplicitCountry) {
    if (cc === 'TZ') {
      return {
        voiceId: 'en-TZ-ElimuNeural',
        locale: 'en-TZ',
        displayName: 'Tanzania · English (ElimuNeural Male)',
        accentBadge: 'en-TZ (ElimuNeural)',
        speaksNativeLang: false,
      };
    }
    if (cc === 'UG') {
      return {
        voiceId: 'en-KE-ChilembaNeural',
        locale: 'en-UG',
        displayName: 'Uganda · East African English (ChilembaNeural Male)',
        accentBadge: 'en-UG (ChilembaNeural)',
        speaksNativeLang: false,
      };
    }
    if (cc === 'GH') {
      return {
        voiceId: 'en-NG-AbeoNeural',
        locale: 'en-GH',
        displayName: 'Ghana · West African English (AbeoNeural Male)',
        accentBadge: 'en-GH (AbeoNeural)',
        speaksNativeLang: false,
      };
    }
    if (cc === 'KE') {
      return {
        voiceId: 'en-KE-ChilembaNeural',
        locale: 'en-KE',
        displayName: 'Kenya · English (ChilembaNeural Male)',
        accentBadge: 'en-KE (ChilembaNeural)',
        speaksNativeLang: false,
      };
    }
    if (cc === 'ZA') {
      return {
        voiceId: DEFAULT_NEURAL_VOICE_ID,
        locale: 'en-ZA',
        displayName: 'South Africa · English (LukeNeural Male)',
        accentBadge: 'en-ZA (LukeNeural)',
        speaksNativeLang: false,
      };
    }
  }

  if (langRaw === 'en-tz') {
    return {
      voiceId: 'en-TZ-ElimuNeural',
      locale: 'en-TZ',
      displayName: 'Tanzania · English (ElimuNeural Male)',
      accentBadge: 'en-TZ (ElimuNeural)',
      speaksNativeLang: false,
    };
  }
  if (langRaw === 'en-ug') {
    return {
      voiceId: 'en-KE-ChilembaNeural',
      locale: 'en-UG',
      displayName: 'Uganda · East African English (ChilembaNeural Male)',
      accentBadge: 'en-UG (ChilembaNeural)',
      speaksNativeLang: false,
    };
  }
  if (langRaw === 'en-gh') {
    return {
      voiceId: 'en-NG-AbeoNeural',
      locale: 'en-GH',
      displayName: 'Ghana · West African English (AbeoNeural Male)',
      accentBadge: 'en-GH (AbeoNeural)',
      speaksNativeLang: false,
    };
  }
  if (langRaw === 'en-ke') {
    return {
      voiceId: 'en-KE-ChilembaNeural',
      locale: 'en-KE',
      displayName: 'Kenya · English (ChilembaNeural Male)',
      accentBadge: 'en-KE (ChilembaNeural)',
      speaksNativeLang: false,
    };
  }

  return {
    voiceId: DEFAULT_NEURAL_VOICE_ID,
    locale: 'en-ZA',
    displayName: 'South Africa · English (LukeNeural Male)',
    accentBadge: 'en-ZA (LukeNeural)',
    speaksNativeLang: false,
  };
}

export function formatNarrateButtonLabel(
  countryCode?: string,
  language?: string
): string {
  const cc = (countryCode || 'ZA').trim().toUpperCase();
  const langRaw = (language || 'en').trim().toLowerCase();
  const lang = langRaw.split('-')[0];

  if (lang === 'zu') return 'NARRATE BRIEFING (THEMBA ZU · NEURAL MALE)';
  if (lang === 'af') return 'NARRATE BRIEFING (WILLEM AF · NEURAL MALE)';
  if (lang === 'sw') {
    if (cc === 'TZ' || langRaw === 'sw-tz') {
      return 'NARRATE BRIEFING (DAUDI SW · NEURAL MALE)';
    }
    if (cc === 'UG' || langRaw === 'sw-ug') {
      return 'NARRATE BRIEFING (RAFIKI UG · NEURAL MALE)';
    }
    return 'NARRATE BRIEFING (RAFIKI SW · NEURAL MALE)';
  }
  if (lang === 'fr') return 'NARRATE BRIEFING (YVES FR · NEURAL MALE)';
  if (lang === 'de') return 'NARRATE BRIEFING (CHRISTOPH DE · NEURAL MALE)';
  if (lang === 'zh') return 'NARRATE BRIEFING (YUNYANG ZH · NEURAL MALE)';
  if (cc === 'KE' || langRaw === 'en-ke') {
    return 'NARRATE BRIEFING (CHILEMBA KE · NEURAL MALE)';
  }
  if (cc === 'TZ' || langRaw === 'en-tz') {
    return 'NARRATE BRIEFING (ELIMU TZ · NEURAL MALE)';
  }
  if (cc === 'UG' || langRaw === 'en-ug') {
    return 'NARRATE BRIEFING (CHILEMBA UG · NEURAL MALE)';
  }
  if (cc === 'GH' || langRaw === 'en-gh') {
    return 'NARRATE BRIEFING (ABEO GH · NEURAL MALE)';
  }
  return 'NARRATE BRIEFING (LUKE ZA · NEURAL MALE)';
}

export function normalizeSpeechTokens(rawText: string): string {
  return rawText
    .replace(/ISO\/IEC 42001:2023/g, 'I-S-O 42001')
    .replace(/ISO\/IEC 42001/g, 'I-S-O 42001')
    .replace(/ISO 45001:2018/g, 'I-S-O 45001')
    .replace(/ISO 45001:2027/g, 'I-S-O 45001 2027')
    .replace(/ISO 45001/g, 'I-S-O 45001')
    .replace(/\bCl\.\s*(\d+(?:\.\d+)*)/gi, 'Clause $1')
    .replace(/\bSec(?:tion)?\.?\s*16\.2\b/gi, 'Section 16 point 2')
    .replace(/\bSec(?:tion)?\.?\s*16\.1\b/gi, 'Section 16 point 1')
    .replace(/\bSec(?:tion)?\.?\s*(\d+)/gi, 'Section $1')
    .replace(/GN R1589/g, 'Regulation G N R 1 5 8 9')
    .replace(/FAIL_CLOSED/g, 'fail-closed')
    .replace(/SWA_ACTIVE_LOCK/g, 'Stop-Work active lock')
    .replace(/AI_ADVISORY_ONLY/g, 'AI advisory only')
    .replace(/G\.E\.A\.R\./g, 'GEAR')
    .replace(/\s+/g, ' ')
    .trim();
}

const MAX_CACHE_SIZE = 40;
const audioUrlCache = new Map<string, string>();

function readCachedUrl(key: string): string | null {
  const url = audioUrlCache.get(key);
  if (!url) return null;
  audioUrlCache.delete(key);
  audioUrlCache.set(key, url);
  return url;
}

function storeCachedUrl(key: string, url: string): void {
  if (audioUrlCache.has(key)) {
    audioUrlCache.delete(key);
  }
  audioUrlCache.set(key, url);
  if (audioUrlCache.size > MAX_CACHE_SIZE) {
    const oldestKey = audioUrlCache.keys().next().value;
    if (oldestKey) {
      const oldestUrl = audioUrlCache.get(oldestKey);
      audioUrlCache.delete(oldestKey);
      if (oldestUrl && typeof URL !== 'undefined') {
        URL.revokeObjectURL(oldestUrl);
      }
    }
  }
}

export async function fetchNeuralTtsAudioUrl(params: {
  text: string;
  countryCode?: string;
  language?: string;
  rate?: number;
  voiceId?: string;
  signal?: AbortSignal;
}): Promise<{ url: string; voiceId: string; locale: string }> {
  const resolved = resolveErgoMaleNeuralVoice(params.countryCode, params.language);
  const voiceId = params.voiceId || resolved.voiceId;
  const cleanText = normalizeSpeechTokens(params.text);
  const effectiveRate = typeof params.rate === 'number' ? params.rate : 0.94;
  const cacheKey = `${voiceId}|${effectiveRate.toFixed(2)}|${cleanText}`;

  const cached = readCachedUrl(cacheKey);
  if (cached) {
    return { url: cached, voiceId, locale: resolved.locale };
  }

  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: params.signal,
    body: JSON.stringify({
      text: cleanText,
      countryCode: params.countryCode || 'ZA',
      language: params.language || 'en',
      rate: effectiveRate,
      voiceId,
    }),
  });

  if (!res.ok) {
    throw new Error(`TTS HTTP ${res.status}`);
  }

  const buf = await res.arrayBuffer();
  if (buf.byteLength < 256) {
    throw new Error('Empty TTS audio buffer');
  }

  const audioBlob = new Blob([buf], { type: 'audio/mpeg' });
  const objectUrl = URL.createObjectURL(audioBlob);
  storeCachedUrl(cacheKey, objectUrl);

  return {
    url: objectUrl,
    voiceId: res.headers.get('X-Nelly-Voice') || voiceId,
    locale: res.headers.get('X-Nelly-Locale') || resolved.locale,
  };
}

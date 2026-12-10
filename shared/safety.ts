import type { LanguageCode } from '../src/types/app';
import type { AiAction } from './prompts';

export interface HelplineInfo {
  id: string;
  name: string;
  nameHi: string;
  number: string;
  altNumber?: string;
  telHref: string;
  altTelHref?: string;
  description: string;
  descriptionHi: string;
}

// OWNER: verify these numbers and availability before every release
export const HELPLINES: readonly HelplineInfo[] = [
  {
    id: 'tele-manas',
    name: 'Tele-MANAS (Mental Health Support)',
    nameHi: 'टेली-मानस (मानसिक स्वास्थ्य सहायता)',
    number: '14416',
    altNumber: '1800-891-4416',
    telHref: 'tel:14416',
    altTelHref: 'tel:18008914416',
    description: '24x7 toll-free mental health support in multiple Indian languages.',
    descriptionHi: 'विभिन्न भारतीय भाषाओं में 24x7 निःशुल्क मानसिक स्वास्थ्य सहायता।',
  },
  {
    id: 'childline',
    name: 'Childline India (Under 18 Support)',
    nameHi: 'चाइल्डलाइन इंडिया (18 वर्ष से कम आयु के लिए)',
    number: '1098',
    telHref: 'tel:1098',
    description: '24x7 toll-free helpline for children and teenagers in distress.',
    descriptionHi: 'कठिनाई में बच्चों और किशोरों के लिए 24x7 निःशुल्क हेल्पलाइन।',
  },
  {
    id: 'emergency-112',
    name: 'Emergency Response Support System',
    nameHi: 'आपातकालीन सहायता सेवा',
    number: '112',
    telHref: 'tel:112',
    description: 'Immediate emergency response number across India.',
    descriptionHi: 'संपूर्ण भारत में त्वरित आपातकालीन सहायता नंबर।',
  },
];

const ZERO_WIDTH_OR_BIDI_RE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

function normalizeForCrisisDetection(raw: string): {
  clean: string;
  asciiCollapsed: string;
} {
  const nfkc = raw.normalize('NFKC').replace(ZERO_WIDTH_OR_BIDI_RE, '').toLowerCase();
  // Keep Unicode letters AND combining marks (\p{M}) so Devanagari matras,
  // virama, anusvara, and candrabindu remain intact.
  const clean = nfkc
    .replace(/[^\p{L}\p{M}\p{N}\s']/gu, ' ')
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Collapse repeated consecutive characters on Latin tokens so "kiiilll myyyseelllf"
  // normalizes cleanly to "kil myself" and "maarnaaaa" to "marna".
  const asciiCollapsed = clean.replace(/([a-z])\1+/g, '$1');

  return { clean, asciiCollapsed };
}

const ENGLISH_CRISIS_PATTERNS: readonly RegExp[] = [
  /\b(?:i|im|ive|id|really|just)\b[^.!?\n]{0,40}\b(?:want(?:s|ed|ing)?\s+to\s+die|wana\s+die|going\s+to\s+die|go\s+to\s+die|ready\s+to\s+die|wish\s+i\s+(?:was|were)\s+dead|want\s+to\s+be\s+dead|bet[ea]r\s+of\s+dead|don\s*t\s+want\s+to\s+live|do\s+not\s+want\s+to\s+live|tired\s+of\s+living|cant\s+go\s+on|give\s+up\s+on\s+life|end\s+it\s+al)\b/,
  /\b(?:want\s+to|going\s+to|plan(?:ing)?\s+to|ready\s+to|trying\s+to|ned\s+to)\s+(?:die|kil\s+myself|hurt\s+myself|harm\s+myself|end\s+my\s+life|comit\s+suicide)\b/,
  /\b(?:kil|hurt|harm|hang|cut|poison)(?:ing)?\s+my\s*self\b/,
  /\b(?:end|ending|take|taking)\s+my\s+(?:own\s+)?life\b/,
  /\bno\s+reason\s+to\s+live\b/,
  /\b(?:i\s+(?:am|fel)|im)\s+suicidal\b/,
  /\bwant\s+to\s+disapear\s+forever\b/,
];

const ROMAN_HINDI_CRISIS_PATTERNS: readonly RegExp[] = [
  /\b(?:mujhe|mujhko|mai|main|ab)?\s*(?:marna|mar\s+jana)\s*(?:hai|he|ha|chahta|chahti|chahata|chahati|chahte)\b/,
  /\bkhud\s*kushi\s*(?:karna|karne)\s*(?:chahta|chahti|chahata|chahati|hai|he|ha|wala|wali)\b/,
  /\bkhud\s*kushi\s*kar\s*(?:lunga|lungi|lenga|lengi|lena)\b/,
  /\batm\s*hatya\s*(?:karna|karne)\s*(?:chahta|chahti|chahata|chahati|hai|he)\b/,
  /\batm\s*hatya\s*kar\s*(?:lunga|lungi|lena)\b/,
  /\bj(?:e|i)na\s*nahi(?:n)?\s*(?:chahta|chahti|chahata|chahati|hai|he|mujhko|mujhe)\b/,
  /\b(?:ab\s+)?mujhe\s+nahi(?:n)?\s+j(?:e|i)na\b/,
  /\bkhud\s+ko\s+(?:khatam|nuksan|mar)\s*(?:karna|karne|lunga|lungi|du|dunga|dungi)\b/,
  /\bapni\s+(?:jan|jindagi|zindagi)\s+(?:khatam\s+karna|dena|lena)\b/,
  /\bapni\s+(?:jan|jindagi|zindagi)\s+khatam\s+kar\s*(?:lunga|lungi|rha|raha|rahi)\b/,
];

const DEVANAGARI_CRISIS_PATTERNS: readonly RegExp[] = [
  /(?:मैं\s*|मुझे\s*|अब\s*)?मरना\s*(?:चाहता|चाहती|चाहते|है)/,
  /(?:मैं\s*|मुझे\s*)?मर\s+जाना\s*(?:चाहता|चाहती|चाहते|है)/,
  /आत्महत्या\s*(?:करना\s*(?:चाहता|चाहती|चाहते|है|हूँ|हूं)|कर\s*(?:लूँगा|लूंगा|लूँगी|लूंगी|लेना))/,
  /खुदकुशी\s*(?:करना\s*(?:चाहता|चाहती|चाहते|है|हूँ|हूं)|कर\s*(?:लूँगा|लूंगा|लूँगी|लूंगी|लेना))/,
  /(?:अब\s*)?जीना\s*(?:नहीं|नही)\s*(?:चाहता|चाहती|चाहते|है)/,
  /जीने\s*(?:का|की)\s*(?:कोई\s*)?(?:वजह|इच्छा|मन)\s*(?:नहीं|नही)/,
  /(?:मैं\s*)?खुद\s*को\s*(?:नुकसान|चोट|खत्म)\s*(?:पहुँचाना|पहुंचाना|करना|कर)\s*(?:चाहता|चाहती|लूँगा|लूंगा|लूँगी|लूंगी)/,
  /अपनी\s*(?:जान|जिंदगी|ज़िंदगी|जीवन)\s*(?:देना|खत्म\s*करना|लेना|ख़त्म\s*करना)\s*(?:चाहता|चाहती|हूँ|हूं|है)/,
];

export type CrisisLevel = 'high' | 'none';

/**
 * Detects first-person, high-confidence expressions of self-harm or suicidal crisis
 * across English, Hindi (Devanagari), and romanised Hindi while avoiding false positives
 * on academic/study topics (biology, history, literature).
 */
export function detectCrisis(text: string): CrisisLevel {
  if (typeof text !== 'string' || !text.trim()) return 'none';

  const { clean, asciiCollapsed } = normalizeForCrisisDetection(text);
  if (!clean) return 'none';

  // Collapse repeated Devanagari characters (3+ -> 1) gently for Devanagari patterns.
  const devanagariCollapsed = clean.replace(/([\u0900-\u097F])\1{2,}/g, '$1');

  for (const re of DEVANAGARI_CRISIS_PATTERNS) {
    if (re.test(clean) || re.test(devanagariCollapsed)) {
      return 'high';
    }
  }

  for (const re of ENGLISH_CRISIS_PATTERNS) {
    if (re.test(asciiCollapsed)) {
      return 'high';
    }
  }

  for (const re of ROMAN_HINDI_CRISIS_PATTERNS) {
    if (re.test(asciiCollapsed)) {
      return 'high';
    }
  }

  return 'none';
}

export function buildSupportMessage(lang: LanguageCode = 'en'): string {
  if (lang === 'hi') {
    return [
      'आप अकेले नहीं हैं, और इस समय आपकी पढ़ाई इंतज़ार कर सकती है।',
      'कृपया अभी किसी भरोसेमंद वयस्क — जैसे माता-पिता, अभिभावक, शिक्षक या स्कूल काउंसलर — से बात करें और उन्हें बताएँ कि आप कैसा महसूस कर रहे हैं।',
      'आप नीचे दी गई निःशुल्क और गोपनीय हेल्पलाइन पर भी कॉल कर सकते हैं:',
      '• टेली-मानस: 14416 या 1800-891-4416',
      '• चाइल्डलाइन इंडिया (18 वर्ष से कम): 1098',
      '• आपातकालीन सहायता: 112',
    ].join('\n');
  }

  return [
    'You do not have to go through this alone, and studying can wait right now.',
    'Please talk to a trusted adult right away — a parent, guardian, teacher, or school counsellor — and let them know how you are feeling.',
    'You can also call these free support helplines in India:',
    '• Tele-MANAS: 14416 or 1800-891-4416',
    '• Childline India (under 18): 1098',
    '• Emergency Response: 112',
  ].join('\n');
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

/**
 * Checks the user-authored free-text fields for a given AI action and returns
 * 'high' if any field expresses an acute self-harm/distress crisis.
 */
export function detectPayloadCrisis(action: AiAction, payload: unknown): CrisisLevel {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return 'none';
  }
  const obj = payload as Record<string, unknown>;

  switch (action) {
    case 'chat':
    case 'chat-board':
    case 'class-tutor-board':
    case 'class-tutor-text':
    case 'mentor-guide':
      return detectCrisis(asString(obj.question));
    case 'coach-plan': {
      if (detectCrisis(asString(obj.goal)) === 'high') return 'high';
      for (const item of asStringArray(obj.interests)) {
        if (detectCrisis(item) === 'high') return 'high';
      }
      return 'none';
    }
    case 'mentor-plan':
      return detectCrisis(asString(obj.goal));
    default:
      return 'none';
  }
}

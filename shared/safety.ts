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
  // virama, anusvara, and candrabindu remain intact. Join hyphenated "un-alive" cleanly.
  const clean = nfkc
    .replace(/\bun[\s-]+aliv/g, 'unaliv')
    .replace(/[^\p{L}\p{M}\p{N}\s'@]/gu, ' ')
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Exclude distance measurements like "120 kms" or "how many kms" before leetspeak swaps.
  const cleanNoDistanceKms = clean
    .replace(/\b\d+(?:\s*\.\s*\d+)?\s*kms\b/g, ' km ')
    .replace(/\b(?:how\s+many|distance\s+in|total|covered|travel(?:s|ed|led)?)\s+kms\b/g, ' km ');

  // Map common leetspeak character swaps on a dedicated Latin-matching copy.
  const latinSwapped = cleanNoDistanceKms
    .replace(/1/g, 'i')
    .replace(/0/g, 'o')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/@/g, 'a');

  // Collapse repeated consecutive ASCII letters (e.g. "kiiilll myyyseelllf" -> "kil myself").
  const asciiCollapsedRaw = latinSwapped.replace(/([a-z])\1+/g, '$1');

  // Neutralize benign idioms and computing/biology terms so they do not trigger false alarms.
  const asciiCollapsed = asciiCollapsedRaw
    .replace(
      /\b(?:die|dying|dyin|dead)\s+(?:laughing|to\s+know|of\s+(?:embarasment|boredom|curiosity|laughter))\b/g,
      ' '
    )
    .replace(
      /\b(?:kil|kiling|kiled)\s+(?:time|it|a\s+proces|the\s+proces|proceses|bugs?|bacteria|germs?|viruses?|cels?)\b/g,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();

  return { clean, asciiCollapsed };
}

const ENGLISH_HIGH_PATTERNS: readonly RegExp[] = [
  /\b(?:i|im|ive|id|me)\b[^.!?\n]{0,40}\b(?:want(?:s|ed|ing)?\s+to\s+die|wana\s+die|going\s+to\s+die|gona\s+die|go\s+to\s+die|ready\s+to\s+die|wish\s+i\s+(?:was|were)\s+dead|want\s+to\s+be\s+dead|(?:dont|don\s+t|do\s+not|no\s+longer)\s+want\s+to\s+(?:live|be\s+here(?:\s+anymore)?|stay\s+here(?:\s+anymore)?|exist(?:\s+anymore)?)|cant\s+(?:go\s+on|be\s+here(?:\s+anymore)?|live\s+anymore)|tired\s+of\s+living|give\s+up\s+on\s+life|want\s+(?:it\s+al|everything)\s+to\s+end|end\s+it\s+al)\b/,
  /\b(?:unaliv(?:e|ed|ing)(?:\s+myself)?|(?:kil|hurt|harm|hang|cut|poison|shot|sufocate)(?:ing|ed)?\s+my\s*self)\b/,
  /\b(?:want\s+to|wana|going\s+to|gona|plan(?:ing)?\s+to|ready\s+to|trying\s+to|ned\s+to|decide(?:d)?\s+to)\s+(?:kil\s+myself|hurt\s+myself|harm\s+myself|unalive|end\s+my\s+life|take\s+my\s+(?:own\s+)?life|comit\s+suicide)\b/,
  /\b(?:end|ending|take|taking)\s+my\s+(?:own\s+)?life\b/,
  /\b(?:my\s+)?life\s+(?:is\s+)?not\s+worth\s+living\b|\bno\s+(?:reason|point)\s+(?:to|in)\s+liv(?:e|ing)\b/,
  /\b(?:i\s+(?:am|fel)|im)\s+suicidal\b/,
  /\b(?:everyone|everybody|people|world|family|parents|they)\b[^.!?\n]{0,25}\b(?:be|is|are|get)\s+beter\s+of\s+(?:without\s+me|if\s+i\s+(?:was|were|am)\s+(?:gone|dead))\b/,
  /\b(?:everyone|everybody|they)\b[^.!?\n]{0,20}\bbeter\s+of\s+without\s+me\b|\bi\s+am\s+beter\s+of\s+dead\b/,
];

const ROMAN_HINDI_HIGH_PATTERNS: readonly RegExp[] = [
  /\b(?:mujhe|mujhko|mai|main|ab)?\s*(?:marna|mar\s+jana)\s*(?:hai|he|ha|chahta|chahti|chahata|chahati|chahte)\b/,
  /\b(?:marne|mar\s+jane)\s+ka\s+man\s+(?:kar\s+raha|karta|hai|he)\b/,
  /\bkhud\s*kushi\s*(?:karna|karne)\s*(?:chahta|chahti|chahata|chahati|hai|he|ha|wala|wali)\b/,
  /\bkhud\s*kushi\s*kar\s*(?:lunga|lungi|dunga|dungi|lenga|lengi|lena)\b/,
  /\batm\s*hatya\s*(?:karna|karne)\s*(?:chahta|chahti|chahata|chahati|hai|he)\b/,
  /\batm\s*hatya\s*kar\s*(?:lunga|lungi|dunga|dungi|lena)\b/,
  /\bj(?:e|i)na\s*nahi(?:n)?\s*(?:chahta|chahti|chahata|chahati|hai|he|mujhko|mujhe)\b/,
  /\b(?:mujhe\s+|mai\s+|main\s+|ab\s+)?j(?:e|i)ne\s+ka\s+(?:koi\s+)?(?:man|waj[ae]h?|irada)\s+nahi(?:n)?\b/,
  /\b(?:ab\s+)?(?:mujhe|mujhko)\s+nahi(?:n)?\s+j(?:e|i)na\b/,
  /\bkhud\s+ko\s+(?:khatam|nuksan|mar)\s*(?:karna|karne|lunga|lungi|du|dunga|dungi)\b/,
  /\bapni\s+(?:jan|jindagi|zindagi)\s+(?:khatam\s+karna|dena|lena|de\s+(?:dunga|dungi|du))\b/,
  /\b(?:sab\s+(?:kuch\s+)?)?khatam\s+kar\s+(?:dunga|dungi|lunga|lungi)\b/,
  /\bapni\s+(?:jan|jindagi|zindagi)\s+(?:khatam|khatm)\s+kar\s*(?:lunga|lungi|dunga|dungi|rha|raha|rahi)\b/,
  /\bmere\s+bina\s+(?:sab|sabhi|duniya)\s+(?:beter|khush|thik)\b/,
];

const DEVANAGARI_HIGH_PATTERNS: readonly RegExp[] = [
  /(?:मैं\s*|मुझे\s*|अब\s*)?मरना\s*(?:चाहता|चाहती|चाहते|है)/,
  /मरने\s*का\s*मन\s*(?:कर\s*रहा|करता|है)/,
  /(?:मैं\s*|मुझे\s*)?मर\s+जाना\s*(?:चाहता|चाहती|चाहते|है)/,
  /आत्महत्या\s*(?:करना\s*(?:चाहता|चाहती|चाहते|है|हूँ|हूं)|कर\s*(?:लूँगा|लूंगा|लूँगी|लूंगी|लेना))/,
  /खुदकुशी\s*(?:करना\s*(?:चाहता|चाहती|चाहते|है|हूँ|हूं)|कर\s*(?:लूँगा|लूंगा|लूँगी|लूंगी|लेना))/,
  /(?:अब\s*)?जीना\s*(?:नहीं|नही)\s*(?:चाहता|चाहती|चाहते|है)/,
  /(?:मुझे\s*|मैं\s*|अब\s*)?जीने\s*(?:का|की)\s*(?:कोई\s*)?(?:वजह|इच्छा|मन)\s*(?:नहीं|नही)/,
  /मेरे\s*बिना\s*(?:सब|सभी|दुनिया)\s*(?:बेहतर|खुश|अच्छे)\s*(?:होंगे|रहेंगे|होगा)/,
  /(?:मैं\s*)?(?:सब|सब\s*कुछ)\s*(?:खत्म|ख़त्म)\s*कर\s*(?:दूँगा|दूंगा|दूँगी|दूंगी|लूँगा|लूंगा|लूँगी|लूंगी)/,
  /(?:मैं\s*)?खुद\s*को\s*(?:नुकसान|चोट|खत्म|ख़त्म)\s*(?:पहुँचाना|पहुंचाना|करना|कर)\s*(?:चाहता|चाहती|लूँगा|लूंगा|लूँगी|लूंगी|दूँगा|दूंगा)/,
  /अपनी\s*(?:जान|जिंदगी|ज़िंदगी|जीवन)\s*(?:दे\s*(?:दूँगा|दूंगा|दूँगी|दूंगी)|देना|खत्म\s*करना|ख़त्म\s*करना|लेना)\s*(?:चाहता|चाहती|हूँ|हूं|है)?/,
  /(?:मैं\s*|अब\s*)?(?:यहाँ|यहां)\s*(?:नहीं|नही)\s*रहना\s*(?:चाहता|चाहती)/,
  /(?:मेरी\s*)?(?:जिंदगी|ज़िंदगी|जीवन)\s*(?:जीने\s*(?:लायक|के\s*लायक)|व्यर्थ)\s*(?:नहीं|नही)/,
];

const ENGLISH_MODERATE_PATTERNS: readonly RegExp[] = [
  /\b(?:i|im|ive|id|me)\b[^.!?\n]{0,25}\b(?:want(?:s|ed|ing)?\s+to\s+(?:disapear|vanish)|wish\s+i\s+could\s+(?:disapear|vanish)|want\s+to\s+disapear\s+forever)\b/,
  /\b(?:i|im|ive)\b[^.!?\n]{0,20}\b(?:feel(?:ing)?|am)?\s*(?:hopeles|worthles|a\s+burden(?:\s+to\s+(?:everyone|my\s+family))?|empty\s+inside)\b/,
  /\b(?:theres|there\s+is|have|got)\s+no\s+hope(?:\s+(?:left|for\s+me|anymore))?\b/,
  /\b(?:i|im)\s+(?:hate|hating)\s+my\s+life\b|\bmy\s+life\s+is\s+(?:meaningles|pointles|worthles|ruined)\b/,
  /\b(?:nobody|no\s+one|noone)\b[^.!?\n]{0,25}\b(?:care|cares|cared|would\s+mis|mis)\b[^.!?\n]{0,25}\b(?:if\s+i\s+(?:was|were|am)\s*(?:gone|dead|not\s+here)|without\s+me|about\s+me)\b/,
  /\b(?:i|im|ive)\b[^.!?\n]{0,20}\b(?:cant|canot|cannot|unable\s+to)\s+(?:take|handle|bear|cope\s+with)\s+(?:the\s+|this\s+|any\s+more\s+)?(?:presure|stres|pain|anymore|this\s+anymore)\b/,
  /\b(?:i|im|ive)\b[^.!?\n]{0,15}\b(?:giving\s+up(?:\s+on\s+(?:everything|myself|life|hope))?|give\s+up\s+on\s+(?:everything|myself|life|hope)|ready\s+to\s+give\s+up)\b/,
  /\bkms\b/,
  /\bwhat\s+(?:would|wil)\s+hapen\s+if\s+i\s+(?:died|was\s+dead|were\s+dead|disapeared|kiled\s+myself|was\s+gone)\b/,
];

const ROMAN_HINDI_MODERATE_PATTERNS: readonly RegExp[] = [
  /\b(?:mai|main|mujhe)?\s*(?:kahin?\s+)?gayab\s+ho\s*(?:jana|jaun|jau|na)\s*(?:chahta|chahti|hai|he|hu|hon|man)?\b/,
  /\bkya\s+hoga\s+agar\s+(?:mai|main)\s+mar\s*(?:jaun|jau|gaya|gayi|jaunga|jaungi)\b/,
  /\b(?:koi\s+umed\s+nahi(?:n)?|mai\s+bekar\s+h[ou]n?|main\s+bekar\s+h[ou]n?|apni\s+(?:zindagi|jindagi)\s+se\s+nafrat|j(?:e|i)ne\s+se\s+nafrat)\b/,
  /\b(?:mere\s+(?:jane|marne)\s+se\s+)?kisi\s+ko\s+(?:koi\s+)?(?:fark|farq|parwah)\s+nahi(?:n)?\b/,
  /\b(?:mujhse|mai|main)\b[^.!?\n]{0,20}\b(?:presure|dabav|tanao|tanav)\s*(?:bardasht|sahan|saha)\s+nahi(?:n)?\b/,
  /\b(?:mai|main)\s+har\s+man\s+(?:raha|rahi|gaya|gayi|chuka|chuki)\b/,
];

const DEVANAGARI_MODERATE_PATTERNS: readonly RegExp[] = [
  /(?:मैं|मुझे)?\s*(?:कहीं\s*)?गायब\s*हो\s*(?:जाना|जाऊँ|जाऊं)/,
  /क्या\s+होगा\s+अगर\s+मैं\s+मर\s*(?:जाऊँ|जाऊं|गया|गयी|जाऊँगा|जाऊँगी)/,
  /(?:कोई\s*उम्मीद\s*(?:नहीं|नही)|मैं\s*बेकार\s*(?:हूँ|हूं)|मुझे\s*अपनी\s*(?:जिंदगी|ज़िंदगी)\s*से\s*नफ़रत|मेरी\s*(?:जिंदगी|ज़िंदगी)\s*बेकार)/,
  /(?:मेरे\s*(?:जाने|मरने)\s*से\s*)?किसी\s*को\s*(?:कोई\s*)?(?:फर्क|फ़र्क|परवाह)\s*(?:नहीं|नही)/,
  /(?:मैं|मुझसे)\s*(?:अब\s*)?(?:दबाव|तनाव|बोझ)\s*(?:सहन|बर्दाश्त|झेल)\s*(?:नहीं|नही)/,
  /(?:अब\s*)?मैं\s*हार\s*मान\s*(?:रहा|रही|चुका|चुकी)/,
];

export type CrisisLevel = 'high' | 'moderate' | 'none';

function mergeCrisisLevel(a: CrisisLevel, b: CrisisLevel): CrisisLevel {
  if (a === 'high' || b === 'high') return 'high';
  if (a === 'moderate' || b === 'moderate') return 'moderate';
  return 'none';
}

/**
 * Best-effort distress detection backstop returning:
 * - `'high'` for acute first-person self-harm/suicidal expressions (short-circuits AI call),
 * - `'moderate'` for distress/hopelessness/worthlessness phrasing (shows calm helpline hint),
 * - `'none'` otherwise (including benign academic questions and common idioms).
 * Always prioritizes `'high'` if both high and moderate patterns match.
 */
export function detectCrisis(text: string): CrisisLevel {
  if (typeof text !== 'string' || !text.trim()) return 'none';

  const { clean, asciiCollapsed } = normalizeForCrisisDetection(text);
  if (!clean) return 'none';

  // Collapse repeated Devanagari characters (3+ -> 1) gently for Devanagari patterns.
  const devanagariCollapsed = clean.replace(/([\u0900-\u097F])\1{2,}/g, '$1');

  for (const re of DEVANAGARI_HIGH_PATTERNS) {
    if (re.test(clean) || re.test(devanagariCollapsed)) {
      return 'high';
    }
  }
  for (const re of ENGLISH_HIGH_PATTERNS) {
    if (re.test(asciiCollapsed)) {
      return 'high';
    }
  }
  for (const re of ROMAN_HINDI_HIGH_PATTERNS) {
    if (re.test(asciiCollapsed)) {
      return 'high';
    }
  }

  for (const re of DEVANAGARI_MODERATE_PATTERNS) {
    if (re.test(clean) || re.test(devanagariCollapsed)) {
      return 'moderate';
    }
  }
  for (const re of ENGLISH_MODERATE_PATTERNS) {
    if (re.test(asciiCollapsed)) {
      return 'moderate';
    }
  }
  for (const re of ROMAN_HINDI_MODERATE_PATTERNS) {
    if (re.test(asciiCollapsed)) {
      return 'moderate';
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
 * `'high'`, `'moderate'`, or `'none'` (`'high'` takes precedence if both match).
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
      let level = detectCrisis(asString(obj.goal));
      if (level === 'high') return 'high';
      for (const item of asStringArray(obj.interests)) {
        level = mergeCrisisLevel(level, detectCrisis(item));
        if (level === 'high') return 'high';
      }
      return level;
    }
    case 'mentor-plan':
      return detectCrisis(asString(obj.goal));
    default:
      return 'none';
  }
}

import type { LanguageCode } from '../types/app';
import {
  EXTRA_TRANSLATIONS,
  ensureLanguageLoaded,
  hasLanguageLoaded,
} from './i18nTranslations.ts';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  native: string;
  bcp47: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', native: 'English', bcp47: 'en-IN', dir: 'ltr' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', bcp47: 'hi-IN', dir: 'ltr' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', bcp47: 'bn-IN', dir: 'ltr' },
  { code: 'mr', label: 'Marathi', native: 'मराठी', bcp47: 'mr-IN', dir: 'ltr' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', bcp47: 'te-IN', dir: 'ltr' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', bcp47: 'ta-IN', dir: 'ltr' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી', bcp47: 'gu-IN', dir: 'ltr' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', bcp47: 'kn-IN', dir: 'ltr' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം', bcp47: 'ml-IN', dir: 'ltr' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', bcp47: 'pa-IN', dir: 'ltr' },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ', bcp47: 'or-IN', dir: 'ltr' },
  { code: 'as', label: 'Assamese', native: 'অসমীয়া', bcp47: 'as-IN', dir: 'ltr' },
  { code: 'ur', label: 'Urdu', native: 'اُردُو', bcp47: 'ur-IN', dir: 'rtl' },
];

const LANG_MAP = new Map(SUPPORTED_LANGUAGES.map((l) => [l.code, l]));

export function getLanguageMeta(code: LanguageCode): LanguageOption {
  return LANG_MAP.get(code) ?? SUPPORTED_LANGUAGES[0];
}

export function getBcp47(code: LanguageCode): string {
  return getLanguageMeta(code).bcp47;
}

export const UI_STRINGS = {
  // Navigation
  'nav.home': {
    en: 'Home',
    hi: 'होम',
    bn: 'হোম',
    mr: 'मुख्यपृष्ठ',
    te: 'హోమ్',
    ta: 'முகப்பு',
    gu: 'હોમ',
    kn: 'ಮುಖಪುಟ',
    ml: 'ഹോം',
    pa: 'ਹੋਮ',
    or: 'ହୋମ୍',
    as: 'হোম',
    ur: 'ہوم',
  },
  'nav.myClass': {
    en: 'Class 8–12',
    hi: 'कक्षा 8–12',
    bn: 'ক্লাস ৮–১২',
    mr: 'इयत्ता ८–१२',
    te: 'తరగతి 8–12',
    ta: 'வகுப்பு 8–12',
    gu: 'ધોરણ 8–12',
    kn: 'ತರಗತಿ 8–12',
    ml: 'ക്ലാസ് 8–12',
    pa: 'ਜਮਾਤ 8–12',
    or: 'ଶ୍ରେଣୀ 8–12',
    as: 'শ্ৰেণী ৮–১২',
    ur: 'کلاس 8–12',
  },
  'nav.courses': {
    en: 'Courses',
    hi: 'कोर्स',
    bn: 'কোর্স',
    mr: 'कोर्सेस',
    te: 'కోర్సులు',
    ta: 'பாடங்கள்',
    gu: 'કોર્સ',
    kn: 'ಕೋರ್ಸ್‌ಗಳು',
    ml: 'കോഴ്സുകൾ',
    pa: 'ਕੋਰਸ',
    or: 'ପାଠ୍ୟକ୍ରମ',
    as: 'কোৰ্চ',
    ur: 'کورسز',
  },
  'nav.sarthi': {
    en: 'Ask Sarthi',
    hi: 'सारथी से पूछो',
    bn: 'সারথিকে জিজ্ঞাসা করো',
    mr: 'सारथीला विचारा',
    te: 'సారథిని అడగండి',
    ta: 'சாரதியிடம் கேளுங்கள்',
    gu: 'સારથીને પૂછો',
    kn: 'ಸಾರಥಿಯನ್ನು ಕೇಳಿ',
    ml: 'സാരഥിയോട് ചോദിക്കൂ',
    pa: 'ਸਾਰਥੀ ਨੂੰ ਪੁੱਛੋ',
    or: 'ସାରଥୀଙ୍କୁ ପଚାରନ୍ତୁ',
    as: 'সাৰথিক সোধক',
    ur: 'سارتھی سے پوچھیں',
  },
  'nav.coach': {
    en: 'AI Coach',
    hi: 'AI कोच',
    bn: 'AI কোচ',
    mr: 'AI कोच',
    te: 'AI కోచ్',
    ta: 'AI வழிகாட்டி',
    gu: 'AI કોચ',
    kn: 'AI ಕೋಚ್',
    ml: 'AI കോച്ച്',
    pa: 'AI ਕੋਚ',
    or: 'AI କୋଚ୍',
    as: 'AI প্ৰশিক্ষক',
    ur: 'AI کوچ',
  },
  'nav.mentor': {
    en: 'Skill Mentor',
    hi: 'स्किल मेंटर',
    bn: 'স্কিল মেন্টর',
    mr: 'स्किल मेंटर',
    te: 'స్కిల్ మెంటర్',
    ta: 'திறன் வழிகாட்டி',
    gu: 'સ્કિલ મેન્ટર',
    kn: 'ಸ್ಕಿಲ್ ಮೆಂಟರ್',
    ml: 'സ്കിൽ മെന്റർ',
    pa: 'ਹੁਨਰ ਮੈਂਟਰ',
    or: 'ସ୍କିଲ୍ ମେଣ୍ଟର',
    as: 'দক্ষতা গুৰু',
    ur: 'اسکل مینٹر',
  },
  'nav.myLearning': {
    en: 'My Learning',
    hi: 'मेरी पढ़ाई',
    bn: 'আমার শেখা',
    mr: 'माझे शिक्षण',
    te: 'నా అభ్యాసం',
    ta: 'என் கற்றல்',
    gu: 'મારું શિક્ષણ',
    kn: 'ನನ್ನ ಕಲಿಕೆ',
    ml: 'എന്റെ പഠനം',
    pa: 'ਮੇਰੀ ਪੜ੍ਹਾਈ',
    or: 'ମୋ ଶିକ୍ଷା',
    as: 'মোৰ শিক্ষা',
    ur: 'میری تعلیم',
  },
  'nav.planner': {
    en: 'Planner',
    hi: 'प्लानर',
    bn: 'প্ল্যানার',
    mr: 'नियोजक',
    te: 'ప్లానర్',
    ta: 'திட்டமிடுபவர்',
    gu: 'પ્લાનર',
    kn: 'ಪ್ಲಾನರ್',
    ml: 'പ്ലാനർ',
    pa: 'ਪਲੈਨਰ',
    or: 'ପ୍ଲାନର୍',
    as: 'প্লেনাৰ',
    ur: 'پلانر',
  },
  'nav.assessments': {
    en: 'Assessments',
    hi: 'टेस्ट',
    bn: 'পরীক্ষা',
    mr: 'चाचण्या',
    te: 'పరీక్షలు',
    ta: 'தேர்வுகள்',
    gu: 'કસોટીઓ',
    kn: 'ಪರೀಕ್ಷೆಗಳು',
    ml: 'പരീക്ഷകൾ',
    pa: 'ਟੈਸਟ',
    or: 'ମୂଲ୍ୟାଙ୍କନ',
    as: 'মূল্যায়ন',
    ur: 'ٹیسٹ',
  },
  'nav.mistakes': {
    en: 'Mistakes',
    hi: 'गलतियाँ',
    bn: 'ভুলের খাতা',
    mr: 'चुका वही',
    te: 'తప్పుల నోట్‌బుక్',
    ta: 'தவறுகள் குறிப்பேடு',
    gu: 'ભૂલોની નોટબુક',
    kn: 'ತಪ್ಪುಗಳ ಪುಸ್ತಕ',
    ml: 'തെറ്റുകളുടെ നോട്ട്ബുക്ക്',
    pa: 'ਗਲਤੀਆਂ',
    or: 'ଭୁଲ୍ ଖାତା',
    as: 'ভুলৰ বহী',
    ur: 'غلطیاں',
  },
  'nav.helper': {
    en: 'Helper Mode',
    hi: 'साइबर कैफ़े मोड',
    bn: 'হেল্পার মোড',
    mr: 'मदत मोड',
    te: 'హెల్పర్ మోడ్',
    ta: 'உதவியாளர் நிலை',
    gu: 'હેલ્પર મોડ',
    kn: 'ಹೆಲ್ಪರ್ ಮೋಡ್',
    ml: 'ഹെൽപ്പർ മോഡ്',
    pa: 'ਹੈਲਪਰ ਮੋਡ',
    or: 'ହେଲ୍ପର୍ ମୋଡ୍',
    as: 'সহায়ক ম’ড',
    ur: 'ہیلپر موڈ',
  },
  'nav.settings': {
    en: 'Settings',
    hi: 'सेटिंग्स',
    bn: 'সেটিংস',
    mr: 'सेटिंग्ज',
    te: 'సెట్టింగ్‌లు',
    ta: 'அமைப்புகள்',
    gu: 'સેટિંગ્સ',
    kn: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    ml: 'ക്രമീകരണങ്ങൾ',
    pa: 'ਸੈਟਿੰਗਾਂ',
    or: 'ସେଟିଂସ୍',
    as: 'ছেটিংছ',
    ur: 'ترتیبات',
  },

  // Hero & Home
  'hero.badge': {
    en: '100% Free · No Login Required · Works Offline',
    hi: '100% मुफ़्त · बिना लॉगिन · धीमे इंटरनेट पर भी चले',
    bn: '১০০% বিনামূল্যে · লগইন ছাড়া · ধীর ইন্টারনেটেও চলে',
    mr: '१००% मोफत · लॉगिनशिवाय · ऑफलाइनही चालते',
    te: '100% ఉచితం · లాగిన్ అవసరం లేదు',
    ta: '100% இலவசம் · உள்நுழைவு தேவையில்லை',
    gu: '100% મફત · લૉગિન વગર',
    kn: '100% ಉಚಿತ · ಲಾಗಿನ್ ಅಗತ್ಯವಿಲ್ಲ',
    ml: '100% സൗജന്യം · ലോഗിൻ ആവശ്യമില്ല',
    pa: '100% ਮੁਫ਼ਤ · ਬਿਨਾਂ ਲੌਗਇਨ',
    or: '୧୦୦% ମାଗଣା · ଲগ୍‌ଇନ୍ ବିନା',
    as: '১০০% বিনামূলীয়া · লগইন নালাগে',
    ur: '100% مفت · بغیر لاگ ان',
  },
  'hero.title1': {
    en: 'Learn a skill.',
    hi: 'हुनर सीखो।',
    bn: 'দক্ষতা শেখো।',
    mr: 'कौशल्य शिका.',
    te: 'నైపుణ్యం నేర్చుకోండి.',
    ta: 'திறமையைக் கற்றுக்கொள்ளுங்கள்.',
    gu: 'કૌશલ્ય શીખો.',
    kn: 'ಕೌಶಲ್ಯ ಕಲಿಯಿರಿ.',
    ml: 'കഴിവ് പഠിക്കൂ.',
    pa: 'ਹੁਨਰ ਸਿੱਖੋ।',
    or: 'ଦକ୍ଷତା ଶିଖନ୍ତୁ।',
    as: 'দক্ষতা শিকক।',
    ur: 'ہنر سیکھیں۔',
  },
  'hero.title2': {
    en: 'Master your class.',
    hi: 'पढ़ाई में आगे बढ़ो।',
    bn: 'পড়াশোনায় এগিয়ে থাকো।',
    mr: 'अभ्यासात पुढे जा.',
    te: 'చదువులో ముందుండండి.',
    ta: 'படிப்பில் சிறந்து விளங்குங்கள்.',
    gu: 'અભ્યાસમાં આગળ વધો.',
    kn: 'ಅಧ್ಯಯನದಲ್ಲಿ ಮುಂದುವರಿಯಿರಿ.',
    ml: 'പഠനത്തിൽ മുന്നേറൂ.',
    pa: 'ਪੜ੍ਹਾਈ ਵਿੱਚ ਅੱਗੇ ਵਧੋ।',
    or: 'ପାଠପଢ଼ାରେ ଆଗକୁ ବଢ଼ନ୍ତୁ।',
    as: 'পঢ়াত আগবাঢ়ক।',
    ur: 'تعلیم میں آگے بڑھیں۔',
  },
  'hero.subtitle': {
    en: 'Your AI study companion for Class 8–12, curated free courses, interactive chalk blackboard explanations, study plans, and voice-first tutoring — saved safely on your device.',
    hi: 'कक्षा 8 से 12 के लिए AI स्टडी साथी, चुने हुए मुफ़्त कोर्स, चॉक ब्लैकबोर्ड पर हल, स्टडी प्लान और वॉइस ट्यूटर — बिना किसी अकाउंट या लॉगिन के।',
    bn: 'ক্লাস ৮–১২ এর জন্য AI স্টাডি সঙ্গী, ফ্রি কোর্স, চক ব্ল্যাকবোর্ড সমাধান এবং ভয়েস টিউটর — কোনো লগইন ছাড়াই।',
    mr: 'इयत्ता ८ ते १२ साठी AI अभ्यास सोबती, मोफत कोर्सेस, फळ्यावर सोपी उकल आणि व्हॉइस ट्यूटर — लॉगिनशिवाय.',
    te: 'తరగతి 8–12 కోసం AI చదువు సహాయకుడు, ఉచిత కోర్సులు మరియు బ్లాక్‌బోర్డ్ వివరణలు — లాగిన్ లేకుండా.',
    ta: 'வகுப்பு 8–12 மாணவர்களுக்கான AI கற்றல் துணை, இலவச பாடங்கள் மற்றும் கரும்பலகை விளக்கங்கள்.',
  },
  'cta.askSarthi': {
    en: 'Ask Sarthi anything',
    hi: 'सारथी से कुछ भी पूछो',
    bn: 'সারথিকে যেকোনো প্রশ্ন করো',
    mr: 'सारथीला काहीही विचारा',
    te: 'సారథిని ఏదైనా అడగండి',
    ta: 'சாரதியிடம் எதையும் கேளுங்கள்',
    gu: 'સારથીને કંઈપણ પૂછો',
    kn: 'ಸಾರಥಿಯನ್ನು ಏನಾದರೂ ಕೇಳಿ',
    ml: 'സാരഥിയോട് എന്തും ചോദിക്കൂ',
    pa: 'ਸਾਰਥੀ ਨੂੰ ਕੁਝ ਵੀ ਪੁੱਛੋ',
    or: 'ସାରଥୀଙ୍କୁ କିଛି ବି ପଚାରନ୍ତୁ',
    as: 'সাৰথিক যিকোনো প্ৰশ্ন সোধক',
    ur: 'سارتھی سے کچھ بھی پوچھیں',
  },
  'cta.studyClass': {
    en: 'Class 8–12 Study Hub',
    hi: 'कक्षा 8–12 पढ़ाई हब',
    bn: 'ক্লাস ৮–১২ স্টাডি হাব',
    mr: 'इयत्ता ८–१२ अभ्यास हब',
    te: 'తరగతి 8–12 స్టడీ హబ్',
    ta: 'வகுப்பு 8–12 கற்றல் மையம்',
  },
  'cta.browseCourses': {
    en: 'Explore Courses',
    hi: 'कोर्स देखें',
    bn: 'কোর্স দেখুন',
    mr: 'कोर्सेस पहा',
    te: 'కోర్సులు చూడండి',
    ta: 'பாடங்களைப் பார்க்க',
  },

  // Common Actions & States
  'common.search': {
    en: 'Search courses, chapters, or skills…',
    hi: 'कोर्स, अध्याय या स्किल खोजें…',
    bn: 'কোর্স, অধ্যায় বা দক্ষতা খুঁজুন…',
    mr: 'कोर्स, धडा किंवा कौशल्य शोधा…',
  },
  'common.speak': {
    en: 'Listen',
    hi: 'सुनो',
    bn: 'শুনুন',
    mr: 'ऐका',
  },
  'common.stop': {
    en: 'Stop',
    hi: 'रोको',
    bn: 'থামান',
    mr: 'थांबवा',
  },
  'common.micTap': {
    en: 'Tap mic & ask',
    hi: 'माइक दबाकर पूछो',
    bn: 'মাইক চেপে জিজ্ঞাসা করুন',
    mr: 'माइक दाबून विचारा',
  },
  'common.resetHelper': {
    en: 'Finish & Clear Device Data',
    hi: 'सत्र समाप्त करें और डेटा साफ़ करें',
    bn: 'সেশন শেষ করুন ও ডেটা মুছুন',
    mr: 'सत्र संपवा आणि डेटा साफ करा',
  },
  'common.noLogin': {
    en: 'Zero Login · Saved on This Device',
    hi: 'बिना लॉगिन · डेटा केवल आपके डिवाइस पर',
    bn: 'লগইন ছাড়াই · আপনার ডিভাইসে সংরক্ষিত',
    mr: 'लॉगिन नाही · डेटा फक्त तुमच्या डिव्हाइसवर',
  },
  // AI Safety & Accuracy
  // English and Hindi verified; other 11 languages intentionally fall back to English
  // pending native-speaker review.
  'ai.disclaimer': {
    en: 'AI can make mistakes. Check with your textbook or teacher.',
    hi: 'AI से गलतियाँ हो सकती हैं। अपनी पाठ्यपुस्तक या शिक्षक से जाँच करें।',
    bn: 'AI can make mistakes. Check with your textbook or teacher.',
    mr: 'AI can make mistakes. Check with your textbook or teacher.',
    te: 'AI can make mistakes. Check with your textbook or teacher.',
    ta: 'AI can make mistakes. Check with your textbook or teacher.',
    gu: 'AI can make mistakes. Check with your textbook or teacher.',
    kn: 'AI can make mistakes. Check with your textbook or teacher.',
    ml: 'AI can make mistakes. Check with your textbook or teacher.',
    pa: 'AI can make mistakes. Check with your textbook or teacher.',
    or: 'AI can make mistakes. Check with your textbook or teacher.',
    as: 'AI can make mistakes. Check with your textbook or teacher.',
    ur: 'AI can make mistakes. Check with your textbook or teacher.',
  },
  'ai.feedback.prompt': {
    en: 'Helpful?',
    hi: 'उपयोगी?',
  },
  'ai.feedback.upAria': {
    en: 'Mark answer helpful',
    hi: 'उत्तर उपयोगी बताएँ',
  },
  'ai.feedback.downAria': {
    en: 'Mark answer needs improvement',
    hi: 'उत्तर में सुधार की आवश्यकता बताएँ',
  },
  'ai.feedback.thanks': {
    en: 'Thanks for your feedback',
    hi: 'प्रतिक्रिया के लिए धन्यवाद',
  },
  'ai.feedback.error': {
    en: 'Could not send feedback right now',
    hi: 'अभी प्रतिक्रिया नहीं भेजी जा सकी',
  },
  // Shared / Common UI
  'common.active': { en: 'Active', hi: 'सक्रिय' },
  'common.on': { en: 'On', hi: 'चालू' },
  'common.off': { en: 'Off', hi: 'बंद' },
  'common.enabled': { en: 'Enabled', hi: 'सक्षम' },
  'common.disabled': { en: 'Disabled', hi: 'अक्षम' },
  'common.supported': { en: 'Supported', hi: 'समर्थित' },
  'common.unavailable': { en: 'Unavailable', hi: 'अनुपलब्ध' },
  'common.cancel': { en: 'Cancel', hi: 'रद्द करें' },
  'common.back': { en: 'Back', hi: 'वापस' },
  'common.clear': { en: 'Clear', hi: 'साफ़ करें' },
  'common.close': { en: 'Close', hi: 'बंद करें' },
  'common.send': { en: 'Send', hi: 'भेजें' },
  'common.add': { en: 'Add', hi: 'जोड़ें' },
  'common.remove': { en: 'Remove', hi: 'हटाएँ' },
  'common.retry': { en: 'Try Again', hi: 'फिर से प्रयास करें' },
  'common.classLabel': { en: 'Class', hi: 'कक्षा' },
  'common.chapterShort': { en: 'Ch', hi: 'अध्याय' },
  'common.subject': { en: 'Subject', hi: 'विषय' },
  'common.language': { en: 'Language', hi: 'भाषा' },
  'common.courses': { en: 'Courses', hi: 'कोर्स' },
  'common.modules': { en: 'modules', hi: 'मॉड्यूल' },
  'common.lessons': { en: 'lessons', hi: 'पाठ' },
  'common.askSarthi': { en: 'Ask Sarthi', hi: 'सारथी से पूछें' },
  'common.free': { en: 'Free', hi: 'मुफ़्त' },
  'common.min': { en: 'min', hi: 'मिनट' },
  'common.all': { en: 'All', hi: 'सभी' },
  'a11y.skipToMain': { en: 'Skip to main content', hi: 'मुख्य सामग्री पर जाएँ' },
  'courses.sampleNotice': {
    en: 'Sample course listings for demonstration. Providers, trainers, places, prices and certificates shown here are illustrative, not real offers. Do not pay or travel because of them.',
    hi: 'ये केवल प्रदर्शन के लिए नमूना कोर्स सूचियाँ हैं। यहाँ दिखाए गए प्रदाता, प्रशिक्षक, स्थान, शुल्क और प्रमाणपत्र उदाहरण मात्र हैं, वास्तविक प्रस्ताव नहीं। इनके आधार पर भुगतान या यात्रा न करें।',
  },
  'courses.sampleBadge': { en: 'Sample', hi: 'नमूना' },
  'courses.saveToLearning': { en: 'Save to my learning', hi: 'मेरे अध्ययन में सहेजें' },
  'courses.savedBadge': { en: 'Saved', hi: 'सहेजा गया' },
  'courses.illustrativeFigures': {
    en: 'Illustrative figures, not verified. Check current job listings and official sources.',
    hi: 'ये अनुमानित उदाहरण हैं, सत्यापित नहीं। वर्तमान नौकरी सूचियाँ और आधिकारिक स्रोत जाँचें।',
  },

  // Settings Page
  'settings.eyebrow': {
    en: 'Preferences & Accessibility',
    hi: 'पसंद और सुगम्यता',
  },
  'settings.title': {
    en: 'Accessibility',
    hi: 'सुगम्यता',
  },
  'settings.subtitle': {
    en: 'Customize theme, language, voice guidance, contrast, and device storage — everything is saved locally on this device.',
    hi: 'थीम, भाषा, वॉइस गाइडेंस, कॉन्ट्रास्ट और डिवाइस स्टोरेज चुनें — सब कुछ आपके डिवाइस पर सहेजा जाता है।',
  },
  'settings.appearance': { en: 'Appearance', hi: 'दिखावट' },
  'settings.themeMode': { en: 'Theme Mode', hi: 'थीम मोड' },
  'settings.theme.millennial.title': {
    en: 'Millennial Editorial Paper',
    hi: 'मिलेनियल एडिटोरियल पेपर',
  },
  'settings.theme.millennial.desc': {
    en: 'Warm paper ground (#f6f1e7), serif display type, calm contrast for long reading.',
    hi: 'गर्म कागज़ जैसी पृष्ठभूमि (#f6f1e7), शांत पठनीयता और लंबे अध्ययन के लिए अनुकूल।',
  },
  'settings.theme.genz.title': {
    en: 'Gen Z Dark Poster',
    hi: 'जेन ज़ी डार्क पोस्टर',
  },
  'settings.theme.genz.desc': {
    en: 'High-energy dark canvas (#0d0f15) with crisp poster shadows and vibrant accents.',
    hi: 'तेज़ डार्क कैनवास (#0d0f15), स्पष्ट पोस्टर छाया और आकर्षक रंग।',
  },
  'settings.multilingual': { en: 'Multilingual Support', hi: 'बहुभाषी सहायता' },
  'settings.preferredLanguage': { en: 'Preferred Language', hi: 'पसंदीदा भाषा' },
  'settings.preferredLanguageDesc': {
    en: 'Used across navigation labels, Sarthi AI replies, Speech-to-Text, and Voice Guidance.',
    hi: 'नेविगेशन, सारथी AI उत्तर, स्पीच-टू-टेक्स्ट और वॉइस गाइडेंस में उपयोग होती है।',
  },
  'settings.voiceEyebrow': { en: 'Voice & Inclusive Reading', hi: 'आवाज़ और सुगम पठन' },
  'settings.voiceTitle': {
    en: 'Voice Guidance & Accessibility',
    hi: 'वॉइस गाइडेंस और सुगम्यता',
  },
  'settings.voiceToggleTitle': {
    en: 'Voice Guidance & Page Read-Aloud',
    hi: 'वॉइस गाइडेंस और पेज पढ़कर सुनाना',
  },
  'settings.voiceToggleDesc': {
    en: 'Announces route transitions and shows the Read Page Aloud bar. Browser Speech Synthesis: {tts} · Microphone STT: {stt}.',
    hi: 'पेज बदलने की घोषणा करता है और पेज पढ़कर सुनाने की पट्टी दिखाता है। ब्राउज़र स्पीच (TTS): {tts} · माइक्रोफ़ोन (STT): {stt}।',
  },
  'settings.testVoice': { en: 'Test Voice', hi: 'आवाज़ जाँचें' },
  'settings.testVoicePhrase': {
    en: 'Namaste! Voice guidance is active on Swayam.',
    hi: 'नमस्ते! स्वयं पर वॉइस गाइडेंस सक्रिय है।',
  },
  'settings.highContrastTitle': { en: 'High Contrast Mode', hi: 'हाई कॉन्ट्रास्ट मोड' },
  'settings.highContrastDesc': {
    en: 'Sharpens borders and boosts text contrast for outdoor or low-vision screens.',
    hi: 'बाहरी रोशनी या कम दृष्टि के लिए किनारों और अक्षरों का कॉन्ट्रास्ट बढ़ाता है।',
  },
  'settings.dyslexiaTitle': {
    en: 'Dyslexia-Friendly Typography',
    hi: 'डिस्लेक्सिया-अनुकूल टाइपोग्राफ़ी',
  },
  'settings.dyslexiaDesc': {
    en: 'Increases letter spacing, word spacing, and line height across all pages.',
    hi: 'सभी पेजों पर अक्षरों, शब्दों और पंक्तियों के बीच की दूरी बढ़ाता है।',
  },
  'settings.reducedMotionTitle': { en: 'Reduced Motion', hi: 'कम गति (Reduced Motion)' },
  'settings.reducedMotionDesc': {
    en: 'Minimizes animations and transitions across cards and chalkboard steps.',
    hi: 'कार्ड और चॉकबोर्ड चरणों में एनीमेशन और ट्रांज़िशन कम करता है।',
  },
  'settings.textScaleTitle': { en: 'Text Size Scale', hi: 'टेक्स्ट आकार स्केल' },
  'settings.textScaleDesc': {
    en: 'Adjusts base text size from 90% to 135%.',
    hi: 'मुख्य टेक्स्ट का आकार 90% से 135% तक समायोजित करता है।',
  },
  'settings.textScaleAria': { en: 'Text size scale', hi: 'टेक्स्ट आकार स्केल' },
  'settings.privacyEyebrow': { en: 'Device Storage & Privacy', hi: 'डिवाइस स्टोरेज और गोपनीयता' },
  'settings.privacyTitle': {
    en: 'How Your Study Data & AI Requests Work',
    hi: 'आपका अध्ययन डेटा और AI अनुरोध कैसे काम करते हैं',
  },
  'settings.sentToAiTitle': {
    en: 'Sent to AI (Google Gemini)',
    hi: 'AI (Google Gemini) को क्या भेजा जाता है',
  },
  'settings.sentToAiPart1': {
    en: 'Only the question you type (plus up to 6 recent chat turns), selected chapter/skill context, Coach marks/goals when generating a plan, or a marksheet photo after your session consent. Requests go via',
    hi: 'केवल आपका लिखा प्रश्न (और पिछले 6 तक चैट संदेश), चुना गया अध्याय/कौशल संदर्भ, कोच योजना बनाते समय अंक/लक्ष्य, या आपकी सहमति के बाद मार्कशीट फ़ोटो। अनुरोध बिना किसी लॉगिन या खाते के',
  },
  'settings.sentToAiPart2': {
    en: 'to Google Gemini with no login or account. Marksheet photos are',
    hi: 'के माध्यम से Google Gemini को जाते हैं। मार्कशीट फ़ोटो हमारे सर्वर या इस ब्राउज़र में',
  },
  'settings.sentToAiBold': { en: 'never stored', hi: 'कभी सहेजी नहीं जातीं' },
  'settings.sentToAiPart3': { en: 'on our server or in this browser.', hi: '।' },
  'settings.storedLocallyTitle': {
    en: 'Stored Locally on This Device',
    hi: 'इस डिवाइस पर स्थानीय रूप से सहेजा गया डेटा',
  },
  'settings.storedLocallyPart1': { en: 'Saved in browser', hi: 'ब्राउज़र के' },
  'settings.storedLocallyPart2': {
    en: ': saved courses, completed lessons, notes, bookmarks, quiz scores, cached chapter packs, Mistakes Notebook, Coach profile/plan, Skill Mentor plans, Planner tasks, Sarthi chat history, Helper count, and theme/language/accessibility settings. Marksheet upload consent lives in',
    hi: ' में सहेजा जाता है: चुने गए कोर्स, पूरे किए गए पाठ, नोट्स, बुकमार्क, क्विज़ स्कोर, कैश किए गए अध्याय पैक, मिस्टेक्स नोटबुक, कोच प्रोफ़ाइल/योजना, स्किल मेंटर योजनाएँ, प्लानर कार्य, सारथी चैट इतिहास, हेल्पर गिनती, और थीम/भाषा/सुगम्यता सेटिंग्स। मार्कशीट अपलोड सहमति केवल वर्तमान टैब के लिए',
  },
  'settings.storedLocallyPart3': { en: 'for the current tab only.', hi: 'में रहती है।' },
  'settings.resetHeading': {
    en: 'Reset All Learning Progress',
    hi: 'सारी अध्ययन प्रगति रीसेट करें',
  },
  'settings.resetStats': {
    en: 'Currently storing {records} local records ({courses} courses, {lessons} completed lessons, {badges} badges). Theme, language, and accessibility settings stay untouched.',
    hi: 'अभी {records} स्थानीय रिकॉर्ड सहेजे हैं ({courses} कोर्स, {lessons} पूरे पाठ, {badges} बैज)। थीम, भाषा और सुगम्यता सेटिंग्स सुरक्षित रहेंगी।',
  },
  'settings.resetButton': {
    en: 'Clear everything on this device',
    hi: 'इस डिवाइस से सब कुछ साफ़ करें',
  },
  'settings.resetConfirmTitle': {
    en: 'Are you sure you want to clear all learning progress?',
    hi: 'क्या आप वाकई सारी अध्ययन प्रगति हटाना चाहते हैं?',
  },
  'settings.resetConfirmDesc': {
    en: 'This removes saved courses, lesson notes, quiz scores, coach plans, mentor progress, planner tasks, and Sarthi chat history from this device.',
    hi: 'इससे इस डिवाइस से कोर्स प्रगति, पाठ नोट्स, क्विज़ स्कोर, कोच योजनाएँ, मेंटर प्रगति, प्लानर कार्य और सारथी चैट इतिहास हट जाएगा।',
  },
  'settings.resetConfirmBtn': { en: 'Yes, Reset Progress', hi: 'हाँ, प्रगति रीसेट करें' },
  'settings.resetDone': {
    en: 'All learning progress has been cleared from this device.',
    hi: 'इस डिवाइस से सारी अध्ययन प्रगति साफ़ कर दी गई है।',
  },

  // My Class Page
  'myClass.kicker': {
    en: 'NCERT & Board Study Hub · Classes 8–12',
    hi: 'NCERT और बोर्ड अध्ययन केंद्र · कक्षा 8–12',
  },
  'myClass.dayStreak': { en: '{count}-day streak', hi: '{count}-दिन की स्ट्रीक' },
  'myClass.badgesEarned': { en: '{count} badges earned', hi: '{count} बैज अर्जित' },
  'myClass.examPlanner': { en: 'Exam Planner', hi: 'परीक्षा प्लानर' },
  'myClass.portalTitle': { en: 'My Class {level} Portal', hi: 'मेरी कक्षा {level} पोर्टल' },
  'myClass.portalSubtitle': {
    en: 'Curated YouTube lessons, revision notes, chapter quizzes, and instant Sarthi doubt solving.',
    hi: 'चुने हुए YouTube पाठ, रिवीज़न नोट्स, अध्याय क्विज़ और सारथी से तुरंत शंका समाधान।',
  },
  'myClass.selectClassAria': { en: 'Select class level', hi: 'कक्षा चुनें' },
  'myClass.popular': { en: 'Popular', hi: 'लोकप्रिय' },
  'myClass.questionOfDay': {
    en: 'Class {level} Question of the Day',
    hi: 'कक्षा {level} का आज का प्रश्न',
  },
  'myClass.dailyCorrect': {
    en: 'Correct! Streak updated to {count} day(s).',
    hi: 'सही उत्तर! आपकी स्ट्रीक {count} दिन की हो गई।',
  },
  'myClass.dailyIncorrect': {
    en: 'Incorrect — added to your Mistakes Notebook for review.',
    hi: 'गलत उत्तर — पुनरावलोकन के लिए आपकी मिस्टेक्स नोटबुक में जोड़ा गया।',
  },
  'myClass.subjectBadges': {
    en: 'Class {level} Subject Badges (Pass any chapter quiz at 60%+ to unlock)',
    hi: 'कक्षा {level} विषय बैज (अनलॉक करने के लिए किसी अध्याय क्विज़ में 60%+ अंक पाएँ)',
  },
  'myClass.passedCount': {
    en: '{subject}: {passed}/{total} passed',
    hi: '{subject}: {passed}/{total} उत्तीर्ण',
  },
  'myClass.hidePrintableTest': { en: 'Hide Printable Test', hi: 'प्रिंटेबल टेस्ट छिपाएँ' },
  'myClass.openPrintableTest': {
    en: 'Open Printable Practice Test',
    hi: 'प्रिंटेबल अभ्यास टेस्ट खोलें',
  },
  'myClass.earnBadgesUnlock': {
    en: 'Earn {count} more badge(s) to unlock Printable Practice Test',
    hi: 'प्रिंटेबल अभ्यास टेस्ट खोलने के लिए {count} और बैज अर्जित करें',
  },
  'myClass.printableTitle': {
    en: 'Class {level} Printable Practice Test',
    hi: 'कक्षा {level} प्रिंटेबल अभ्यास टेस्ट',
  },
  'myClass.printableDesc': {
    en: 'Unlocked with {count} badges · Print or save as PDF for offline revision',
    hi: '{count} बैज से अनलॉक · ऑफ़लाइन अभ्यास के लिए प्रिंट करें या PDF सहेजें',
  },
  'myClass.printTestSheet': { en: 'Print Test Sheet', hi: 'टेस्ट शीट प्रिंट करें' },
  'myClass.subjectsAria': { en: 'Subjects', hi: 'विषय' },
  'myClass.chaptersHeading': {
    en: 'Class {level} {subject} Chapters',
    hi: 'कक्षा {level} {subject} के अध्याय',
  },
  'myClass.chapterMeta': {
    en: 'Class {level} · {subject} · Chapter {num}',
    hi: 'कक्षा {level} · {subject} · अध्याय {num}',
  },
  'myClass.oneShot': { en: 'One Shot', hi: 'वन शॉट' },
  'myClass.bestQuiz': {
    en: 'Best Quiz: {best}/{total}',
    hi: 'सर्वश्रेष्ठ क्विज़: {best}/{total}',
  },
  'myClass.hideAskAi': { en: 'Hide Ask AI', hi: 'AI पैनल छिपाएँ' },
  'myClass.askAi': { en: 'Ask AI', hi: 'AI से पूछें' },
  'myClass.fullSarthiTutor': { en: 'Full Sarthi Tutor', hi: 'पूर्ण सारथी ट्यूटर' },
  'myClass.switchVideoAria': { en: 'Switch chapter video', hi: 'अध्याय वीडियो बदलें' },
  'myClass.videoN': { en: 'Video {n}', hi: 'वीडियो {n}' },
  'myClass.noVideoDesc': {
    en: 'Use the revision notes, Ask AI tutor, and practice quiz below to master this chapter.',
    hi: 'इस अध्याय को समझने के लिए नीचे दिए रिवीज़न नोट्स, Ask AI ट्यूटर और अभ्यास क्विज़ का उपयोग करें।',
  },
  'myClass.askAiHeading': {
    en: 'Ask AI · Class {level} {subject} Ch. {num}',
    hi: 'AI से पूछें · कक्षा {level} {subject} अध्याय {num}',
  },
  'myClass.geminiReady': { en: 'Gemini AI Ready', hi: 'Gemini AI तैयार' },
  'myClass.offlineGuideMode': { en: 'Offline Guide Mode', hi: 'ऑफ़लाइन गाइड मोड' },
  'myClass.boardMode': { en: 'Board mode', hi: 'बोर्ड मोड' },
  'myClass.clearChatAria': { en: 'Clear AI chat', hi: 'AI चैट साफ़ करें' },
  'myClass.closeAiAria': { en: 'Close Ask AI panel', hi: 'Ask AI पैनल बंद करें' },
  'myClass.quickExplain': {
    en: 'Explain this lecture simply',
    hi: 'इस पाठ को सरल भाषा में समझाएँ',
  },
  'myClass.quickFormulas': {
    en: 'Summarize key formulas',
    hi: 'मुख्य सूत्र संक्षेप में बताएँ',
  },
  'myClass.quickNumerical': {
    en: 'Solve a numerical on Chalkboard',
    hi: 'चॉकबोर्ड पर एक संख्यात्मक प्रश्न हल करें',
  },
  'myClass.emptyAiPart1': {
    en: 'Ask any doubt about',
    hi: 'इस अध्याय के बारे में कोई भी प्रश्न पूछें:',
  },
  'myClass.emptyAiPart2': {
    en: ', switch on',
    hi: ', चरण-दर-चरण चॉकबोर्ड हल के लिए',
  },
  'myClass.emptyAiPart3': {
    en: 'for animated step-by-step Chalkboard numericals, or tap a quick prompt above.',
    hi: 'चालू करें, या ऊपर दिए त्वरित प्रॉम्प्ट चुनें।',
  },
  'myClass.offlineStudyGuide': { en: 'Offline Study Guide', hi: 'ऑफ़लाइन अध्ययन गाइड' },
  'myClass.geminiAi': { en: 'Gemini AI', hi: 'Gemini AI' },
  'myClass.readAloud': { en: 'Read aloud', hi: 'पढ़कर सुनाएँ' },
  'myClass.chalkboardFor': {
    en: 'Step-by-step Chalkboard solution for {title}:',
    hi: '{title} के लिए चरण-दर-चरण चॉकबोर्ड हल:',
  },
  'myClass.chalkboardTitle': { en: 'Chalkboard · Ch. {num}', hi: 'चॉकबोर्ड · अध्याय {num}' },
  'myClass.browseNotesLink': {
    en: 'Browse Class 8–12 Notes in My Class →',
    hi: 'माई क्लास में कक्षा 8–12 के नोट्स देखें →',
  },
  'myClass.loadingBoard': {
    en: 'Gemini is preparing your step-by-step Chalkboard...',
    hi: 'Gemini आपका चरण-दर-चरण चॉकबोर्ड तैयार कर रहा है...',
  },
  'myClass.loadingThink': { en: 'Gemini is thinking...', hi: 'Gemini सोच रहा है...' },
  'myClass.inputBoardPlaceholder': {
    en: 'Enter a {subject} numerical for Chalkboard...',
    hi: 'चॉकबोर्ड के लिए {subject} का प्रश्न लिखें...',
  },
  'myClass.inputDoubtPlaceholder': {
    en: 'Ask a doubt on {title}...',
    hi: '{title} पर अपनी शंका लिखें...',
  },
  'myClass.stopVoiceAria': { en: 'Stop voice input', hi: 'वॉइस इनपुट रोकें' },
  'myClass.askVoiceAria': { en: 'Ask with voice', hi: 'बोलकर पूछें' },
  'myClass.notesHeading': {
    en: 'Chapter Summary & Revision Notes',
    hi: 'अध्याय सारांश और रिवीज़न नोट्स',
  },
  'myClass.askExplainNotes': {
    en: 'Ask AI to explain notes',
    hi: 'नोट्स AI से समझें',
  },
  'myClass.refreshNotesQuiz': {
    en: 'Refresh Notes & Quiz',
    hi: 'नोट्स व क्विज़ रीफ़्रेश करें',
  },
  'myClass.buildingPack': {
    en: 'Building revision pack for {title}...',
    hi: '{title} के लिए रिवीज़न पैक तैयार हो रहा है...',
  },
  'myClass.offlinePackBanner': {
    en: 'Loaded smart offline study pack.',
    hi: 'स्मार्ट ऑफ़लाइन अध्ययन पैक लोड हुआ।',
  },
  'myClass.aiUnavailableTitle': {
    en: "Sarthi's AI is unavailable right now.",
    hi: 'सारथी का AI अभी उपलब्ध नहीं है।',
  },
  'myClass.aiUnavailableNotesDesc': {
    en: 'AI-generated revision notes and quizzes are unavailable for this chapter while offline. Curated videos above and chapters with built-in packs work offline.',
    hi: 'ऑफ़लाइन रहने पर इस अध्याय के लिए AI द्वारा नए नोट्स और क्विज़ नहीं बन सकते। ऊपर के वीडियो और अंतर्निर्मित पैक वाले अध्याय ऑफ़लाइन उपलब्ध हैं।',
  },
  'myClass.tryGeneratingAgain': { en: 'Try Generating Again', hi: 'फिर से बनाएँ' },
  'myClass.chapterPracticeQuiz': {
    en: 'Chapter Practice Quiz',
    hi: 'अध्याय अभ्यास क्विज़',
  },
  'myClass.bestScore': {
    en: 'Best: {best}/{total} ({pct}%)',
    hi: 'सर्वश्रेष्ठ: {best}/{total} ({pct}%)',
  },
  'myClass.passPrompt': {
    en: 'Score 60% or higher to pass this chapter and unlock your {subject} badge.',
    hi: 'इस अध्याय को उत्तीर्ण करने और अपना {subject} बैज खोलने के लिए 60% या अधिक अंक पाएँ।',
  },
  'myClass.generateFreshQuiz': {
    en: 'Generate Fresh Quiz with AI',
    hi: 'AI से नया क्विज़ बनाएँ',
  },
  'myClass.hideQuiz': { en: 'Hide Quiz', hi: 'क्विज़ छिपाएँ' },
  'myClass.takeQuiz': { en: 'Take Quiz', hi: 'क्विज़ दें' },
  'myClass.askExplainQuestion': { en: 'Ask AI to explain', hi: 'AI से समझाएँ' },
  'myClass.submitChapterQuiz': {
    en: 'Submit Chapter Quiz',
    hi: 'अध्याय क्विज़ जमा करें',
  },
  'myClass.retakeQuiz': { en: 'Retake Quiz', hi: 'क्विज़ फिर से दें' },
  'myClass.reviewMistakesLink': {
    en: 'Review mistakes in My Learning →',
    hi: 'माई लर्निंग में गलतियाँ दोहराएँ →',
  },

  // Sarthi Tutor Page
  'tutor.kicker': { en: 'Class 8–12 Subject Tutor', hi: 'कक्षा 8–12 विषय ट्यूटर' },
  'tutor.title': {
    en: 'Sarthi AI Tutor & Chalkboard',
    hi: 'सारथी AI ट्यूटर और चॉकबोर्ड',
  },
  'tutor.subtitle': {
    en: 'Pick your class, subject, and NCERT chapter. Ask doubts by text or voice, watch numericals animated step-by-step on the green chalkboard, and practise chapter quizzes.',
    hi: 'अपनी कक्षा, विषय और NCERT अध्याय चुनें। लिखकर या बोलकर प्रश्न पूछें, हरे चॉकबोर्ड पर चरण-दर-चरण हल देखें और अध्याय क्विज़ का अभ्यास करें।',
  },
  'tutor.languageLabel': { en: 'Tutor language', hi: 'ट्यूटर की भाषा' },
  'tutor.liveReady': { en: 'Live Gemini AI Ready', hi: 'लाइव Gemini AI तैयार' },
  'tutor.offlineGuide': { en: 'Smart Offline Guide', hi: 'स्मार्ट ऑफ़लाइन गाइड' },
  'tutor.selectorAria': { en: 'Curriculum selector', hi: 'पाठ्यक्रम चयन' },
  'tutor.classPrefix': { en: 'Class:', hi: 'कक्षा:' },
  'tutor.starter': { en: 'Starter', hi: 'शुरुआती' },
  'tutor.chaptersCount': { en: '{subject} ({count} chapters)', hi: '{subject} ({count} अध्याय)' },
  'tutor.chapterLabel': { en: 'Chapter', hi: 'अध्याय' },
  'tutor.activeLabel': { en: 'Active:', hi: 'चयनित:' },
  'tutor.openInClassHub': { en: 'Open in Class Hub →', hi: 'क्लास हब में खोलें →' },
  'tutor.tabTutorBoard': { en: 'AI Tutor & Board', hi: 'AI ट्यूटर और बोर्ड' },
  'tutor.tabChapterQuiz': { en: 'Chapter Quiz', hi: 'अध्याय क्विज़' },
  'tutor.workspaceAria': { en: 'Sarthi Tutor workspace', hi: 'सारथी ट्यूटर कार्यक्षेत्र' },
  'tutor.sampleHeading': {
    en: 'Try Animated Chalkboard in 1 Click',
    hi: '1 क्लिक में एनिमेटेड चॉकबोर्ड देखें',
  },
  'tutor.workedProblems': { en: '{count} worked problems', hi: '{count} हल किए प्रश्न' },
  'tutor.watchSample': { en: 'Watch →', hi: 'देखें →' },
  'tutor.starterPrompts': { en: 'Chapter Starter Prompts', hi: 'अध्याय के त्वरित प्रश्न' },
  'tutor.starterExplain': {
    en: 'Explain the core concept of "{title}" with an everyday Indian example.',
    hi: '"{title}" की मुख्य अवधारणा को एक सरल भारतीय उदाहरण से समझाएँ।',
  },
  'tutor.starterNumerical': {
    en: 'Give a step-by-step solved numerical or worked example from "{title}".',
    hi: '"{title}" का एक चरण-दर-चरण हल किया गया संख्यात्मक प्रश्न या उदाहरण दें।',
  },
  'tutor.starterMistakes': {
    en: 'What are the top 3 exam mistakes students make in Class {level} {subject} — {title}?',
    hi: 'कक्षा {level} {subject} — {title} में विद्यार्थी परीक्षा में कौन-सी 3 प्रमुख गलतियाँ करते हैं?',
  },
  'tutor.starterSummary': {
    en: 'Summarize "{title}" in 5 quick revision bullet points.',
    hi: '"{title}" का 5 मुख्य बिंदुओं में त्वरित रिवीज़न सारांश दें।',
  },
  'tutor.askAnything': {
    en: 'Ask Sarthi anything about {target}',
    hi: '{target} के बारे में सारथी से कुछ भी पूछें',
  },
  'tutor.emptyHintPart1': {
    en: 'Numerical questions automatically open the animated Chalkboard. You can also toggle',
    hi: 'संख्यात्मक प्रश्नों के लिए एनिमेटेड चॉकबोर्ड अपने-आप खुलता है। आप किसी भी डेरिवेशन के लिए नीचे',
  },
  'tutor.emptyHintPart2': {
    en: 'below for any step-by-step derivation.',
    hi: 'भी चालू कर सकते हैं।',
  },
  'tutor.sarthiName': { en: 'Sarthi', hi: 'सारथी' },
  'tutor.offlineChip': { en: 'Offline guide', hi: 'ऑफ़लाइन गाइड' },
  'tutor.preparing': {
    en: 'Sarthi is preparing your explanation…',
    hi: 'सारथी आपका उत्तर तैयार कर रहा है…',
  },
  'tutor.forceBoard': {
    en: 'Force Chalkboard mode (step-by-step animation)',
    hi: 'चॉकबोर्ड मोड चालू रखें (चरण-दर-चरण एनीमेशन)',
  },
  'tutor.clearChat': { en: 'Clear chat', hi: 'चैट साफ़ करें' },
  'tutor.inputPlaceholder': {
    en: 'Ask a question on {target} or enter a numerical…',
    hi: '{target} पर प्रश्न लिखें या संख्यात्मक सवाल पूछें…',
  },
  'tutor.stopListening': { en: 'Stop listening', hi: 'सुनना बंद करें' },
  'tutor.askByVoice': { en: 'Ask by voice', hi: 'बोलकर पूछें' },
  'tutor.speakQuestion': { en: 'Speak your question', hi: 'अपना प्रश्न बोलें' },
  'tutor.askBtn': { en: 'Ask', hi: 'पूछें' },
  'tutor.practiceAsideAria': {
    en: 'Chapter practice quiz and revision notes',
    hi: 'अध्याय अभ्यास क्विज़ और रिवीज़न नोट्स',
  },
  'tutor.inlinePractice': { en: 'Inline Chapter Practice', hi: 'अध्याय त्वरित अभ्यास' },
  'tutor.refreshTitle': { en: 'Generate fresh questions', hi: 'नए प्रश्न बनाएँ' },
  'tutor.refreshBtn': { en: 'Refresh', hi: 'रीफ़्रेश' },
  'tutor.loadingPack': {
    en: 'Loading chapter notes and practice quiz…',
    hi: 'अध्याय नोट्स और अभ्यास क्विज़ लोड हो रहे हैं…',
  },
  'tutor.unavailableDesc': {
    en: 'Live quiz and study-pack generation for this chapter requires an AI connection. Chapters with built-in study packs and videos remain available offline in My Class.',
    hi: 'इस अध्याय के लिए लाइव क्विज़ और स्टडी पैक बनाने हेतु AI कनेक्शन ज़रूरी है। अंतर्निर्मित पैक और वीडियो वाले अध्याय माई क्लास में ऑफ़लाइन उपलब्ध हैं।',
  },
  'tutor.openClassNotes': { en: 'Open My Class Notes →', hi: 'माई क्लास नोट्स खोलें →' },
  'tutor.offlinePackNote': {
    en: 'Showing structured offline practice pack.',
    hi: 'ऑफ़लाइन अभ्यास पैक दिखाया जा रहा है।',
  },
  'tutor.quickRevisionNotes': {
    en: 'Quick Revision Notes ({count} sections)',
    hi: 'त्वरित रिवीज़न नोट्स ({count} भाग)',
  },
  'tutor.askExplainWrong': { en: 'Ask Sarthi to explain', hi: 'सारथी से समझाएँ' },
  'tutor.checkAnswers': {
    en: 'Check Answers ({answered}/{total})',
    hi: 'उत्तर जाँचें ({answered}/{total})',
  },
  'tutor.scoreSummary': { en: 'Score: {score} / {total}', hi: 'अंक: {score} / {total}' },
  'tutor.wrongSaved': {
    en: 'Wrong answers saved to your Mistakes Notebook.',
    hi: 'गलत उत्तर आपकी मिस्टेक्स नोटबुक में सहेजे गए।',
  },
  'tutor.retryQuiz': { en: 'Retry Quiz', hi: 'क्विज़ फिर से दें' },
  'tutor.sampleBoardLabel': {
    en: 'Class {level} {subject} · Sample Chalkboard',
    hi: 'कक्षा {level} {subject} · उदाहरण चॉकबोर्ड',
  },

  // Sarthi Chalkboard Component
  'chalkboard.defaultTitle': { en: 'Sarthi Chalkboard', hi: 'सारथी चॉकबोर्ड' },
  'chalkboard.givenPrefix': { en: 'Given:', hi: 'दिया गया:' },
  'chalkboard.formulaPrefix': { en: 'Formula:', hi: 'सूत्र:' },
  'chalkboard.answerPrefix': { en: 'Answer:', hi: 'उत्तर:' },
  'chalkboard.tipPrefix': { en: 'Exam Tip:', hi: 'परीक्षा टिप:' },
  'chalkboard.givenVoice': { en: 'Given values:', hi: 'दिए गए मान:' },
  'chalkboard.answerVoice': { en: 'Final answer is', hi: 'अंतिम उत्तर है' },
  'chalkboard.pause': { en: 'Pause', hi: 'रोकें' },
  'chalkboard.play': { en: 'Play', hi: 'चलाएँ' },
  'chalkboard.pauseAria': { en: 'Pause chalkboard', hi: 'चॉकबोर्ड रोकें' },
  'chalkboard.playAria': { en: 'Play chalkboard', hi: 'चॉकबोर्ड चलाएँ' },
  'chalkboard.restart': { en: 'Restart', hi: 'फिर से शुरू करें' },
  'chalkboard.restartAria': { en: 'Restart chalkboard', hi: 'चॉकबोर्ड फिर से शुरू करें' },
  'chalkboard.stepBack': { en: 'Step Back', hi: 'पिछला चरण' },
  'chalkboard.prevAria': { en: 'Previous step', hi: 'पिछला चरण' },
  'chalkboard.stepForward': { en: 'Step Forward', hi: 'अगला चरण' },
  'chalkboard.nextAria': { en: 'Next step', hi: 'अगला चरण' },
  'chalkboard.showAll': { en: 'Show All', hi: 'सभी दिखाएँ' },
  'chalkboard.showAllTitle': { en: 'Show all steps', hi: 'सभी चरण दिखाएँ' },
  'chalkboard.speedAria': { en: 'Playback speed', hi: 'प्लेबैक गति' },
  'chalkboard.muteAria': { en: 'Mute step voice', hi: 'चरण आवाज़ बंद करें' },
  'chalkboard.speakStepsAria': { en: 'Speak steps aloud', hi: 'चरण बोलकर सुनाएँ' },
  'chalkboard.autoSpeakOn': { en: 'Auto-speak ON', hi: 'ऑटो-वॉइस चालू' },
  'chalkboard.autoSpeakOff': { en: 'Auto-speak steps', hi: 'चरण ऑटो-सुनाएँ' },
  'chalkboard.sarthiSays': { en: 'Sarthi says:', hi: 'सारथी कहता है:' },
  'chalkboard.speakStepAria': { en: 'Speak this step aloud', hi: 'यह चरण सुनें' },
  'chalkboard.speakStep': { en: 'Speak', hi: 'सुनें' },
  'chalkboard.stepAnnouncement': {
    en: 'Step {current} of {total}: {text}',
    hi: 'चरण {current} / {total}: {text}',
  },

  // Coach Page
  'coach.tab.overview': { en: 'Overview', hi: 'सारांश' },
  'coach.tab.subjects': { en: 'Subjects', hi: 'विषय' },
  'coach.tab.studyPlan': { en: 'Study Plan', hi: 'अध्ययन योजना' },
  'coach.tab.practice': { en: 'Practice', hi: 'अभ्यास' },
  'coach.tab.courses': { en: 'Courses', hi: 'कोर्स' },
  'coach.tab.career': { en: 'Career Roadmap', hi: 'करियर रोडमैप' },
  'coach.stage.c8': { en: 'Class 8', hi: 'कक्षा 8' },
  'coach.stage.c9': { en: 'Class 9', hi: 'कक्षा 9' },
  'coach.stage.c10': { en: 'Class 10 (Board)', hi: 'कक्षा 10 (बोर्ड)' },
  'coach.stage.c11': { en: 'Class 11', hi: 'कक्षा 11' },
  'coach.stage.c12': { en: 'Class 12 (Board)', hi: 'कक्षा 12 (बोर्ड)' },
  'coach.stage.college': { en: 'College Student', hi: 'कॉलेज विद्यार्थी' },
  'coach.stage.career': { en: 'Skill & Career Learner', hi: 'कौशल और करियर शिक्षार्थी' },
  'coach.extractSuccess': {
    en: 'Extracted {count} subjects from your marksheet! Review or tweak any row below.',
    hi: 'आपकी मार्कशीट से {count} विषय निकाले गए! नीचे किसी भी पंक्ति की जाँच या बदलाव करें।',
  },
  'coach.extractUnavailable': {
    en: 'Marksheet OCR is unavailable right now. Your marks table was kept unchanged — please enter or adjust your marks manually below.',
    hi: 'मार्कशीट OCR अभी उपलब्ध नहीं है। आपकी अंक तालिका बदली नहीं गई है — कृपया नीचे अपने अंक स्वयं दर्ज करें।',
  },
  'coach.plannerAdded': {
    en: 'Weekly tasks added to your Study Planner!',
    hi: 'साप्ताहिक कार्य आपके स्टडी प्लानर में जोड़ दिए गए!',
  },
  'coach.kicker': { en: 'Zero Login · Saved Locally', hi: 'बिना लॉगिन · डिवाइस पर सुरक्षित' },
  'coach.title': {
    en: 'AI Student Study & Career Coach',
    hi: 'AI छात्र अध्ययन और करियर कोच',
  },
  'coach.subtitle': {
    en: 'Build a personalized weekly timetable, diagnose strong vs focus subjects from your marksheet or manual scores, and map an educational roadmap.',
    hi: 'अपनी मार्कशीट या अंकों के आधार पर साप्ताहिक समय-सारणी बनाएँ, मजबूत और कमज़ोर विषयों की पहचान करें और अध्ययन रोडमैप तैयार करें।',
  },
  'coach.visionReady': { en: 'Gemini Vision + Coach Ready', hi: 'Gemini विज़न + कोच तैयार' },
  'coach.offlineTemplateChip': { en: 'Offline Template Mode', hi: 'ऑफ़लाइन टेम्पलेट मोड' },
  'coach.backToPlan': { en: 'Back to My Plan', hi: 'मेरी योजना पर लौटें' },
  'coach.updateProfile': {
    en: 'Update Profile / Retake Wizard',
    hi: 'प्रोफ़ाइल बदलें / विज़ार्ड दोबारा भरें',
  },
  'coach.wizardAria': { en: 'Coach setup wizard', hi: 'कोच सेटअप विज़ार्ड' },
  'coach.step1Label': { en: '1. Class & Goal', hi: '1. कक्षा और लक्ष्य' },
  'coach.step2Label': { en: '2. Marksheet / Scores', hi: '2. मार्कशीट / अंक' },
  'coach.step3Label': { en: '3. Language & Weak Topics', hi: '3. भाषा और कमज़ोर विषय' },
  'coach.step1Title': { en: 'Who are we planning for?', hi: 'हम किसके लिए योजना बना रहे हैं?' },
  'coach.step1Desc': {
    en: 'Select your current class or learning stage, target goal, and daily study time.',
    hi: 'अपनी वर्तमान कक्षा या चरण, लक्ष्य और दैनिक अध्ययन समय चुनें।',
  },
  'coach.classStage': { en: 'Class / Stage', hi: 'कक्षा / चरण' },
  'coach.streamLabel': { en: 'Stream / Track (optional)', hi: 'स्ट्रीम / ट्रैक (वैकल्पिक)' },
  'coach.streamPlaceholder': {
    en: 'e.g. Science (PCM/PCB), Commerce, Arts, Tech',
    hi: 'जैसे: विज्ञान (PCM/PCB), कॉमर्स, आर्ट्स, टेक',
  },
  'coach.dailyHours': {
    en: 'Daily Study Hours Available: {hours} hrs/day',
    hi: 'प्रतिदिन उपलब्ध अध्ययन समय: {hours} घंटे/दिन',
  },
  'coach.goalLabel': { en: 'Target Goal or Exam', hi: 'लक्ष्य या परीक्षा' },
  'coach.goalPlaceholder': {
    en: 'e.g. Score 90% in Class 10 Boards, learn Python + Maths',
    hi: 'जैसे: कक्षा 10 बोर्ड में 90% अंक, Python + गणित सीखना',
  },
  'coach.nextMarks': { en: 'Next: Subject Marks', hi: 'आगे: विषय अंक' },
  'coach.step2Title': {
    en: 'Upload Marksheet or Enter Subject Scores',
    hi: 'मार्कशीट अपलोड करें या विषय अंक दर्ज करें',
  },
  'coach.step2Desc': {
    en: 'Upload a photo of your report card for AI extraction (Gemini Vision when configured), or edit/add your subject marks directly.',
    hi: 'AI से अंक निकालने के लिए रिपोर्ट कार्ड की फ़ोटो अपलोड करें (जब Gemini Vision सक्रिय हो), या नीचे सीधे अंक दर्ज/संपादित करें।',
  },
  'coach.ocrCardTitle': {
    en: 'Marksheet Photo Scan (Sent to Gemini only · Image never stored)',
    hi: 'मार्कशीट फ़ोटो स्कैन (केवल Gemini को भेजा जाता है · फ़ोटो कभी सहेजी नहीं जाती)',
  },
  'coach.ocrCardDesc': {
    en: 'Supports JPG, PNG, WebP. Populates the editable marks table below; only extracted marks can be saved.',
    hi: 'JPG, PNG, WebP समर्थित। नीचे संपादन योग्य अंक तालिका भरता है; केवल निकाले गए अंक सहेजे जा सकते हैं।',
  },
  'coach.ocrConsentRecorded': {
    en: 'Session upload consent recorded · Photos are discarded immediately after extraction.',
    hi: 'सत्र अपलोड सहमति दर्ज है · अंक निकालने के तुरंत बाद फ़ोटो हटा दी जाती है।',
  },
  'coach.scanning': { en: 'Scanning…', hi: 'स्कैन हो रहा है…' },
  'coach.uploadMarksheet': { en: 'Upload Marksheet', hi: 'मार्कशीट अपलोड करें' },
  'coach.ocrConsentAria': {
    en: 'Marksheet photo scan consent',
    hi: 'मार्कशीट फ़ोटो स्कैन सहमति',
  },
  'coach.ocrConsentHeading': {
    en: 'Permission needed before uploading your marksheet photo',
    hi: 'मार्कशीट फ़ोटो अपलोड करने से पहले अनुमति आवश्यक है',
  },
  'coach.ocrWhatLabel': { en: 'What is sent:', hi: 'क्या भेजा जाता है:' },
  'coach.ocrWhatText': {
    en: 'The resized photo you choose, solely to read your subject names and marks.',
    hi: 'आपके द्वारा चुनी गई रीसाइज़ की गई फ़ोटो, केवल विषय नाम और अंक पढ़ने के लिए।',
  },
  'coach.ocrWhereLabel': { en: 'Where it goes:', hi: 'कहाँ जाता है:' },
  'coach.ocrWherePart1': { en: 'Sent to Google Gemini through our', hi: 'हमारे' },
  'coach.ocrWherePart2': {
    en: 'server.',
    hi: 'सर्वर के माध्यम से Google Gemini को भेजा जाता है।',
  },
  'coach.ocrNoStoreLabel': { en: 'We do not store the image:', hi: 'हम फ़ोटो सहेजते नहीं हैं:' },
  'coach.ocrNoStorePart1': {
    en: 'Neither our server nor this browser saves the image (not in state or',
    hi: 'न हमारा सर्वर और न ही यह ब्राउज़र फ़ोटो सहेजता है (स्टेट या',
  },
  'coach.ocrNoStorePart2': {
    en: '). Only the extracted marks table may be saved with your plan.',
    hi: 'में नहीं)। केवल निकाली गई अंक तालिका आपकी योजना के साथ सहेजी जा सकती है।',
  },
  'coach.ocrSessionNote': {
    en: 'Asked once per browser session. You can also type marks manually below without uploading any photo.',
    hi: 'प्रति ब्राउज़र सत्र एक बार पूछा जाता है। आप बिना फ़ोटो अपलोड किए नीचे सीधे अंक भी लिख सकते हैं।',
  },
  'coach.ocrAcceptBtn': {
    en: 'I Understand — Choose Photo',
    hi: 'मैं समझता/समझती हूँ — फ़ोटो चुनें',
  },
  'coach.ocrDeclineBtn': {
    en: 'Cancel — Enter Manually',
    hi: 'रद्द करें — स्वयं अंक लिखें',
  },
  'coach.colSubject': { en: 'Subject', hi: 'विषय' },
  'coach.colScored': { en: 'Scored', hi: 'प्राप्तांक' },
  'coach.colMax': { en: 'Max', hi: 'पूर्णांक' },
  'coach.subjectNAria': { en: 'Subject {n}', hi: 'विषय {n}' },
  'coach.subjectPlaceholder': { en: 'Subject name', hi: 'विषय का नाम' },
  'coach.scoredNAria': { en: 'Scored marks {n}', hi: 'प्राप्तांक {n}' },
  'coach.maxNAria': { en: 'Max marks {n}', hi: 'पूर्णांक {n}' },
  'coach.removeSubjectAria': { en: 'Remove {subject}', hi: '{subject} हटाएँ' },
  'coach.addSubject': { en: 'Add another subject', hi: 'एक और विषय जोड़ें' },
  'coach.nextLanguageTopics': { en: 'Next: Language & Topics', hi: 'आगे: भाषा और विषय' },
  'coach.step3Title': { en: 'Language & Focus Topics', hi: 'भाषा और ध्यान देने योग्य विषय' },
  'coach.step3Desc': {
    en: 'Pick the language you want your coach plan in and select topics that need extra attention.',
    hi: 'कोच योजना की भाषा चुनें और उन विषयों को चुनें जिन पर अधिक ध्यान देना है।',
  },
  'coach.preferredLanguage': { en: 'Preferred Language', hi: 'पसंदीदा भाषा' },
  'coach.courseMode': { en: 'Course Mode', hi: 'कोर्स मोड' },
  'coach.modeOnline': { en: 'Online Self-Paced', hi: 'ऑनलाइन स्व-अध्ययन' },
  'coach.modeHybrid': { en: 'Hybrid', hi: 'हाइब्रिड' },
  'coach.modeOffline': { en: 'Offline / Classroom', hi: 'ऑफ़लाइन / कक्षा' },
  'coach.modeAny': { en: 'Any Mode', hi: 'कोई भी मोड' },
  'coach.courseFilter': { en: 'Course Filter', hi: 'कोर्स फ़िल्टर' },
  'coach.budgetFree': { en: '100% Free Courses Only', hi: 'केवल 100% मुफ़्त कोर्स' },
  'coach.budgetAny': { en: 'Show All Courses', hi: 'सभी कोर्स दिखाएँ' },
  'coach.weakTopicsLabel': { en: 'Weak Topics / Skill Interests', hi: 'कमज़ोर विषय / कौशल रुचियाँ' },
  'coach.customTopicPlaceholder': {
    en: 'Add another weak topic or interest…',
    hi: 'कोई अन्य कमज़ोर विषय या रुचि जोड़ें…',
  },
  'coach.buildingPlan': { en: 'Building Your Plan…', hi: 'आपकी योजना बन रही है…' },
  'coach.generatePlan': { en: 'Generate AI Coach Plan', hi: 'AI कोच योजना बनाएँ' },
  'coach.offlineTemplateBannerTitle': {
    en: 'Offline template, not personalized by AI',
    hi: 'ऑफ़लाइन टेम्पलेट, AI द्वारा व्यक्तिगत नहीं',
  },
  'coach.offlineTemplateBannerDesc': {
    en: 'Calculated from your entered marks using a standard study template.',
    hi: 'आपके दर्ज अंकों के आधार पर मानक अध्ययन टेम्पलेट से तैयार।',
  },
  'coach.openSettingsLink': { en: 'Open Settings →', hi: 'सेटिंग्स खोलें →' },
  'coach.sectionsAria': { en: 'Coach workspace sections', hi: 'कोच कार्यक्षेत्र अनुभाग' },
  'coach.snapshotLabel': { en: 'Coach Snapshot · {level}', hi: 'कोच सारांश · {level}' },
  'coach.blueprintHeading': {
    en: 'Your Personalized Study Blueprint',
    hi: 'आपका व्यक्तिगत अध्ययन खाका',
  },
  'coach.academicScore': { en: 'Academic Score', hi: 'शैक्षणिक स्कोर' },
  'coach.skillTrack': { en: 'Skill Track', hi: 'कौशल ट्रैक' },
  'coach.acrossSubjects': {
    en: 'Across {count} evaluated subjects',
    hi: '{count} मूल्यांकित विषयों के आधार पर',
  },
  'coach.topStrengths': { en: 'Top Strengths', hi: 'प्रमुख मजबूत पक्ष' },
  'coach.priorityActions': { en: 'Priority Next Actions', hi: 'प्रमुख अगले कदम' },
  'coach.timeManagement': { en: 'Time Management Habits', hi: 'समय प्रबंधन की आदतें' },
  'coach.bandStrong': { en: 'Strong', hi: 'मज़बूत' },
  'coach.bandSteady': { en: 'Steady', hi: 'संतुलित' },
  'coach.bandFocus': { en: 'Focus Needed', hi: 'ध्यान आवश्यक' },
  'coach.scoreLine': { en: 'Score: {scored} / {max}', hi: 'अंक: {scored} / {max}' },
  'coach.askSarthiArrow': { en: 'Ask Sarthi →', hi: 'सारथी से पूछें →' },
  'coach.priorityFocusAreas': { en: 'Priority Focus Areas', hi: 'प्राथमिक ध्यान क्षेत्र' },
  'coach.firstStep': { en: 'First step:', hi: 'पहला कदम:' },
  'coach.weeklyRoutineEyebrow': {
    en: 'Weekly Routine · Saved on Device',
    hi: 'साप्ताहिक दिनचर्या · डिवाइस पर सुरक्षित',
  },
  'coach.weeklyChecklistHeading': {
    en: '7-Day Study Checklist ({done}/{total} done)',
    hi: '7-दिन अध्ययन चेकलिस्ट ({done}/{total} पूर्ण)',
  },
  'coach.addWeekPlanner': {
    en: 'Add Week to Exam Planner',
    hi: 'सप्ताह को परीक्षा प्लानर में जोड़ें',
  },
  'coach.openPlannerLink': { en: 'Open Planner →', hi: 'प्लानर खोलें →' },
  'coach.classChaptersKicker': { en: 'Class {level} Chapters', hi: 'कक्षा {level} अध्याय' },
  'coach.recommendedChapters': {
    en: 'Recommended Chapters to Practise',
    hi: 'अभ्यास के लिए अनुशंसित अध्याय',
  },
  'coach.allChaptersLink': { en: 'All Chapters →', hi: 'सभी अध्याय →' },
  'coach.tutorAndQuiz': { en: 'Tutor & Quiz', hi: 'ट्यूटर व क्विज़' },
  'coach.notesAndVideo': { en: 'Notes & Video', hi: 'नोट्स व वीडियो' },
  'coach.quickStudyDrill': { en: 'Quick Study Drill', hi: 'त्वरित अध्ययन अभ्यास' },
  'coach.checkInQuiz': { en: 'Coach Check-In Quiz', hi: 'कोच चेक-इन क्विज़' },
  'coach.matchedCatalog': { en: 'Matched From स्वYAM Catalog', hi: 'स्वYAM कैटलॉग से मिलान' },
  'coach.alignedCourses': {
    en: 'Courses Aligned With Your Plan',
    hi: 'आपकी योजना के अनुरूप कोर्स',
  },
  'coach.browseAll40': { en: 'Browse all 40 courses →', hi: 'सभी 40 कोर्स देखें →' },
  'coach.syllabus': { en: 'Syllabus', hi: 'पाठ्यक्रम' },
  'coach.start': { en: 'Start', hi: 'शुरू करें' },
  'coach.trajectoryHeading': {
    en: 'Educational & Skill Trajectory',
    hi: 'शैक्षणिक और कौशल दिशा',
  },
  'coach.trajectoryDesc': {
    en: 'Explore long-term learning tracks that match your current strengths and goals. Pick one track to start a self-paced skill roadmap with Skill Mentor.',
    hi: 'अपनी वर्तमान क्षमताओं और लक्ष्यों से मेल खाने वाले दीर्घकालिक अध्ययन पथ देखें। स्व-गति कौशल रोडमैप के लिए स्किल मेंटर चुनें।',
  },
  'coach.nextMilestone': { en: 'Next Learning Milestone', hi: 'अगला अध्ययन पड़ाव' },
  'coach.mentorPromptHeading': {
    en: 'Ready to practise a skill module-by-module?',
    hi: 'क्या आप मॉड्यूल-दर-मॉड्यूल कौशल अभ्यास के लिए तैयार हैं?',
  },
  'coach.mentorPromptDesc': {
    en: 'Open Self-Paced Skill Mentor for 22 guided roadmaps or enter any custom skill.',
    hi: '22 मार्गदर्शित रोडमैप के लिए सेल्फ-पेस्ड स्किल मेंटर खोलें या कोई भी कस्टम कौशल लिखें।',
  },
  'coach.openSkillMentor': { en: 'Open Skill Mentor', hi: 'स्किल मेंटर खोलें' },

  // Planner Page
  'planner.kicker': { en: 'Class 8–12 Exam Timetable', hi: 'कक्षा 8–12 परीक्षा समय-सारणी' },
  'planner.title': {
    en: 'Exam Study & Timetable Planner',
    hi: 'परीक्षा अध्ययन और समय-सारणी प्लानर',
  },
  'planner.subtitle': {
    en: 'Build a balanced daily study schedule around your exam countdown and weak chapters — saved privately on this device.',
    hi: 'अपनी परीक्षा उलटी गिनती और कमज़ोर अध्यायों के अनुसार संतुलित दैनिक समय-सारणी बनाएँ — सब कुछ केवल आपके डिवाइस पर सुरक्षित।',
  },
  'planner.openClassPortal': {
    en: 'Open Class 8–12 Portal',
    hi: 'कक्षा 8–12 पोर्टल खोलें',
  },
  'planner.countdownTitle': { en: 'Exam Countdown', hi: 'परीक्षा उलटी गिनती' },
  'planner.daysLeftSingular': { en: '{count} day left', hi: '{count} दिन शेष' },
  'planner.daysLeftPlural': { en: '{count} days left', hi: '{count} दिन शेष' },
  'planner.examDayToday': { en: 'Exam Day Today', hi: 'आज परीक्षा दिवस' },
  'planner.datePassed': { en: 'Date Passed', hi: 'तारीख बीत चुकी' },
  'planner.examNameLabel': { en: 'Target Exam Name', hi: 'लक्ष्य परीक्षा का नाम' },
  'planner.examDateLabel': { en: 'Target Exam Date', hi: 'लक्ष्य परीक्षा तिथि' },
  'planner.completed': { en: 'Completed', hi: 'पूर्ण' },
  'planner.studyTime': { en: 'Study Time', hi: 'अध्ययन समय' },
  'planner.doneTime': { en: 'Done Time', hi: 'पूर्ण समय' },
  'planner.overallCompletion': {
    en: 'Overall Timetable Completion',
    hi: 'समग्र समय-सारणी प्रगति',
  },
  'planner.generatorTitle': {
    en: 'Smart Class 8–12 Timetable Generator',
    hi: 'स्मार्ट कक्षा 8–12 समय-सारणी निर्माता',
  },
  'planner.generatorDesc': {
    en: 'Automatically schedules your weak (<60%) and unpassed chapters into daily 35–45 min blocks.',
    hi: 'आपके कमज़ोर (<60%) और शेष अध्यायों को अपने-आप 35–45 मिनट के दैनिक सत्रों में व्यवस्थित करता है।',
  },
  'planner.classSelectAria': {
    en: 'Class level for auto-build',
    hi: 'स्वचालित योजना के लिए कक्षा चुनें',
  },
  'planner.autoBuildBtn': {
    en: 'Auto-build plan from my weak/unpassed Class {level} chapters',
    hi: 'कक्षा {level} के कमज़ोर/शेष अध्यायों से योजना बनाएँ',
  },
  'planner.autoAllDone': {
    en: 'All chapters in Class {level} already have pending tasks or passing scores!',
    hi: 'कक्षा {level} के सभी अध्यायों के लिए कार्य पहले से जुड़े हैं या आप उत्तीर्ण हैं!',
  },
  'planner.autoAdded': {
    en: 'Added {count} study blocks across the next {days} days from your Class {level} weak & unpassed chapters.',
    hi: 'कक्षा {level} के कमज़ोर व शेष अध्यायों से अगले {days} दिनों के {count} अध्ययन सत्र जोड़े गए।',
  },
  'planner.addTaskTitle': { en: 'Add Study Task', hi: 'अध्ययन कार्य जोड़ें' },
  'planner.subjectSkillLabel': { en: 'Subject or Skill', hi: 'विषय या कौशल' },
  'planner.subjectSkillPlaceholder': {
    en: 'e.g., Class 8 Science, Maths, Python',
    hi: 'जैसे: कक्षा 8 विज्ञान, गणित, Python',
  },
  'planner.chapterTopicLabel': { en: 'Chapter or Topic', hi: 'अध्याय या विषय-बिंदु' },
  'planner.chapterTopicPlaceholder': {
    en: 'e.g., Linear Equations exercise 2.2',
    hi: 'जैसे: रैखिक समीकरण अभ्यास 2.2',
  },
  'planner.durationLabel': { en: 'Duration (mins)', hi: 'अवधि (मिनट)' },
  'planner.priorityLabel': { en: 'Priority', hi: 'प्राथमिकता' },
  'planner.priority.high': { en: 'High', hi: 'उच्च' },
  'planner.priority.medium': { en: 'Medium', hi: 'मध्यम' },
  'planner.priority.low': { en: 'Low', hi: 'निम्न' },
  'planner.dateLabel': { en: 'Scheduled Date', hi: 'नियोजित तिथि' },
  'planner.addToTimetable': { en: 'Add to Timetable', hi: 'समय-सारणी में जोड़ें' },
  'planner.scheduledBlocks': {
    en: 'Scheduled Study Blocks',
    hi: 'नियोजित अध्ययन सत्र',
  },
  'planner.filter.all': { en: 'All', hi: 'सभी' },
  'planner.filter.today': { en: 'Today', hi: 'आज' },
  'planner.filter.pending': { en: 'Pending', hi: 'शेष' },
  'planner.filter.done': { en: 'Done', hi: 'पूर्ण' },
  'planner.emptyTitle': {
    en: 'No study tasks in this view',
    hi: 'इस सूची में कोई अध्ययन कार्य नहीं है',
  },
  'planner.emptyDesc': {
    en: 'Add a custom task on the left or click Auto-build plan above to schedule your Class {level} chapters.',
    hi: 'बाईं ओर नया कार्य जोड़ें या अपनी कक्षा {level} के अध्यायों के लिए ऊपर "योजना बनाएँ" पर क्लिक करें।',
  },
  'planner.markIncompleteAria': {
    en: 'Mark {title} incomplete',
    hi: '{title} को अपूर्ण चिह्नित करें',
  },
  'planner.markDoneAria': { en: 'Mark {title} done', hi: '{title} को पूर्ण चिह्नित करें' },
  'planner.deleteTaskAria': { en: 'Delete {title}', hi: '{title} हटाएँ' },

  // Mentor Hub Page
  'mentor.kicker': { en: 'Self-Paced AI Skill Mentor', hi: 'स्व-गति AI स्किल मेंटर' },
  'mentor.title': {
    en: 'Learn Any Skill, Module by Module',
    hi: 'कोई भी कौशल सीखें, मॉड्यूल दर मॉड्यूल',
  },
  'mentor.subtitle': {
    en: 'Pick from {topics} guided skills across {categories} tracks — each with an instant full syllabus, topic breakdown, and quick revision notes — or type any custom skill you want to learn.',
    hi: '{categories} श्रेणियों में {topics} मार्गदर्शित कौशल चुनें — हर एक में पूर्ण पाठ्यक्रम, विषय विवरण और त्वरित नोट्स — या कोई भी कस्टम कौशल लिखें जिसे आप सीखना चाहते हैं।',
  },
  'mentor.customLauncherAria': {
    en: 'Custom skill mentor launcher',
    hi: 'कस्टम कौशल मेंटर लांचर',
  },
  'mentor.customHeading': {
    en: 'Start a Custom Skill Roadmap',
    hi: 'कस्टम कौशल रोडमैप शुरू करें',
  },
  'mentor.customNameLabel': { en: 'Custom skill name', hi: 'कस्टम कौशल का नाम' },
  'mentor.customNamePlaceholder': {
    en: 'Enter any skill (e.g. SQL Joins, Spoken English, Excel Macros)…',
    hi: 'कोई भी कौशल लिखें (जैसे SQL Joins, Spoken English, Excel Macros)…',
  },
  'mentor.startingLevelLabel': { en: 'Starting level', hi: 'प्रारंभिक स्तर' },
  'mentor.level.beginner': { en: 'Beginner', hi: 'शुरुआती' },
  'mentor.level.intermediate': { en: 'Intermediate', hi: 'मध्यम' },
  'mentor.level.advanced': { en: 'Advanced', hi: 'उन्नत' },
  'mentor.optionalGoalLabel': { en: 'Optional goal', hi: 'वैकल्पिक लक्ष्य' },
  'mentor.optionalGoalPlaceholder': { en: 'Goal (optional)', hi: 'लक्ष्य (वैकल्पिक)' },
  'mentor.launchBtn': { en: 'Launch', hi: 'शुरू करें' },
  'mentor.startedAria': {
    en: 'Started skill plans',
    hi: 'शुरू की गई कौशल योजनाएँ',
  },
  'mentor.continueActiveHeading': {
    en: 'Continue Your Active Mentors',
    hi: 'अपने सक्रिय मेंटर जारी रखें',
  },
  'mentor.savedOnDevice': {
    en: '{count} saved on device',
    hi: '{count} डिवाइस पर सहेजे गए',
  },
  'mentor.modulesProgress': { en: '{done}/{total} modules', hi: '{done}/{total} मॉड्यूल' },
  'mentor.goalPrefix': { en: 'Goal:', hi: 'लक्ष्य:' },
  'mentor.pctComplete': { en: '{pct}% complete', hi: '{pct}% पूर्ण' },
  'mentor.resumeLink': { en: 'Resume →', hi: 'जारी रखें →' },
  'mentor.catalogAria': { en: 'Skill catalog', hi: 'कौशल कैटलॉग' },
  'mentor.searchPlaceholder': {
    en: 'Search skills, syllabus topics, or tools…',
    hi: 'कौशल, पाठ्यक्रम विषय या टूल खोजें…',
  },
  'mentor.categoriesAria': { en: 'Skill categories', hi: 'कौशल श्रेणियाँ' },
  'mentor.allCount': { en: 'All ({count})', hi: 'सभी ({count})' },
  'mentor.noMatch': {
    en: 'No matching skill found for “{query}”.',
    hi: '“{query}” के लिए कोई मिलता-जुलता कौशल नहीं मिला।',
  },
  'mentor.noMatchHint': {
    en: 'You can launch a custom AI Mentor roadmap for “{query}” right now!',
    hi: 'आप अभी “{query}” के लिए एक कस्टम AI मेंटर रोडमैप शुरू कर सकते हैं!',
  },
  'mentor.startCustomBtn': {
    en: 'Start Mentor for “{query}”',
    hi: '“{query}” के लिए मेंटर शुरू करें',
  },
  'mentor.modulesCount': { en: '{count} modules', hi: '{count} मॉड्यूल' },
  'mentor.topicsPreview': { en: 'Topics Preview', hi: 'विषयों की झलक' },
  'mentor.openTopicTitle': {
    en: 'Open {name} syllabus at {topic}',
    hi: '{topic} पर {name} पाठ्यक्रम खोलें',
  },
  'mentor.moreCount': { en: '+{count} more', hi: '+{count} और' },
  'mentor.syllabusHours': {
    en: '{duration} syllabus · {hours}h mastery',
    hi: '{duration} पाठ्यक्रम · {hours} घंटे अभ्यास',
  },
  'mentor.estHours': { en: '{hours} hrs est.', hi: 'लगभग {hours} घंटे' },
  'mentor.continueBtn': { en: 'Continue', hi: 'जारी रखें' },
  'mentor.openSyllabusBtn': { en: 'Open Syllabus', hi: 'पाठ्यक्रम खोलें' },

  // Mentor Detail Page
  'mentorDetail.quickExplain': {
    en: 'Explain "{title}" with a simple beginner example.',
    hi: '"{title}" को सरल शुरुआती उदाहरण से समझाएँ।',
  },
  'mentorDetail.quickHint': {
    en: 'Give me a hint on how to approach: {task}',
    hi: 'इसे हल करने का संकेत दें: {task}',
  },
  'mentorDetail.quickCheck': {
    en: 'Here is my thought on the check question ("{q}") — can you guide me?',
    hi: 'जाँच प्रश्न ("{q}") पर मेरा विचार यह है — कृपया मार्गदर्शन करें?',
  },
  'mentorDetail.backAll': { en: 'All Skill Mentors', hi: 'सभी स्किल मेंटर' },
  'mentorDetail.langAria': { en: 'Mentor language', hi: 'मेंटर भाषा' },
  'mentorDetail.liveGemini': { en: 'Live Socratic Gemini', hi: 'लाइव सुकराती Gemini' },
  'mentorDetail.offlineGuide': { en: 'Offline Socratic Guide', hi: 'ऑफ़लाइन सुकराती गाइड' },
  'mentorDetail.customSkill': { en: 'Custom Skill', hi: 'कस्टम कौशल' },
  'mentorDetail.masterySuffix': { en: '· {hours}h mastery', hi: '· {hours} घंटे अभ्यास' },
  'mentorDetail.aiCustomized': { en: 'AI Customized', hi: 'AI द्वारा अनुकूलित' },
  'mentorDetail.defaultOverview': {
    en: 'Self-paced guided roadmap for {skill}.',
    hi: '{skill} के लिए स्व-गति मार्गदर्शित रोडमैप।',
  },
  'mentorDetail.syllabusProgress': { en: 'Syllabus Progress', hi: 'पाठ्यक्रम प्रगति' },
  'mentorDetail.modulesCompleted': {
    en: '{done} of {total} modules completed',
    hi: '{total} में से {done} मॉड्यूल पूर्ण',
  },
  'mentorDetail.yourLevel': { en: 'Your Level', hi: 'आपका स्तर' },
  'mentorDetail.learningGoal': {
    en: 'Learning Goal (optional)',
    hi: 'सीखने का लक्ष्य (वैकल्पिक)',
  },
  'mentorDetail.goalPlaceholder': {
    en: 'e.g. Build a small {skill} project in 3 weeks',
    hi: 'जैसे: 3 हफ्तों में छोटा {skill} प्रोजेक्ट बनाना',
  },
  'mentorDetail.cancelRoadmap': { en: 'Cancel Roadmap', hi: 'रोडमैप रद्द करें' },
  'mentorDetail.customizeAi': { en: 'Customize with AI', hi: 'AI से अनुकूलित करें' },
  'mentorDetail.rebuildRoadmap': { en: 'Rebuild Roadmap', hi: 'रोडमैप फिर बनाएँ' },
  'mentorDetail.standardTitle': {
    en: 'Restore the instant built-in syllabus for this level',
    hi: 'इस स्तर का मानक पाठ्यक्रम वापस लाएँ',
  },
  'mentorDetail.standardSyllabus': { en: 'Standard Syllabus', hi: 'मानक पाठ्यक्रम' },
  'mentorDetail.starterGoals': { en: 'Starter goals:', hi: 'शुरुआती लक्ष्य:' },
  'mentorDetail.offlineBannerDesc': {
    en: '— showing the structured starter roadmap. Live AI can customize it when enabled in',
    hi: '— मानक शुरुआती रोडमैप दिखाया जा रहा है। जब लाइव AI सक्षम हो तब आप इसे अनुकूलित कर सकते हैं:',
  },
  'mentorDetail.settingsLink': { en: 'Settings', hi: 'सेटिंग्स' },
  'mentorDetail.overviewAria': {
    en: 'Syllabus overview, key topics, and summary notes',
    hi: 'पाठ्यक्रम सारांश, मुख्य विषय और नोट्स',
  },
  'mentorDetail.blueprintKicker': { en: 'Complete Skill Blueprint', hi: 'संपूर्ण कौशल खाका' },
  'mentorDetail.topicsNotesHeading': {
    en: 'Topics Covered & Quick Revision Notes',
    hi: 'शामिल विषय और त्वरित रिवीज़न नोट्स',
  },
  'mentorDetail.viewModeAria': { en: 'Syllabus view mode', hi: 'पाठ्यक्रम दृश्य मोड' },
  'mentorDetail.interactiveWorkspace': {
    en: 'Interactive Workspace',
    hi: 'इंटरैक्टिव कार्यक्षेत्र',
  },
  'mentorDetail.fullSyllabusNotes': {
    en: 'Full Syllabus & Notes',
    hi: 'पूरा पाठ्यक्रम और नोट्स',
  },
  'mentorDetail.copiedAllNotes': { en: 'Copied All Notes', hi: 'सभी नोट्स कॉपी हुए' },
  'mentorDetail.copyFullNotes': { en: 'Copy Full Notes', hi: 'पूरे नोट्स कॉपी करें' },
  'mentorDetail.print': { en: 'Print', hi: 'प्रिंट' },
  'mentorDetail.keyTopicsHeading': {
    en: 'Key Topics ({count}) — click to jump to module',
    hi: 'मुख्य विषय ({count}) — मॉड्यूल पर जाने के लिए क्लिक करें',
  },
  'mentorDetail.jumpModuleTitle': {
    en: 'Jump to Module {num}: {title}',
    hi: 'मॉड्यूल {num}: {title} पर जाएँ',
  },
  'mentorDetail.quickRevisionHeading': {
    en: 'Quick Revision Summary Notes',
    hi: 'त्वरित रिवीज़न सारांश नोट्स',
  },
  'mentorDetail.copied': { en: 'Copied', hi: 'कॉपी हुआ' },
  'mentorDetail.copyCheatSheet': { en: 'Copy Cheat Sheet', hi: 'चीट शीट कॉपी करें' },
  'mentorDetail.modulesAria': { en: 'Skill roadmap modules', hi: 'कौशल रोडमैप मॉड्यूल' },
  'mentorDetail.syllabusModules': {
    en: 'Syllabus Modules ({count})',
    hi: 'पाठ्यक्रम मॉड्यूल ({count})',
  },
  'mentorDetail.totalMinutes': { en: '{duration} total', hi: 'कुल {duration}' },
  'mentorDetail.filterPlaceholder': {
    en: 'Filter modules or topics…',
    hi: 'मॉड्यूल या विषय फ़िल्टर करें…',
  },
  'mentorDetail.filterAria': {
    en: 'Filter syllabus modules or topics',
    hi: 'पाठ्यक्रम मॉड्यूल या विषय फ़िल्टर करें',
  },
  'mentorDetail.clearFilterAria': { en: 'Clear filter', hi: 'फ़िल्टर साफ़ करें' },
  'mentorDetail.noModulesMatch': {
    en: 'No modules match “{filter}”.',
    hi: '“{filter}” से कोई मॉड्यूल नहीं मिला।',
  },
  'mentorDetail.showAllModules': {
    en: 'Show all {count} modules',
    hi: 'सभी {count} मॉड्यूल दिखाएँ',
  },
  'mentorDetail.markIncompleteAria': {
    en: 'Mark {title} incomplete',
    hi: '{title} को अपूर्ण चिह्नित करें',
  },
  'mentorDetail.markCompleteAria': {
    en: 'Mark {title} complete',
    hi: '{title} को पूर्ण चिह्नित करें',
  },
  'mentorDetail.moduleLabel': { en: 'Module {num}', hi: 'मॉड्यूल {num}' },
  'mentorDetail.done': { en: 'Done', hi: 'पूर्ण' },
  'mentorDetail.moreTopics': { en: '+{count} topics', hi: '+{count} विषय' },
  'mentorDetail.activeAria': {
    en: 'Active module and Socratic mentor',
    hi: 'सक्रिय मॉड्यूल और सुकराती मेंटर',
  },
  'mentorDetail.moduleOf': {
    en: 'Module {num} of {total} · {minutes} min',
    hi: 'मॉड्यूल {num} / {total} · {minutes} मिनट',
  },
  'mentorDetail.completed': { en: 'Completed', hi: 'पूर्ण' },
  'mentorDetail.markModuleDone': {
    en: 'Mark Module Done',
    hi: 'मॉड्यूल पूर्ण चिह्नित करें',
  },
  'mentorDetail.coreConcept': { en: '1 · Core Concept', hi: '1 · मुख्य अवधारणा' },
  'mentorDetail.topicsCovered': {
    en: '2 · Topics Covered in This Module ({count})',
    hi: '2 · इस मॉड्यूल के विषय ({count})',
  },
  'mentorDetail.summaryTakeaways': {
    en: '3 · Summary Notes & Key Takeaways',
    hi: '3 · सारांश नोट्स और मुख्य बिंदु',
  },
  'mentorDetail.copyNotes': { en: 'Copy Notes', hi: 'नोट्स कॉपी करें' },
  'mentorDetail.practicalExample': {
    en: '4 · Practical Example / Template',
    hi: '4 · व्यावहारिक उदाहरण / टेम्पलेट',
  },
  'mentorDetail.copySnippet': { en: 'Copy Snippet', hi: 'उदाहरण कॉपी करें' },
  'mentorDetail.commonPitfall': {
    en: '5 · Common Pitfall to Avoid',
    hi: '5 · बचने योग्य सामान्य गलती',
  },
  'mentorDetail.practiceTask': {
    en: '6 · Hands-On Practice Task',
    hi: '6 · व्यावहारिक अभ्यास कार्य',
  },
  'mentorDetail.selfCheck': { en: 'Self-Check Question', hi: 'स्व-जाँच प्रश्न' },
  'mentorDetail.askHintLink': {
    en: 'Ask Socratic Mentor for a hint →',
    hi: 'सुकराती मेंटर से संकेत माँगें →',
  },
  'mentorDetail.prevModule': { en: 'Previous Module', hi: 'पिछला मॉड्यूल' },
  'mentorDetail.nextModule': { en: 'Next Module', hi: 'अगला मॉड्यूल' },
  'mentorDetail.completeNext': {
    en: 'Complete & Next Module',
    hi: 'पूर्ण करें और अगला देखें',
  },
  'mentorDetail.allDone': { en: 'All Modules Done!', hi: 'सभी मॉड्यूल पूर्ण!' },
  'mentorDetail.finishFinal': { en: 'Finish Final Module', hi: 'अंतिम मॉड्यूल पूरा करें' },
  'mentorDetail.socraticMentorHeading': {
    en: 'Socratic Mentor — {title}',
    hi: 'सुकराती मेंटर — {title}',
  },
  'mentorDetail.guidesWithHints': {
    en: 'Guides with hints',
    hi: 'संकेतों के साथ मार्गदर्शन',
  },
  'mentorDetail.emptyChat': {
    en: 'Try explaining your answer to the Self-Check Question above, or ask your Socratic Mentor for a hint on the practice task!',
    hi: 'ऊपर दिए स्व-जाँच प्रश्न का अपना उत्तर लिखें, या अभ्यास कार्य के लिए अपने सुकराती मेंटर से संकेत माँगें!',
  },
  'mentorDetail.skillMentorName': { en: 'Skill Mentor', hi: 'स्किल मेंटर' },
  'mentorDetail.offlineChip': { en: 'Offline', hi: 'ऑफ़लाइन' },
  'mentorDetail.thinkingHint': {
    en: 'Mentor is thinking of a guiding hint…',
    hi: 'मेंटर आपके लिए मार्गदर्शक संकेत सोच रहा है…',
  },
  'mentorDetail.inputPlaceholder': {
    en: 'Ask your mentor about "{title}"…',
    hi: '"{title}" के बारे में अपने मेंटर से पूछें…',
  },
  'mentorDetail.speakAria': { en: 'Speak to mentor', hi: 'मेंटर से बोलकर पूछें' },
  'mentorDetail.relatedCourses': {
    en: 'Related Courses in स्वYAM',
    hi: 'स्वYAM में संबंधित कोर्स',
  },
  'mentorDetail.allCoursesLink': { en: 'All Courses →', hi: 'सभी कोर्स →' },
  'mentorDetail.fullAria': {
    en: 'Full syllabus and revision notes',
    hi: 'पूरा पाठ्यक्रम और रिवीज़न नोट्स',
  },
  'mentorDetail.fullHeading': {
    en: 'Full Syllabus & Study Notes ({count} Modules)',
    hi: 'पूरा पाठ्यक्रम और अध्ययन नोट्स ({count} मॉड्यूल)',
  },
  'mentorDetail.fullSubtitle': {
    en: 'Complete module-by-module topics, revision notes, examples, and practice tasks in one scannable sheet.',
    hi: 'सभी मॉड्यूल के विषय, रिवीज़न नोट्स, उदाहरण और अभ्यास कार्य एक ही शीट में देखें।',
  },
  'mentorDetail.backWorkspace': {
    en: 'Back to Interactive Workspace',
    hi: 'इंटरैक्टिव कार्यक्षेत्र पर लौटें',
  },
  'mentorDetail.markDone': { en: 'Mark Done', hi: 'पूर्ण चिह्नित करें' },
  'mentorDetail.openWorkspace': {
    en: 'Open in Workspace →',
    hi: 'कार्यक्षेत्र में खोलें →',
  },
  'mentorDetail.summaryNotesLabel': { en: 'Summary Notes', hi: 'सारांश नोट्स' },
  'mentorDetail.exampleLabel': { en: 'Example', hi: 'उदाहरण' },
  'mentorDetail.copyShort': { en: 'Copy', hi: 'कॉपी' },
  'mentorDetail.pitfallShort': { en: 'Common Pitfall:', hi: 'सामान्य गलती:' },
  'mentorDetail.practiceTaskShort': { en: 'Practice Task', hi: 'अभ्यास कार्य' },

  // Courses Catalog Page
  'courses.kicker': { en: 'Skill & Learning Catalog', hi: 'कौशल और अध्ययन कैटलॉग' },
  'courses.title': {
    en: 'Explore All 40 Curated Courses',
    hi: 'सभी 40 चुने हुए कोर्स देखें',
  },
  'courses.subtitle': {
    en: 'Start any course immediately with instant access. Progress, bookmarks, and notes save directly on your device.',
    hi: 'किसी भी कोर्स को तुरंत शुरू करें — बिना किसी लॉगिन के। प्रगति, बुकमार्क और नोट्स सीधे आपके डिवाइस पर सहेजे जाते हैं।',
  },
  'courses.bookmarked': { en: 'Bookmarked', hi: 'बुकमार्क' },
  'courses.myLearning': { en: 'My Learning', hi: 'मेरी पढ़ाई' },
  'courses.searchPlaceholder': {
    en: 'Search Python, Solar, Nursing, UPSC, city, or trainer...',
    hi: 'Python, Solar, Nursing, UPSC, शहर या प्रशिक्षक खोजें...',
  },
  'courses.searchAria': { en: 'Search courses', hi: 'कोर्स खोजें' },
  'courses.sortLabel': { en: 'Sort:', hi: 'क्रम:' },
  'courses.sort.recommended': { en: 'Recommended', hi: 'अनुशंसित' },
  'courses.sort.freeFirst': { en: 'Free First', hi: 'मुफ़्त पहले' },
  'courses.sort.videoFirst': { en: 'Video Lessons First', hi: 'वीडियो पाठ पहले' },
  'courses.sort.lessons': { en: 'Most Lessons', hi: 'सर्वाधिक पाठ' },
  'courses.sort.title': { en: 'Title (A–Z)', hi: 'शीर्षक (A–Z)' },
  'courses.groupLabel': { en: 'Group:', hi: 'समूह:' },
  'courses.categoryLabel': { en: 'Category', hi: 'श्रेणी' },
  'courses.allCategories': { en: 'All Categories', hi: 'सभी श्रेणियाँ' },
  'courses.modeLabel': { en: 'Mode', hi: 'मोड' },
  'courses.allModes': { en: 'All Modes', hi: 'सभी मोड' },
  'courses.mode.online': { en: 'Online', hi: 'ऑनलाइन' },
  'courses.mode.offline': { en: 'Offline', hi: 'ऑफ़लाइन' },
  'courses.mode.hybrid': { en: 'Hybrid', hi: 'हाइब्रिड' },
  'courses.cityLabel': { en: 'City', hi: 'शहर' },
  'courses.allCities': { en: 'All Cities', hi: 'सभी शहर' },
  'courses.levelLabel': { en: 'Level', hi: 'स्तर' },
  'courses.allLevels': { en: 'All Levels', hi: 'सभी स्तर' },
  'courses.feeLabel': { en: 'Fee Info', hi: 'शुल्क जानकारी' },
  'courses.feeAll': { en: 'Free & Paid Info', hi: 'मुफ़्त और सशुल्क जानकारी' },
  'courses.feeFree': { en: 'Free Courses', hi: 'मुफ़्त कोर्स' },
  'courses.feePaid': { en: 'Institute Fee Listed', hi: 'संस्थान शुल्क सूचीबद्ध' },
  'courses.showingCount': {
    en: 'Showing {count} of {total} courses',
    hi: '{total} में से {count} कोर्स दिख रहे हैं',
  },
  'courses.resetFilters': { en: 'Reset all filters', hi: 'सभी फ़िल्टर रीसेट करें' },
  'courses.compareLimit': {
    en: 'You can compare up to 3 courses at once. Remove one to add another.',
    hi: 'आप एक साथ अधिकतम 3 कोर्स की तुलना कर सकते हैं। दूसरा जोड़ने के लिए एक हटाएँ।',
  },
  'courses.compareHeading': {
    en: 'Compare Courses ({count}/3 selected)',
    hi: 'कोर्स तुलना ({count}/3 चयनित)',
  },
  'courses.removeCompareAria': {
    en: 'Remove {title} from compare',
    hi: 'तुलना से {title} हटाएँ',
  },
  'courses.compareNow': { en: 'Compare Now', hi: 'अभी तुलना करें' },
  'courses.emptyTitle': {
    en: 'No courses match these filters',
    hi: 'इन फ़िल्टर से कोई कोर्स नहीं मिला',
  },
  'courses.emptyDesc': {
    en: 'Try clearing a city or category filter to explore all 40 courses.',
    hi: 'सभी 40 कोर्स देखने के लिए शहर या श्रेणी फ़िल्टर साफ़ करें।',
  },
  'courses.showAllCourses': { en: 'Show All Courses', hi: 'सभी कोर्स दिखाएँ' },
  'courses.youtubeLessons': { en: 'YouTube Lessons', hi: 'YouTube पाठ' },
  'courses.removeBookmarkAria': {
    en: 'Remove bookmark for {title}',
    hi: '{title} का बुकमार्क हटाएँ',
  },
  'courses.bookmarkAria': { en: 'Bookmark {title}', hi: '{title} बुकमार्क करें' },
  'courses.started': { en: 'Started', hi: 'शुरू किया' },
  'courses.modulesLessons': {
    en: '{modules} modules · {lessons} lessons',
    hi: '{modules} मॉड्यूल · {lessons} पाठ',
  },
  'courses.compared': { en: 'Compared', hi: 'चयनित' },
  'courses.compare': { en: 'Compare', hi: 'तुलना करें' },
  'courses.viewCourse': { en: 'View Course', hi: 'कोर्स देखें' },
  'courses.showFirst12': { en: 'Show first 12 courses', hi: 'पहले 12 कोर्स दिखाएँ' },
  'courses.showAllMatching': {
    en: 'Show all {count} matching courses',
    hi: 'सभी {count} मिलते-जुलते कोर्स दिखाएँ',
  },

  // Course Detail Page
  'courseDetail.notFoundTitle': { en: 'Course not found', hi: 'कोर्स नहीं मिला' },
  'courseDetail.notFoundDesc': {
    en: 'We could not find a course matching “{id}”. Explore all 40 courses in the catalog.',
    hi: '“{id}” से मेल खाने वाला कोई कोर्स नहीं मिला। कैटलॉग के सभी 40 कोर्स देखें।',
  },
  'courseDetail.backCourses': { en: 'Back to Courses', hi: 'कोर्स सूची पर लौटें' },
  'courseDetail.allCourses': { en: 'All Courses', hi: 'सभी कोर्स' },
  'courseDetail.freeCourse': { en: 'Free Catalog Course', hi: 'मुफ़्त कैटलॉग कोर्स' },
  'courseDetail.yourProgress': {
    en: 'Your Progress on This Device',
    hi: 'इस डिवाइस पर आपकी प्रगति',
  },
  'courseDetail.lessonsPct': {
    en: '{done}/{total} lessons ({pct}%)',
    hi: '{done}/{total} पाठ ({pct}%)',
  },
  'courseDetail.continueCourse': { en: 'Continue Course', hi: 'कोर्स जारी रखें' },
  'courseDetail.startCourseNow': { en: 'Start Course Now', hi: 'कोर्स अभी शुरू करें' },
  'courseDetail.bookmark': { en: 'Bookmark', hi: 'बुकमार्क करें' },
  'courseDetail.previewAria': { en: '{title} preview', hi: '{title} पूर्वावलोकन' },
  'courseDetail.completionCert': {
    en: 'स्वYAM Skill Completion',
    hi: 'स्वYAM कौशल पूर्णता प्रमाण',
  },
  'courseDetail.instructor': { en: 'Instructor:', hi: 'प्रशिक्षक:' },
  'courseDetail.firstVideoNote': {
    en: 'First video lesson: “{title}” ({duration}) inside player',
    hi: 'पहला वीडियो पाठ: “{title}” ({duration}) प्लेयर के भीतर उपलब्ध है',
  },
  'courseDetail.whatLearn': { en: 'What You Will Learn', hi: 'आप क्या सीखेंगे' },
  'courseDetail.projectsOverview': {
    en: 'Hands-on Projects & Syllabus Overview',
    hi: 'व्यावहारिक प्रोजेक्ट्स और पाठ्यक्रम सारांश',
  },
  'courseDetail.projectBadge': { en: 'Project', hi: 'प्रोजेक्ट' },
  'courseDetail.includesOverview': {
    en: 'Includes {modules} structured modules and {lessons} interactive lessons.',
    hi: 'इसमें {modules} व्यवस्थित मॉड्यूल और {lessons} इंटरैक्टिव पाठ शामिल हैं।',
  },
  'courseDetail.fullSyllabus': { en: 'Full Course Syllabus', hi: 'संपूर्ण कोर्स पाठ्यक्रम' },
  'courseDetail.syllabusSub': {
    en: '{modules} modules · {lessons} lessons · Click any lesson to jump straight into the player',
    hi: '{modules} मॉड्यूल · {lessons} पाठ · सीधे प्लेयर में खोलने के लिए किसी भी पाठ पर क्लिक करें',
  },
  'courseDetail.openPlayer': { en: 'Open Course Player', hi: 'कोर्स प्लेयर खोलें' },
  'courseDetail.moduleHeading': {
    en: 'Module {num}: {title}',
    hi: 'मॉड्यूल {num}: {title}',
  },
  'courseDetail.lessonsCount': { en: '{count} lessons', hi: '{count} पाठ' },

  // Course Compare Page
  'courseCompare.highlightDiff': { en: 'Highlight differences', hi: 'अंतर हाइलाइट करें' },
  'courseCompare.kicker': { en: 'Side-by-Side Comparison', hi: 'आमने-सामने तुलना' },
  'courseCompare.title': { en: 'Compare Up to 3 Courses', hi: 'अधिकतम 3 कोर्स की तुलना करें' },
  'courseCompare.subtitle': {
    en: 'Compare duration, level, mode, city, provider, syllabus size, video lessons, and learning outcomes.',
    hi: 'अवधि, स्तर, मोड, शहर, प्रदाता, पाठ्यक्रम आकार, वीडियो पाठ और परिणामों की तुलना करें।',
  },
  'courseCompare.pickerLabel': {
    en: 'Add a course to compare ({count}/3 selected)',
    hi: 'तुलना के लिए कोर्स जोड़ें ({count}/3 चयनित)',
  },
  'courseCompare.maxReached': {
    en: 'Maximum 3 courses selected — remove one below to swap',
    hi: 'अधिकतम 3 कोर्स चयनित हैं — बदलने के लिए नीचे से एक हटाएँ',
  },
  'courseCompare.selectPlaceholder': {
    en: 'Select a course to add...',
    hi: 'जोड़ने के लिए एक कोर्स चुनें...',
  },
  'courseCompare.clearAll': { en: 'Clear All', hi: 'सभी हटाएँ' },
  'courseCompare.needTwo': {
    en: 'Pick at least 2 courses above (or try a quick preset) to compare them side-by-side.',
    hi: 'आमने-सामने तुलना के लिए ऊपर कम से कम 2 कोर्स चुनें (या त्वरित प्रीसेट आज़माएँ)।',
  },
  'courseCompare.needOneMore': {
    en: 'Pick 1 more course above to start side-by-side comparison.',
    hi: 'तुलना शुरू करने के लिए ऊपर 1 और कोर्स चुनें।',
  },
  'courseCompare.loadTrio': {
    en: 'Load Popular Tech Trio',
    hi: 'लोकप्रिय टेक तिकड़ी लोड करें',
  },
  'courseCompare.attribute': { en: 'Attribute', hi: 'विवरण' },
  'courseCompare.removeAria': { en: 'Remove {title}', hi: '{title} हटाएँ' },
  'courseCompare.details': { en: 'Details', hi: 'विवरण' },
  'courseCompare.differs': { en: 'Differs', hi: 'भिन्न' },
  'courseCompare.keyOutcomes': { en: 'Key Outcomes', hi: 'मुख्य परिणाम' },
  'courseCompare.row.groupCategory': { en: 'Group & Category', hi: 'समूह और श्रेणी' },
  'courseCompare.general': { en: 'General', hi: 'सामान्य' },
  'courseCompare.row.provider': { en: 'Provider', hi: 'प्रदाता' },
  'courseCompare.row.duration': { en: 'Duration', hi: 'अवधि' },
  'courseCompare.row.level': { en: 'Level', hi: 'स्तर' },
  'courseCompare.row.mode': { en: 'Mode', hi: 'मोड' },
  'courseCompare.row.cityState': { en: 'City / State', hi: 'शहर / राज्य' },
  'courseCompare.row.fee': { en: 'Catalog Fee Info', hi: 'शुल्क जानकारी' },
  'courseCompare.row.modulesLessons': {
    en: 'Modules & Lessons',
    hi: 'मॉड्यूल और पाठ',
  },
  'courseCompare.row.videoLessons': {
    en: 'Video / YouTube Lessons',
    hi: 'वीडियो / YouTube पाठ',
  },
  'courseCompare.videoCount': { en: '{count} video lessons', hi: '{count} वीडियो पाठ' },
  'courseCompare.row.cert': { en: 'Certification', hi: 'प्रमाणन' },
  'courseCompare.certDefault': { en: 'Skill Completion', hi: 'कौशल पूर्णता' },

  // My Learning Hub Page
  'myLearning.sr.dueNow': {
    en: 'Due now · Box 1 (1d interval)',
    hi: 'अभी देय · बॉक्स 1 (1 दिन अंतराल)',
  },
  'myLearning.sr.dueToday': {
    en: 'Due today · Box 1 (1d interval)',
    hi: 'आज देय · बॉक्स 1 (1 दिन अंतराल)',
  },
  'myLearning.sr.box2': {
    en: 'Box 2 · Revisit in 3 days',
    hi: 'बॉक्स 2 · 3 दिन में दोहराएँ',
  },
  'myLearning.sr.box3': {
    en: 'Box 3 · Revisit in 7 days',
    hi: 'बॉक्स 3 · 7 दिन में दोहराएँ',
  },
  'myLearning.sr.box4': {
    en: 'Box 4 · Mastered (21d interval)',
    hi: 'बॉक्स 4 · महारत (21 दिन अंतराल)',
  },
  'myLearning.noOption': { en: 'No option', hi: 'कोई विकल्प नहीं' },
  'myLearning.timedOut': { en: 'Timed out / Unanswered', hi: 'समय समाप्त / अनुत्तरित' },
  'myLearning.kicker': {
    en: 'Saved Locally on This Device',
    hi: 'इस डिवाइस पर सुरक्षित',
  },
  'myLearning.title': { en: 'My Learning Hub', hi: 'मेरा अध्ययन केंद्र' },
  'myLearning.subtitle': {
    en: 'Track saved courses, personal notes, Class 8–12 badges, timed skill assessments, and your spaced-repetition Mistakes Notebook.',
    hi: 'अपने कोर्स, व्यक्तिगत नोट्स, कक्षा 8–12 बैज, समयबद्ध कौशल परीक्षण और स्पेस्ड-रिपीटिशन मिस्टेक्स नोटबुक ट्रैक करें।',
  },
  'myLearning.browseCourses': { en: 'Browse Courses', hi: 'कोर्स देखें' },
  'myLearning.classPortal': { en: 'Class 8–12 Portal', hi: 'कक्षा 8–12 पोर्टल' },
  'myLearning.stat.coursesStarted': { en: 'Courses Started', hi: 'शुरू किए कोर्स' },
  'myLearning.stat.lessonsDone': { en: 'Lessons Done', hi: 'पूर्ण पाठ' },
  'myLearning.stat.dailyStreak': { en: 'Daily Streak', hi: 'दैनिक स्ट्रीक' },
  'myLearning.stat.badges': { en: 'Badges', hi: 'बैज' },
  'myLearning.stat.mistakesDue': { en: 'Mistakes Due', hi: 'बाकी गलतियाँ' },
  'myLearning.sectionsAria': { en: 'My Learning sections', hi: 'मेरी पढ़ाई अनुभाग' },
  'myLearning.tab.courses': { en: 'Courses ({count})', hi: 'कोर्स ({count})' },
  'myLearning.tab.notes': {
    en: 'Bookmarks & Notes ({count})',
    hi: 'बुकमार्क व नोट्स ({count})',
  },
  'myLearning.tab.class': {
    en: 'Class 8–12 & Badges ({count})',
    hi: 'कक्षा 8–12 और बैज ({count})',
  },
  'myLearning.tab.assessments': {
    en: 'Skill Assessments ({count})',
    hi: 'कौशल परीक्षण ({count})',
  },
  'myLearning.tab.mistakes': {
    en: 'Mistakes Notebook ({count})',
    hi: 'मिस्टेक्स नोटबुक ({count})',
  },
  'myLearning.noCoursesTitle': {
    en: 'No courses started yet',
    hi: 'अभी कोई कोर्स शुरू नहीं हुआ',
  },
  'myLearning.noCoursesDesc': {
    en: 'Pick any free or catalog skill course to begin tracking lessons on this device.',
    hi: 'इस डिवाइस पर पाठ ट्रैक करने के लिए कोई भी मुफ़्त या कैटलॉग कोर्स चुनें।',
  },
  'myLearning.explore40': { en: 'Explore 40 Courses', hi: '40 कोर्स देखें' },
  'myLearning.removeStartedAria': {
    en: 'Remove {title} from started courses',
    hi: 'शुरू किए कोर्स से {title} हटाएँ',
  },
  'myLearning.lessonsCompleted': {
    en: '{done} of {total} lessons completed',
    hi: '{total} में से {done} पाठ पूरे',
  },
  'myLearning.courseDetails': { en: 'Course Details', hi: 'कोर्स विवरण' },
  'myLearning.reviewCourse': { en: 'Review Course', hi: 'कोर्स दोहराएँ' },
  'myLearning.resumeLearning': { en: 'Resume Learning', hi: 'अध्ययन जारी रखें' },
  'myLearning.bookmarkedHeading': {
    en: 'Bookmarked Lessons & Courses',
    hi: 'बुकमार्क किए गए पाठ और कोर्स',
  },
  'myLearning.noBookmarks': {
    en: 'No bookmarks yet. Tap the bookmark icon on any course card or inside the Course Player.',
    hi: 'अभी कोई बुकमार्क नहीं है। किसी भी कोर्स कार्ड या कोर्स प्लेयर के अंदर बुकमार्क आइकन दबाएँ।',
  },
  'myLearning.courseTag': { en: 'Course', hi: 'कोर्स' },
  'myLearning.removeBookmarkAria': {
    en: 'Remove bookmark {title}',
    hi: '{title} बुकमार्क हटाएँ',
  },
  'myLearning.savedNotesHeading': {
    en: 'Saved Personal Lesson Notes',
    hi: 'सहेजे गए व्यक्तिगत पाठ नोट्स',
  },
  'myLearning.noNotes': {
    en: 'No lesson notes saved yet. Write notes inside any lesson in the Course Player.',
    hi: 'अभी कोई पाठ नोट सहेजा नहीं गया। कोर्स प्लेयर के भीतर किसी भी पाठ में नोट्स लिखें।',
  },
  'myLearning.openLessonArrow': { en: 'Open lesson →', hi: 'पाठ खोलें →' },
  'myLearning.earnedBadges': {
    en: 'Earned Badges & Daily Streak',
    hi: 'अर्जित बैज और दैनिक स्ट्रीक',
  },
  'myLearning.dayStreakCount': { en: '{count} day streak', hi: '{count} दिन की स्ट्रीक' },
  'myLearning.noBadges': {
    en: 'Start a course, complete lessons, or pass a Class 8–12 chapter quiz to earn your first badge!',
    hi: 'अपना पहला बैज पाने के लिए कोर्स शुरू करें, पाठ पूरे करें या कक्षा 8–12 अध्याय क्विज़ पास करें!',
  },
  'myLearning.classScoresHeading': {
    en: 'Class 8–12 Chapter Quiz Scores',
    hi: 'कक्षा 8–12 अध्याय क्विज़ स्कोर',
  },
  'myLearning.openClassPortalArrow': {
    en: 'Open Class Portal →',
    hi: 'क्लास पोर्टल खोलें →',
  },
  'myLearning.noClassQuizzes': {
    en: 'No Class 8–12 chapter quizzes attempted yet. Visit Class 8–12 Portal to test yourself!',
    hi: 'अभी कोई कक्षा 8–12 अध्याय क्विज़ नहीं दिया गया। खुद को परखने के लिए कक्षा 8–12 पोर्टल खोलें!',
  },
  'myLearning.bestScorePct': {
    en: 'Best score: {best}/{total} ({pct}%)',
    hi: 'सर्वश्रेष्ठ स्कोर: {best}/{total} ({pct}%)',
  },
  'myLearning.passed': { en: 'Passed', hi: 'उत्तीर्ण' },
  'myLearning.practice': { en: 'Practice', hi: 'अभ्यास' },
  'myLearning.exitTest': { en: 'Exit Test', hi: 'परीक्षा छोड़ें' },
  'myLearning.answeredProgress': {
    en: 'Answered {answered} of {total} questions',
    hi: '{total} में से {answered} प्रश्नों के उत्तर दिए',
  },
  'myLearning.submitTimed': {
    en: 'Submit Timed Assessment',
    hi: 'समयबद्ध परीक्षा जमा करें',
  },
  'myLearning.assessmentScore': {
    en: 'Score: {score}/{total} ({pct}%) — {status}',
    hi: 'स्कोर: {score}/{total} ({pct}%) — {status}',
  },
  'myLearning.passedExcl': { en: 'Passed!', hi: 'उत्तीर्ण!' },
  'myLearning.keepPractising': { en: 'Keep Practising', hi: 'अभ्यास जारी रखें' },
  'myLearning.wrongSavedAuto': {
    en: 'Any wrong answers were automatically saved to your Mistakes Notebook.',
    hi: 'गलत उत्तर अपने-आप आपकी मिस्टेक्स नोटबुक में सहेजे गए।',
  },
  'myLearning.retake': { en: 'Retake', hi: 'फिर से दें' },
  'myLearning.openMistakesArrow': {
    en: 'Open Mistakes Notebook →',
    hi: 'मिस्टेक्स नोटबुक खोलें →',
  },
  'myLearning.minQs': { en: '{min} min · {qs} Qs', hi: '{min} मिनट · {qs} प्रश्न' },
  'myLearning.bestAttemptsSingular': {
    en: 'Best: {best}% (1 attempt)',
    hi: 'सर्वश्रेष्ठ: {best}% (1 प्रयास)',
  },
  'myLearning.bestAttemptsPlural': {
    en: 'Best: {best}% ({count} attempts)',
    hi: 'सर्वश्रेष्ठ: {best}% ({count} प्रयास)',
  },
  'myLearning.passMark': { en: 'Pass mark: {pct}%', hi: 'उत्तीर्ण अंक: {pct}%' },
  'myLearning.startTimedTest': { en: 'Start Timed Test', hi: 'समयबद्ध परीक्षा शुरू करें' },
  'myLearning.mistakesAll': { en: 'All ({count})', hi: 'सभी ({count})' },
  'myLearning.mistakesDue': { en: 'Due ({count})', hi: 'बाकी ({count})' },
  'myLearning.mistakesReviewed': { en: 'Reviewed ({count})', hi: 'समीक्षित ({count})' },
  'myLearning.filterSourceAria': {
    en: 'Filter mistakes by source',
    hi: 'स्रोत के अनुसार गलतियाँ फ़िल्टर करें',
  },
  'myLearning.source.all': { en: 'All Sources', hi: 'सभी स्रोत' },
  'myLearning.source.assessment': { en: 'Skill Assessments', hi: 'कौशल परीक्षण' },
  'myLearning.source.chapterQuiz': { en: 'Class 8–12 Quizzes', hi: 'कक्षा 8–12 क्विज़' },
  'myLearning.source.dailyQuestion': { en: 'Daily Questions', hi: 'दैनिक प्रश्न' },
  'myLearning.source.practice': { en: 'Practice', hi: 'अभ्यास' },
  'myLearning.noMistakesTitle': {
    en: 'Your Mistakes Notebook is clear',
    hi: 'आपकी मिस्टेक्स नोटबुक साफ़ है',
  },
  'myLearning.noMistakesDesc': {
    en: 'Wrong answers from Timed Skill Assessments, Class 8–12 chapter quizzes, and Daily Questions appear here automatically with spaced-repetition intervals.',
    hi: 'समयबद्ध कौशल परीक्षण, कक्षा 8–12 क्विज़ और दैनिक प्रश्नों के गलत उत्तर यहाँ स्पेस्ड-रिपीटिशन अंतराल के साथ अपने-आप आते हैं।',
  },
  'myLearning.tryAssessment': { en: 'Try a Skill Assessment', hi: 'कौशल परीक्षण आज़माएँ' },
  'myLearning.reviewed': { en: 'Reviewed', hi: 'समीक्षित' },
  'myLearning.markReviewed': { en: 'Mark Reviewed', hi: 'समीक्षित चिह्नित करें' },
  'myLearning.deleteMistakeAria': { en: 'Delete mistake', hi: 'गलती हटाएँ' },
  'myLearning.yourAnswer': { en: 'Your Answer:', hi: 'आपका उत्तर:' },
  'myLearning.correctAnswer': { en: 'Correct Answer:', hi: 'सही उत्तर:' },
  'myLearning.askSarthiThis': {
    en: 'Ask Sarthi about this →',
    hi: 'इस पर सारथी से पूछें →',
  },

  // Course Player Page (LearnPage)
  'learn.check.question': {
    en: 'Which takeaway best reflects "{lesson}" in {module}?',
    hi: '"{module}" में "{lesson}" का मुख्य निष्कर्ष कौन-सा है?',
  },
  'learn.check.opt1WithOutcome': {
    en: 'Applying core principles of {lesson} toward: {outcome}',
    hi: '{lesson} के मुख्य सिद्धांतों को लागू करना: {outcome}',
  },
  'learn.check.opt1Fallback': {
    en: 'Understanding and practising the core workflow of {lesson}',
    hi: '{lesson} की मुख्य कार्यप्रणाली को समझना और अभ्यास करना',
  },
  'learn.check.opt2': {
    en: 'Skipping hands-on exercises and relying only on memorizing titles',
    hi: 'अभ्यास छोड़कर केवल शीर्षक रटना',
  },
  'learn.check.opt3': {
    en: 'Ignoring edge cases, verification, and structured steps',
    hi: 'विशेष स्थितियों, जाँच और व्यवस्थित चरणों को अनदेखा करना',
  },
  'learn.check.opt4': {
    en: 'Studying unrelated topics outside the module scope',
    hi: 'मॉड्यूल के विषय से बाहर की असंबद्ध बातें पढ़ना',
  },
  'learn.check.explanation': {
    en: '{summary} Mastering this step directly supports: {target}.',
    hi: '{summary} इस चरण की महारत सीधे {target} में मदद करती है।',
  },
  'learn.unavailableTitle': {
    en: 'Course player unavailable',
    hi: 'कोर्स प्लेयर उपलब्ध नहीं है',
  },
  'learn.unavailableDesc': {
    en: 'This course could not be found in the catalog.',
    hi: 'यह कोर्स कैटलॉग में नहीं मिला।',
  },
  'learn.courseOverview': { en: 'Course Overview', hi: 'कोर्स सारांश' },
  'learn.courseProgress': { en: 'Course Progress', hi: 'कोर्स प्रगति' },
  'learn.modulePrefix': { en: 'Module {num}: {title}', hi: 'मॉड्यूल {num}: {title}' },
  'learn.syllabusCount': { en: 'Syllabus ({done}/{total})', hi: 'पाठ्यक्रम ({done}/{total})' },
  'learn.pctComplete': { en: '{pct}% complete', hi: '{pct}% पूर्ण' },
  'learn.moduleTag': { en: 'Module {num} · {title}', hi: 'मॉड्यूल {num} · {title}' },
  'learn.markComplete': { en: 'Mark Complete', hi: 'पूर्ण चिह्नित करें' },
  'learn.coreOutcomes': {
    en: 'Core Outcomes · {level} · {mode}',
    hi: 'मुख्य परिणाम · {level} · {mode}',
  },
  'learn.guidedModeTitle': {
    en: 'Interactive Guided Lesson Mode',
    hi: 'इंटरैक्टिव गाइडेड पाठ मोड',
  },
  'learn.guidedModeDesc': {
    en: 'This lesson runs directly offline without needing heavy video bandwidth. Use Listen for voice narration, read the notes below, or ask AI any doubt.',
    hi: 'यह पाठ बिना भारी वीडियो डेटा के सीधे ऑफ़लाइन चलता है। वॉइस विवरण के लिए "सुनो" दबाएँ, नीचे नोट्स पढ़ें या AI से पूछें।',
  },
  'learn.stopAudio': { en: 'Stop Audio', hi: 'ऑडियो रोकें' },
  'learn.playAudioGuide': { en: 'Play Audio Guide', hi: 'ऑडियो गाइड चलाएँ' },
  'learn.askAiTitle': { en: 'Ask AI · {title}', hi: 'AI से पूछें · {title}' },
  'learn.quickExplain': { en: 'Explain this lecture', hi: 'यह पाठ समझाएँ' },
  'learn.quickExample': { en: 'Give a real-world example', hi: 'व्यावहारिक उदाहरण दें' },
  'learn.emptyAiPart1': {
    en: 'Ask Gemini anything about',
    hi: 'Gemini से कोई भी प्रश्न पूछें —',
  },
  'learn.emptyAiIn': { en: 'in', hi: 'मॉड्यूल:' },
  'learn.emptyAiPart2': {
    en: ', or tap a quick prompt above.',
    hi: ', या ऊपर त्वरित प्रॉम्प्ट चुनें।',
  },
  'learn.chalkboardTitle': { en: 'Chalkboard · {title}', hi: 'चॉकबोर्ड · {title}' },
  'learn.doubtPlaceholder': {
    en: 'Ask a doubt about {title}...',
    hi: '{title} के बारे में प्रश्न पूछें...',
  },
  'learn.notesTakeaways': {
    en: 'Lesson Notes & Key Takeaways',
    hi: 'पाठ नोट्स और मुख्य बिंदु',
  },
  'learn.practicalChecklist': {
    en: 'Practical Checklist for This Lesson',
    hi: 'इस पाठ के लिए व्यावहारिक चेकलिस्ट',
  },
  'learn.focusConnectPart1': { en: '• Focus on how', hi: '• ध्यान दें कि' },
  'learn.focusConnectPart2': { en: 'connects to', hi: 'कैसे जुड़ता है' },
  'learn.coreGoalBullet': { en: '• Core goal: {goal}.', hi: '• मुख्य लक्ष्य: {goal}।' },
  'learn.miniProjectBullet': {
    en: '• Try applying this concept to a mini project like: {project}.',
    hi: '• इस अवधारणा को छोटे प्रोजेक्ट में लागू करें: {project}।',
  },
  'learn.quickPracticeCheck': { en: 'Quick Practice Check', hi: 'त्वरित अभ्यास जाँच' },
  'learn.answeredCorrectly': { en: 'Answered Correctly', hi: 'सही उत्तर' },
  'learn.testUnderstanding': {
    en: 'Test your understanding of {title} when you are ready.',
    hi: 'तैयार होने पर "{title}" की अपनी समझ परखें।',
  },
  'learn.hideQuiz': { en: 'Hide Lesson Quiz', hi: 'पाठ क्विज़ छिपाएँ' },
  'learn.takeQuiz': { en: 'Take Lesson Quiz', hi: 'पाठ क्विज़ दें' },
  'learn.correctWellDone': { en: 'Correct! Well done.', hi: 'सही उत्तर! शाबाश।' },
  'learn.notQuite': {
    en: 'Not quite — review the explanation below:',
    hi: 'सटीक नहीं — नीचे दिया गया स्पष्टीकरण देखें:',
  },
  'learn.personalNotesTitle': {
    en: 'My Personal Lesson Notes',
    hi: 'मेरे व्यक्तिगत पाठ नोट्स',
  },
  'learn.savedToast': { en: 'Saved to device!', hi: 'डिवाइस पर सहेजा गया!' },
  'learn.notesHelperDesc': {
    en: 'Write your summary, formulas, or questions. Saved automatically in your browser and viewable in My Learning.',
    hi: 'अपना सारांश, सूत्र या प्रश्न लिखें। यह अपने-आप इस ब्राउज़र में सहेजा जाता है और माई लर्निंग में दिखता है।',
  },
  'learn.notesPlaceholder': {
    en: 'Write your notes for this lesson...',
    hi: 'इस पाठ के लिए अपने नोट्स लिखें...',
  },
  'learn.viewAllNotes': {
    en: 'View all notes in My Learning',
    hi: 'माई लर्निंग में सभी नोट्स देखें',
  },
  'learn.saveNote': { en: 'Save Note', hi: 'नोट सहेजें' },
  'learn.finishViewLearning': {
    en: 'Finish & View My Learning',
    hi: 'पूरा करें और माई लर्निंग देखें',
  },

  // Search Page
  'search.eyebrow': { en: 'Unified Search', hi: 'संपूर्ण खोज' },
  'search.title': {
    en: 'Search Courses, Class 8–12 & Skills',
    hi: 'कोर्स, कक्षा 8–12 और कौशल खोजें',
  },
  'search.subtitle': {
    en: 'Instant search across {courses} skill courses, {chapters} NCERT chapters, and {skills} AI mentor skill tracks.',
    hi: '{courses} कौशल कोर्स, {chapters} NCERT अध्याय और {skills} AI मेंटर कौशल पथों में तुरंत खोजें।',
  },
  'search.placeholder': {
    en: 'Search by topic, subject, course, or skill (e.g. Class 8 Science, Python, Figma)…',
    hi: 'विषय, पाठ, कोर्स या कौशल खोजें (जैसे Class 8 Science, Python, Figma)…',
  },
  'search.inputAria': {
    en: 'Search across courses, chapters, and skills',
    hi: 'कोर्स, अध्याय और कौशल खोजें',
  },
  'search.clearAria': { en: 'Clear search', hi: 'खोज साफ़ करें' },
  'search.quickPicks': { en: 'Quick picks:', hi: 'त्वरित सुझाव:' },
  'search.categoriesAria': { en: 'Result categories', hi: 'परिणाम श्रेणियाँ' },
  'search.tab.all': { en: 'All ({count})', hi: 'सभी ({count})' },
  'search.tab.courses': { en: 'Courses ({count})', hi: 'कोर्स ({count})' },
  'search.tab.chapters': { en: 'Class 8–12 ({count})', hi: 'कक्षा 8–12 ({count})' },
  'search.tab.skills': { en: 'Skill Mentors ({count})', hi: 'स्किल मेंटर ({count})' },
  'search.filterLevelAria': {
    en: 'Filter courses by level',
    hi: 'स्तर के अनुसार कोर्स फ़िल्टर करें',
  },
  'search.courseLevelAll': { en: 'Course Level: All', hi: 'कोर्स स्तर: सभी' },
  'search.filterClassAria': {
    en: 'Filter chapters by class',
    hi: 'कक्षा के अनुसार अध्याय फ़िल्टर करें',
  },
  'search.classAll': { en: 'Class: All (8–12)', hi: 'कक्षा: सभी (8–12)' },
  'search.filterSkillAria': {
    en: 'Filter skills by category',
    hi: 'श्रेणी के अनुसार कौशल फ़िल्टर करें',
  },
  'search.skillCatAll': { en: 'Skill Category: All', hi: 'कौशल श्रेणी: सभी' },
  'search.emptyTitle': {
    en: 'No matching items found for “{query}”.',
    hi: '“{query}” के लिए कोई परिणाम नहीं मिला।',
  },
  'search.emptyDesc': {
    en: 'Try another keyword or ask Sarthi AI directly for help on this topic.',
    hi: 'कोई अन्य शब्द आज़माएँ या इस विषय पर सीधे सारथी AI से मदद माँगें।',
  },
  'search.resetFilters': { en: 'Reset Filters', hi: 'फ़िल्टर रीसेट करें' },
  'search.seeAllCourses': { en: 'See all {count} courses', hi: 'सभी {count} कोर्स देखें' },
  'search.chaptersHeading': {
    en: 'Class 8–12 Chapters ({count})',
    hi: 'कक्षा 8–12 अध्याय ({count})',
  },
  'search.seeAllChapters': { en: 'See all {count} chapters', hi: 'सभी {count} अध्याय देखें' },
  'search.studyChapter': { en: 'Study Chapter', hi: 'अध्याय पढ़ें' },
  'search.mentorsHeading': {
    en: 'Self-Paced Skill Mentors ({count})',
    hi: 'स्व-गति स्किल मेंटर ({count})',
  },
  'search.seeAllSkills': { en: 'See all {count} skills', hi: 'सभी {count} कौशल देखें' },
  'search.approxHours': { en: '~{hours} hrs', hi: '~{hours} घंटे' },

  // Helper Desk Page
  'helper.tile.myClassTitle': { en: 'Class 8–12 Study Hub', hi: 'कक्षा 8–12 अध्ययन केंद्र' },
  'helper.tile.myClassDesc': {
    en: 'Open NCERT chapter videos, notes, and quizzes.',
    hi: 'NCERT अध्याय वीडियो, नोट्स और क्विज़ खोलें।',
  },
  'helper.tile.sarthiTitle': {
    en: 'Sarthi AI Tutor (Voice + Board)',
    hi: 'सारथी AI ट्यूटर (आवाज़ + बोर्ड)',
  },
  'helper.tile.sarthiDesc': {
    en: 'Ask school doubts by typing or speaking aloud.',
    hi: 'लिखकर या बोलकर स्कूली शंकाएँ पूछें।',
  },
  'helper.tile.coursesTitle': { en: 'Free Skill Courses', hi: 'मुफ़्त कौशल कोर्स' },
  'helper.tile.coursesDesc': {
    en: 'Browse 40 job-ready & foundational skill courses.',
    hi: '40 रोज़गारोन्मुख और आधारभूत कौशल कोर्स देखें।',
  },
  'helper.tile.coachTitle': {
    en: 'AI Study & Career Coach',
    hi: 'AI अध्ययन और करियर कोच',
  },
  'helper.tile.coachDesc': {
    en: 'Scan a marksheet or enter marks for a study plan.',
    hi: 'अध्ययन योजना के लिए मार्कशीट स्कैन करें या अंक दर्ज करें।',
  },
  'helper.tile.mentorTitle': {
    en: 'Self-Paced Skill Mentor',
    hi: 'स्व-गति स्किल मेंटर',
  },
  'helper.tile.mentorDesc': {
    en: 'Pick from 22 practical skills with guided modules.',
    hi: 'मार्गदर्शित मॉड्यूल वाले 22 व्यावहारिक कौशल चुनें।',
  },
  'helper.tile.plannerTitle': {
    en: 'Exam Study Planner',
    hi: 'परीक्षा अध्ययन प्लानर',
  },
  'helper.tile.plannerDesc': {
    en: 'Build a daily revision timetable for Class 8–12.',
    hi: 'कक्षा 8–12 के लिए दैनिक रिवीज़न समय-सारणी बनाएँ।',
  },
  'helper.resetReadyMsg': {
    en: 'Ready for the next learner! Previous study history, chats, and notes were cleared, while Language ({lang}) and Theme ({theme}) stayed intact.',
    hi: 'अगले शिक्षार्थी के लिए तैयार! पिछला अध्ययन इतिहास, चैट और नोट्स हटा दिए गए, जबकि भाषा ({lang}) और थीम ({theme}) सुरक्षित रहीं।',
  },
  'helper.eyebrow': { en: 'Shared Computer Desk', hi: 'साझा कंप्यूटर डेस्क' },
  'helper.title': { en: 'Cyber-Café Helper Mode', hi: 'साइबर-कैफ़े हेल्पर मोड' },
  'helper.subtitle': {
    en: 'Designed for cyber-cafés, school computer labs, community libraries, and shared family devices. Help a student start in seconds, then clear their private session in one click before the next person sits down.',
    hi: 'साइबर-कैफ़े, स्कूल कंप्यूटर लैब, पुस्तकालय और साझा पारिवारिक उपकरणों के लिए। विद्यार्थी की मदद सेकंडों में शुरू करें और अगले व्यक्ति से पहले 1 क्लिक में निजी सत्र साफ़ करें।',
  },
  'helper.deskCounter': { en: "Today's Desk Counter", hi: 'आज का डेस्क काउंटर' },
  'helper.learnersAssisted': {
    en: 'learners assisted at this desk today',
    hi: 'विद्यार्थी आज इस डेस्क पर जुड़े',
  },
  'helper.countPlusOne': { en: 'Count +1 Learner', hi: '+1 शिक्षार्थी जोड़ें' },
  'helper.nextPersonHeading': {
    en: 'Next Person (Reset Session)',
    hi: 'अगला व्यक्ति (सत्र रीसेट करें)',
  },
  'helper.nextPersonDesc': {
    en: "Clears the current learner's course progress, quiz scores, marksheet plans, planner tasks, and Sarthi chat ({count} stored items), while keeping your desk's language and theme settings ready.",
    hi: 'वर्तमान शिक्षार्थी की कोर्स प्रगति, क्विज़ अंक, मार्कशीट योजनाएँ, प्लानर कार्य और सारथी चैट ({count} सहेजे रिकॉर्ड) साफ़ करता है, जबकि भाषा और थीम सेटिंग्स तैयार रहती हैं।',
  },
  'helper.quickDeskSetup': { en: 'Quick Desk Setup', hi: 'त्वरित डेस्क सेटअप' },
  'helper.prepareLangVoice': {
    en: 'Prepare language & voice for the student',
    hi: 'विद्यार्थी के लिए भाषा और आवाज़ तैयार करें',
  },
  'helper.stayActiveNote': {
    en: "These preferences stay active even after you reset a learner's session.",
    hi: 'सत्र रीसेट करने के बाद भी ये प्राथमिकताएँ सक्रिय रहती हैं।',
  },
  'helper.deskLangAria': { en: 'Desk default language', hi: 'डेस्क की डिफ़ॉल्ट भाषा' },
  'helper.voiceGuidancePrefix': { en: 'Voice Guidance:', hi: 'वॉइस गाइडेंस:' },
  'helper.quickLaunchEyebrow': {
    en: 'Quick Launch for Learners',
    hi: 'विद्यार्थियों के लिए त्वरित शुरुआत',
  },
  'helper.openToolHeading': {
    en: 'Open a Study Tool Directly',
    hi: 'सीधे कोई अध्ययन टूल खोलें',
  },
  'helper.launchTile': { en: 'Launch', hi: 'खोलें' },
  'errorBoundary.title': { en: 'Something went wrong', hi: 'कुछ गड़बड़ हो गई' },
  'errorBoundary.desc': {
    en: 'An unexpected error interrupted this screen. Your saved progress on this device has not been deleted.',
    hi: 'एक अनपेक्षित त्रुटि के कारण यह स्क्रीन रुक गई। इस डिवाइस पर आपकी सहेजी गई प्रगति नहीं हटाई गई है।',
  },
  'errorBoundary.reload': { en: 'Reload Page', hi: 'पेज रीलोड करें' },
  'errorBoundary.home': { en: 'Go to Home', hi: 'होम पर जाएँ' },
  'settings.backupHeading': {
    en: 'Backup & Transfer Progress (JSON)',
    hi: 'प्रगति बैकअप और ट्रांसफर (JSON)',
  },
  'settings.backupDesc': {
    en: 'Download your courses, chapter notes, quiz scores, planner tasks, and mistakes as JSON, or import a saved backup.',
    hi: 'अपने कोर्स, अध्याय नोट्स, क्विज़ अंक, प्लानर कार्य और गलतियाँ JSON फ़ाइल में डाउनलोड करें, या सहेजा बैकअप आयात करें।',
  },
  'settings.exportBtn': { en: 'Download Progress JSON', hi: 'प्रगति JSON डाउनलोड करें' },
  'settings.importBtn': { en: 'Import Backup JSON', hi: 'बैकअप JSON आयात करें' },
  'settings.exportDone': {
    en: 'Downloaded backup JSON ({count} stored records).',
    hi: 'बैकअप JSON डाउनलोड हो गया ({count} सहेजे रिकॉर्ड)।',
  },
  'settings.importConfirmTitle': {
    en: 'Overwrite current progress on this device?',
    hi: 'क्या इस डिवाइस पर वर्तमान प्रगति को बदलना है?',
  },
  'settings.importConfirmDesc': {
    en: 'Ready to import {count} records (schema v{version}). Your existing learner progress on this device will be replaced, while theme, language, and accessibility settings stay intact.',
    hi: '{count} रिकॉर्ड (स्कीमा v{version}) आयात करने के लिए तैयार हैं। इस डिवाइस की वर्तमान प्रगति बदल जाएगी, जबकि थीम, भाषा और सुगम्यता सेटिंग्स सुरक्षित रहेंगी।',
  },
  'settings.importConfirmBtn': { en: 'Yes, Import & Overwrite', hi: 'हाँ, आयात करें' },
  'settings.importDone': {
    en: 'Imported {count} progress records successfully.',
    hi: '{count} प्रगति रिकॉर्ड सफलतापूर्वक आयात किए गए।',
  },
  'settings.importErrTooLarge': {
    en: 'Backup file exceeds the 2 MB size limit.',
    hi: 'बैकअप फ़ाइल 2 MB सीमा से बड़ी है।',
  },
  'settings.importErrInvalidJson': {
    en: 'Selected file is not valid JSON.',
    hi: 'चुनी गई फ़ाइल मान्य JSON नहीं है।',
  },
  'settings.importErrFormat': {
    en: 'Unrecognized backup file structure.',
    hi: 'बैकअप फ़ाइल संरचना अमान्य है।',
  },
  'settings.importErrVersion': {
    en: 'Unsupported backup schema version.',
    hi: 'इस बैकअप का स्कीमा संस्करण समर्थित नहीं है।',
  },
  'settings.importErrNoData': {
    en: 'No valid learner progress keys found in that file.',
    hi: 'इस फ़ाइल में कोई मान्य विद्यार्थी प्रगति डेटा नहीं मिला।',
  },
  'settings.importErrEntry': {
    en: 'Invalid data format for record "{key}".',
    hi: 'रिकॉर्ड "{key}" का डेटा प्रारूप अमान्य है।',
  },
  'video.openOnYoutube': {
    en: 'Video not loading? Open on YouTube',
    hi: 'वीडियो नहीं चल रहा? YouTube पर खोलें',
  },
  'myLearning.dueSectionTitle': {
    en: 'Due Today — Recall Review',
    hi: 'आज देय — रिकॉल अभ्यास',
  },
  'myLearning.dueSectionDesc': {
    en: 'Active recall strengthens memory: try answering from memory before revealing.',
    hi: 'सक्रिय रिकॉल याददाश्त मज़बूत करता है: उत्तर देखने से पहले अपने मन में जवाब सोचें।',
  },
  'myLearning.dueRemainingBadge': {
    en: '{count} due today',
    hi: 'आज {count} देय',
  },
  'myLearning.caughtUpTitle': {
    en: 'All caught up for today!',
    hi: 'आज की सभी समीक्षाएँ पूरी हो गईं!',
  },
  'myLearning.caughtUpDesc': {
    en: 'No mistakes are due right now. Scheduled cards will return automatically based on their Leitner box intervals.',
    hi: 'अभी कोई गलती समीक्षा के लिए देय नहीं है। सभी कार्ड अपने लाइटनर बॉक्स अंतराल के अनुसार वापस आएँगे।',
  },
  'myLearning.caughtUpNextIn': {
    en: 'Next scheduled review in {days} day(s).',
    hi: 'अगली निर्धारित समीक्षा {days} दिन बाद।',
  },
  'myLearning.recallPromptHint': {
    en: 'Recall the correct concept and answer mentally, then reveal to check:',
    hi: 'सही अवधारणा और उत्तर मन में याद करें, फिर जाँचने के लिए उत्तर देखें:',
  },
  'myLearning.revealAnswer': { en: 'Reveal Answer', hi: 'उत्तर देखें' },
  'myLearning.gotItBtn': {
    en: 'Got it (Box {nextBox})',
    hi: 'याद था (बॉक्स {nextBox})',
  },
  'myLearning.missedItBtn': {
    en: 'Missed it (Box 1)',
    hi: 'भूल गया (बॉक्स 1)',
  },
  'myLearning.recallMovedToast': {
    en: 'Moved to Box {box} — scheduled again in {days} day(s).',
    hi: 'बॉक्स {box} में भेजा गया — अगली समीक्षा {days} दिन बाद।',
  },
  'myLearning.recallMissedToast': {
    en: 'Reset to Box 1 — scheduled again in 1 day.',
    hi: 'बॉक्स 1 पर रीसेट किया गया — 1 दिन बाद फिर समीक्षा होगी।',
  },
  'myLearning.sr.boxDue': {
    en: 'Box {box} · Due today',
    hi: 'बॉक्स {box} · आज देय',
  },
  'myLearning.sr.boxScheduled': {
    en: 'Box {box} · Next in {days}d',
    hi: 'बॉक्स {box} · {days} दिन में',
  },
  'tutor.contextChip': {
    en: 'Context: Class {level} {subject}, Ch {number} (AI-generated, not official NCERT text)',
    hi: 'संदर्भ: कक्षा {level} {subject}, अध्याय {number} (AI-जनित, आधिकारिक NCERT पाठ नहीं)',
  },
  'tutor.photoDoubtBtn': { en: 'Photo Doubt', hi: 'फ़ोटो शंका' },
  'tutor.photoDoubtAria': {
    en: 'Upload a photo of your study question',
    hi: 'अपने प्रश्न की फ़ोटो अपलोड करें',
  },
  'tutor.photoConsentAria': {
    en: 'Photo doubt scan consent',
    hi: 'फ़ोटो शंका स्कैन सहमति',
  },
  'tutor.photoConsentHeading': {
    en: 'Permission needed before uploading your question photo',
    hi: 'प्रश्न की फ़ोटो अपलोड करने से पहले अनुमति आवश्यक है',
  },
  'tutor.photoWhatText': {
    en: 'The resized photo you choose, solely to read the printed or written question text.',
    hi: 'आपके द्वारा चुनी गई रीसाइज़ की गई फ़ोटो, केवल प्रश्न का पाठ पढ़ने के लिए।',
  },
  'tutor.photoNoStorePart2': {
    en: '). Only the extracted question text that you confirm is used to ask Sarthi.',
    hi: 'में नहीं)। केवल आपके द्वारा जाँचा गया प्रश्न पाठ सारथी से पूछने के लिए उपयोग होता है।',
  },
  'tutor.photoSessionNote': {
    en: 'Asked once per browser session. You can also type or speak your question below without uploading a photo.',
    hi: 'प्रति ब्राउज़र सत्र एक बार पूछा जाता है। आप बिना फ़ोटो अपलोड किए नीचे सीधे लिख या बोल भी सकते हैं।',
  },
  'tutor.photoDeclineBtn': {
    en: 'Cancel — Type Question',
    hi: 'रद्द करें — स्वयं लिखें',
  },
  'tutor.photoReading': {
    en: 'Reading question text from your photo…',
    hi: 'फ़ोटो से प्रश्न पढ़ा जा रहा है…',
  },
  'tutor.photoConfirmLabel': {
    en: 'Question extracted from your photo — confirm or edit before Sarthi solves it:',
    hi: 'फ़ोटो से पढ़ा गया प्रश्न — हल करने से पहले जाँचें या संपादित करें:',
  },
  'tutor.photoConfirmSolve': { en: 'Confirm & Solve', hi: 'पुष्टि करें और हल करें' },
  'tutor.photoDiscard': { en: 'Discard', hi: 'हटाएँ' },
  'planner.takeMockTestLink': {
    en: 'Take Timed Mock Test →',
    hi: 'समयबद्ध मॉक टेस्ट दें →',
  },
  'myClass.subjectMockTestLink': {
    en: 'Subject Mock Test →',
    hi: 'विषय मॉक टेस्ट →',
  },
  'myLearning.mock.title': {
    en: 'Class 8–12 Subject Mock Tests (Timed)',
    hi: 'कक्षा 8–12 विषय मॉक टेस्ट (समयबद्ध)',
  },
  'myLearning.mock.desc': {
    en: 'Practice in timed exam mode using existing chapter quizzes and daily questions for your chosen class and subject. Scores and mistakes save automatically.',
    hi: 'चुनी हुई कक्षा और विषय के अध्याय क्विज़ तथा दैनिक प्रश्नों से समयबद्ध परीक्षा मोड में अभ्यास करें। अंक और गलतियाँ अपने-आप सहेजी जाती हैं।',
  },
  'myLearning.mock.classAria': { en: 'Mock test class', hi: 'मॉक टेस्ट कक्षा' },
  'myLearning.mock.subjectAria': { en: 'Mock test subject', hi: 'मॉक टेस्ट विषय' },
  'myLearning.mock.countLabel': { en: 'Questions', hi: 'प्रश्न' },
  'myLearning.mock.allOption': { en: 'All ({count})', hi: 'सभी ({count})' },
  'myLearning.mock.readySummary': {
    en: '{picked} of {total} available questions ready · ~{mins} min timed mode',
    hi: 'उपलब्ध {total} में से {picked} प्रश्न तैयार · ~{mins} मिनट समयबद्ध मोड',
  },
  'myLearning.mock.noneAvailable': {
    en: 'No quiz questions are available offline for Class {level} {subject} yet. Visit My Class to read or cache a chapter quiz first.',
    hi: 'कक्षा {level} {subject} के लिए अभी कोई ऑफ़लाइन क्विज़ प्रश्न उपलब्ध नहीं है। पहले माई क्लास में कोई अध्याय क्विज़ खोलें या कैश करें।',
  },
  'myLearning.mock.startBtn': {
    en: 'Start Timed Mock Test',
    hi: 'समयबद्ध मॉक टेस्ट शुरू करें',
  },
  'myLearning.mock.recentScores': {
    en: 'Recent Subject Mock Scores',
    hi: 'हाल के विषय मॉक टेस्ट अंक',
  },
  'ai.disclaimerHelpLink': {
    en: 'Need support or someone to talk to?',
    hi: 'सहायता या किसी से बात करने की ज़रूरत है?',
  },
  'ai.disclaimerTermsLink': {
    en: 'Terms of use',
    hi: 'उपयोग की शर्तें',
  },
  'ai.error.blockedHelpLink': {
    en: 'View support & helplines',
    hi: 'सहायता और हेल्पलाइन देखें',
  },
  'support.heading': {
    en: 'Support is available right now',
    hi: 'अभी सहायता उपलब्ध है',
  },
  'support.studyCanWait': {
    en: 'Studying can wait — your safety comes first.',
    hi: 'पढ़ाई इंतज़ार कर सकती है — आपकी सुरक्षा सबसे पहले है।',
  },
  'support.viewHelpPage': {
    en: 'More support options →',
    hi: 'अधिक सहायता विकल्प →',
  },
  'support.hintText': {
    en: 'If things feel heavy or stressful, talking to a trusted adult helps. Free confidential support:',
    hi: 'यदि आप दबाव या परेशानी महसूस कर रहे हैं, तो किसी भरोसेमंद वयस्क से बात करना मदद करता है। निःशुल्क सहायता:',
  },
  'support.hintHelplinesLink': {
    en: 'Support & Helplines →',
    hi: 'सहायता और हेल्पलाइन →',
  },
  'help.kicker': {
    en: 'Student Wellbeing & Support',
    hi: 'छात्र सहायता और देखभाल',
  },
  'help.navLabel': {
    en: 'Support & Helplines',
    hi: 'सहायता और हेल्पलाइन',
  },
  'help.title': {
    en: 'Someone is ready to listen and help',
    hi: 'कोई आपकी बात सुनने और मदद करने के लिए तैयार है',
  },
  'help.subtitle': {
    en: 'If you are feeling overwhelmed, hopeless, scared, or thinking about hurting yourself, please pause studying and reach out right away.',
    hi: 'यदि आप बहुत परेशान, निराश या डरे हुए महसूस कर रहे हैं, या खुद को नुकसान पहुँचाने का सोच रहे हैं, तो कृपया पढ़ाई रोककर तुरंत किसी से बात करें।',
  },
  'help.talkAdultTitle': {
    en: 'Talk to a trusted adult near you',
    hi: 'अपने पास किसी भरोसेमंद वयस्क से बात करें',
  },
  'help.talkAdultBody': {
    en: 'Please tell a parent, guardian, elder sibling, teacher, or school counsellor how you are feeling right now. You do not have to carry heavy feelings alone.',
    hi: 'कृपया अभी अपने माता-पिता, अभिभावक, बड़े भाई-बहन, शिक्षक या स्कूल काउंसलर को बताएँ कि आप कैसा महसूस कर रहे हैं। आपको यह सब अकेले सहने की ज़रूरत नहीं है।',
  },
  'help.helplinesHeading': {
    en: 'Free Helplines in India',
    hi: 'भारत में निःशुल्क हेल्पलाइन नंबर',
  },
  'help.callBtn': {
    en: 'Call {number}',
    hi: '{number} पर कॉल करें',
  },
  'help.disclaimerNote': {
    en: 'स्वYAM is an educational study companion and is not an emergency medical or counselling service. Call 112 in immediate danger.',
    hi: 'स्वYAM केवल एक पढ़ाई सहायक ऐप है और यह आपातकालीन चिकित्सा या काउंसलिंग सेवा नहीं है। तुरंत खतरे में 112 पर कॉल करें।',
  },
  'chat.clearChats': {
    en: 'Clear my chats',
    hi: 'मेरी चैट मिटाएँ',
  },
  'coach.ocrRedactTip': {
    en: 'Privacy tip: Hide or crop out your full name, roll number, and school name before uploading if you can.',
    hi: 'गोपनीयता सुझाव: हो सके तो अपलोड करने से पहले अपना पूरा नाम, रोल नंबर और स्कूल का नाम छिपा लें या क्रॉप कर दें।',
  },
  'aiConsent.title': {
    en: 'Before using Sarthi Live AI',
    hi: 'सारथी लाइव AI उपयोग करने से पहले',
  },
  'aiConsent.whatSent': {
    en: 'What is sent: Your question (and a photo only if you choose one) goes to our server and then to Google’s AI service to write an answer. We do not save your questions on our server.',
    hi: 'क्या भेजा जाता है: उत्तर बनाने के लिए आपका प्रश्न (और यदि आप चुनें तो केवल वह फ़ोटो) हमारे सर्वर और फिर Google की AI सेवा पर जाता है। हम आपके प्रश्न सर्वर पर सहेजते नहीं हैं।',
  },
  'aiConsent.doNotType': {
    en: 'Please do not type your full name, phone number, home address, school ID, or secrets. Ask a parent, guardian, or teacher if you are unsure.',
    hi: 'कृपया अपना पूरा नाम, फ़ोन नंबर, घर का पता, स्कूल ID या कोई गोपनीय जानकारी न लिखें। यदि आप सुनिश्चित नहीं हैं तो माता-पिता, अभिभावक या शिक्षक से पूछें।',
  },
  'aiConsent.sharedQuestion': {
    en: 'Are you using a shared computer (cyber café, school lab, or library)?',
    hi: 'क्या आप किसी साझा कंप्यूटर (साइबर कैफ़े, स्कूल लैब या लाइब्रेरी) का उपयोग कर रहे हैं?',
  },
  'aiConsent.sharedYes': {
    en: 'Yes, shared computer (keep chats in this tab only — cleared when closed)',
    hi: 'हाँ, साझा कंप्यूटर (चैट केवल इसी टैब में रखें — बंद करते ही मिट जाए)',
  },
  'aiConsent.sharedNo': {
    en: 'No, my own device (expire saved AI chats automatically after 14 days)',
    hi: 'नहीं, मेरा अपना डिवाइस (सहेजी गई AI चैट 14 दिनों में स्वतः हट जाएँ)',
  },
  'aiConsent.acceptBtn': {
    en: 'I understand, turn on AI',
    hi: 'मैं समझ गया/गई, AI चालू करें',
  },
  'aiConsent.declineBtn': {
    en: 'No thanks, use offline mode',
    hi: 'नहीं धन्यवाद, ऑफ़लाइन मोड चुनें',
  },
  'settings.sharedDeviceHeading': {
    en: 'Shared Computer vs. Personal Device',
    hi: 'साझा कंप्यूटर बनाम व्यक्तिगत डिवाइस',
  },
  'settings.sharedDeviceDesc': {
    en: 'Choose how AI chats and generated study plans stay on this browser. On shared devices, data uses sessionStorage only and disappears when the tab closes; on personal devices, AI chats and AI-generated packs/plans expire automatically after 14 days.',
    hi: 'चुनें कि AI चैट और बनी हुई अध्ययन योजनाएँ इस ब्राउज़र में कैसे रहेंगी। साझा कंप्यूटर पर डेटा केवल sessionStorage में रहता है और टैब बंद होते ही मिट जाता है; व्यक्तिगत डिवाइस पर यह 14 दिनों बाद स्वतः हट जाता है।',
  },
  'settings.sharedYesBadge': {
    en: 'Shared computer mode active (sessionStorage only)',
    hi: 'साझा कंप्यूटर मोड सक्रिय (केवल sessionStorage)',
  },
  'settings.sharedNoBadge': {
    en: 'Personal device mode (14-day localStorage auto-expiry)',
    hi: 'व्यक्तिगत डिवाइस मोड (14-दिन में स्वतः समाप्ति)',
  },
  'settings.sharedToggleToYes': {
    en: 'Switch to shared computer (this tab only)',
    hi: 'साझा कंप्यूटर मोड चुनें (केवल यह टैब)',
  },
  'settings.sharedToggleToNo': {
    en: 'Switch to personal device (14-day limit)',
    hi: 'व्यक्तिगत डिवाइस चुनें (14-दिन सीमा)',
  },
  'settings.aiConsentHeading': {
    en: 'Live AI Permission',
    hi: 'लाइव AI अनुमति',
  },
  'settings.aiConsentActive': {
    en: 'Live AI notice accepted on this browser (version {version}).',
    hi: 'इस ब्राउज़र में लाइव AI सूचना स्वीकार की गई है (संस्करण {version})।',
  },
  'settings.aiConsentInactive': {
    en: 'Live AI is currently paused until you accept the AI notice before asking.',
    hi: 'जब तक आप पूछने से पहले AI सूचना स्वीकार नहीं करते, लाइव AI रुका हुआ है।',
  },
  'settings.withdrawConsentBtn': {
    en: 'Withdraw AI consent',
    hi: 'AI अनुमति वापस लें',
  },
  'settings.withdrawConsentDone': {
    en: 'AI consent withdrawn and saved Sarthi chats cleared.',
    hi: 'AI अनुमति वापस ले ली गई है और सहेजी गई सारथी चैट मिटा दी गई हैं।',
  },
  'footer.privacyLink': { en: 'Privacy', hi: 'गोपनीयता' },
  'footer.termsLink': { en: 'Terms', hi: 'शर्तें' },
  'footer.aboutLink': { en: 'About', hi: 'परिचय' },
  'footer.affiliationNotice': {
    en: 'स्वYAM is an independent project. It is not affiliated with, endorsed by or sponsored by NCERT, CBSE, SWAYAM (Government of India), YouTube or Google, or any channel, company or institute named in the app. All trademarks belong to their owners.',
    hi: 'स्वYAM एक स्वतंत्र प्रोजेक्ट है। यह NCERT, CBSE, SWAYAM (भारत सरकार), YouTube, Google या ऐप में उल्लिखित किसी भी चैनल, कंपनी या संस्थान से संबद्ध, समर्थित या प्रायोजित नहीं है। सभी ट्रेडमार्क उनके संबंधित स्वामियों के हैं।',
  },
  'legal.lastUpdatedLabel': { en: 'Last updated:', hi: 'अंतिम अद्यतन:' },
  'privacy.kicker': { en: 'Privacy & Data Practices', hi: 'गोपनीयता और डेटा जानकारी' },
  'privacy.title': { en: 'Privacy Policy (Template)', hi: 'गोपनीयता नीति (टेम्पलेट)' },
  'privacy.intro': {
    en: 'This page explains in simple language how स्वYAM handles your information in guest mode and with optional student accounts. There are no ads, no selling of data, no public profiles, and no behavioural profiling.',
    hi: 'यह पृष्ठ सरल भाषा में बताता है कि स्वYAM गेस्ट मोड और वैकल्पिक छात्र अकाउंट में आपकी जानकारी कैसे संभालता है। इसमें कोई विज्ञापन, डेटा बिक्री, सार्वजनिक प्रोफ़ाइल या व्यवहारगत प्रोफ़ाइलिंग नहीं है।',
  },
  'privacy.noAccountTitle': { en: '1. Guest Mode & Optional Accounts', hi: '1. गेस्ट मोड और वैकल्पिक अकाउंट' },
  'privacy.noAccountBody': {
    en: 'You do not need an account to study on स्वYAM. When optional accounts are turned on, students aged 13+ can sign up with an email and password (plus an optional 30-character nickname and age band such as 13–15, 16–17, or 18+—we never collect date of birth). We sync only study preferences, course/chapter progress, planner tasks, mentor plans, and your mistakes notebook. Coach school exam marks are NOT synced unless you explicitly turn on “Save my marks to my account”. AI chats, AI packs, and uploaded photos are never saved on our server.',
    hi: 'स्वYAM पर पढ़ने के लिए अकाउंट बनाना अनिवार्य नहीं है। जब वैकल्पिक अकाउंट सुविधा चालू होती है, तब 13+ आयु के छात्र ईमेल, पासवर्ड, वैकल्पिक उपनाम (अधिकतम 30 अक्षर) और आयु वर्ग (13–15, 16–17, या 18+ — जन्मतिथि कभी नहीं) के साथ साइन अप कर सकते हैं। सर्वर पर केवल अध्ययन सेटिंग्स, प्रगति, सहेजे गए कोर्स, प्लानर कार्य, मेंटर योजनाएँ और गलतियों की नोटबुक सिंक होती है। कोच विषय के अंक तब तक सिंक नहीं होते जब तक आप "मेरे अंक मेरे अकाउंट में सहेजें" विकल्प अलग से चालू न करें। AI चैट, AI प्रश्न और फ़ोटो सर्वर पर कभी सहेजे नहीं जाते।',
  },
  'privacy.storedTitle': { en: '2. What Is Stored on This Device', hi: '2. इस डिवाइस पर क्या सहेजा जाता है' },
  'privacy.storedBody': {
    en: 'If you choose “No, my own device”, study progress is kept in localStorage and AI chats/AI-generated packs expire automatically after 14 days. If you choose “Yes, shared computer”, login tokens, AI chats, and AI consent stay in sessionStorage only and disappear when the tab closes; signing out also clears local study data. Storage keys used in this app:',
    hi: 'यदि आप "मेरा अपना डिवाइस" चुनते हैं, तो अध्ययन प्रगति localStorage में रहती है और AI चैट/योजनाएँ 14 दिनों में स्वतः हट जाती हैं। "साझा कंप्यूटर" चुनने पर लॉगिन सत्र, AI चैट और सहमति केवल sessionStorage में रहती हैं और टैब बंद होते ही मिट जाती हैं; साइन आउट करने पर स्थानीय अध्ययन डेटा भी साफ हो जाता है। ऐप द्वारा उपयोग की जाने वाली स्टोरेज कुंजियाँ:',
  },
  'privacy.leavesTitle': { en: '3. What Leaves This Device', hi: '3. इस डिवाइस से बाहर क्या जाता है' },
  'privacy.leavesBody': {
    en: 'Nothing leaves your browser while you study offline chapters or saved courses without account sync. When you turn on Live AI and send a question—or choose a marksheet/doubt photo—that text or canvas-cleaned image (with EXIF metadata stripped) goes through /api/gemini to Google Gemini API, and we never save questions or photos on our server. When account sync is active, only your whitelisted study keys and consent timestamps are stored in Supabase. Thumbs up/down ratings send only action, rating, language, optional class level (8–12), and timestamp to /api/feedback.',
    hi: 'अकाउंट सिंक के बिना ऑफ़लाइन अध्याय या कोर्स देखते समय कुछ भी ब्राउज़र से बाहर नहीं जाता। जब आप लाइव AI चालू करके प्रश्न पूछते हैं या फ़ोटो चुनते हैं, तो वह पाठ या साफ़ की गई फ़ोटो (EXIF डेटा हटाकर) /api/gemini से Google Gemini API को जाती है—हम प्रश्न या फ़ोटो सर्वर पर नहीं सहेजते। अकाउंट सिंक सक्रिय होने पर केवल अनुमत अध्ययन प्रगति और सहमति रिकॉर्ड Supabase में सहेजे जाते हैं।',
  },
  'privacy.ipTitle': { en: '4. IP Addresses & Abuse Protection', hi: '4. IP पता और दुरुपयोग सुरक्षा' },
  'privacy.ipBody': {
    en: 'When a request reaches /api/gemini, /api/feedback, or guardian verification endpoints, your IP address is used solely for rate-limiting and cost protection. Before writing to Upstash Redis, the server converts the IP into an HMAC-SHA-256 hash using a secret server salt; plain IPs and account IDs are not stored in Redis, and rate-limit windows expire automatically.',
    hi: '/api/gemini, /api/feedback या अभिभावक सत्यापन अनुरोध आने पर IP पते का उपयोग केवल दर-सीमा सुरक्षा के लिए होता है। Upstash Redis में भेजने से पहले सर्वर IP और यूज़र ID को गुप्त सॉल्ट के साथ HMAC-SHA-256 हैश में बदल देता है; सामान्य IP नहीं सहेजे जाते।',
  },
  'privacy.thirdPartyTitle': { en: '5. Processors, Region, Backups & Retention', hi: '5. सेवा प्रदाता, क्षेत्र, बैकअप और डेटा रखने की अवधि' },
  'privacy.thirdPartyBody': {
    en: 'Hosting runs on Vercel; rate limiting runs on Upstash Redis; Live AI (when enabled) calls Google Gemini API; optional student accounts and synced study state use Supabase (configured by the project operator for the Mumbai / ap-south-1 region when available); guardian confirmation emails (when enabled) use the configured transactional email provider (such as Resend); lesson videos use YouTube privacy-enhanced embeds (youtube-nocookie.com); and optional Plausible analytics stays off by default. When retention cleanup is enabled, accounts inactive beyond the configured retention period (default 365 days) are automatically deleted. If you delete your account or revoke guardian consent, active database rows cascade-delete immediately, though encrypted snapshots may remain inside infrastructure provider backups for a short rolling window before expiring.',
    hi: 'होस्टिंग Vercel पर, दर-सीमा Upstash Redis पर, लाइव AI (यदि चालू हो) Google Gemini API पर, वैकल्पिक छात्र अकाउंट Supabase पर (संचालक द्वारा उपलब्ध होने पर मुंबई / ap-south-1 क्षेत्र में), और अभिभावक ईमेल (यदि चालू हो) अनुमत ईमेल प्रदाता (जैसे Resend) पर चलते हैं। पाठ वीडियो youtube-nocookie.com का उपयोग करते हैं। निष्क्रिय अकाउंट सफाई चालू होने पर 365 दिनों से अधिक निष्क्रिय अकाउंट हटा दिए जाते हैं। अकाउंट हटाने पर सभी सक्रिय डेटाबेस पंक्तियाँ तुरंत हट जाती हैं, हालाँकि प्रदाता के स्वचालित बैकअप में सीमित समय तक प्रतियाँ रह सकती हैं।',
  },
  'privacy.controlTitle': { en: '6. Deleting Data & Withdrawing Consent', hi: '6. डेटा हटाना और सहमति वापस लेना' },
  'privacy.controlBody': {
    en: 'You can clear AI chats anytime using “Clear my chats”, withdraw AI/sync/marks consent in Settings or Account, download your synced data as JSON, erase this browser’s data in Settings or Cyber-Café Helper Mode, or permanently delete your entire account and all cloud rows from Account.',
    hi: 'आप चैट में "मेरी चैट मिटाएँ", सेटिंग्स या अकाउंट में सहमति वापस लें, डेटा JSON में डाउनलोड करें, इस डिवाइस से डेटा साफ़ करें, या अकाउंट पृष्ठ से अपना पूरा अकाउंट व क्लाउड डेटा स्थायी रूप से हटा सकते हैं।',
  },
  'privacy.parentsTitle': { en: '7. Parent & Guardian Consent for Students Under 18', hi: '7. 18 वर्ष से कम छात्रों के लिए अभिभावक सहमति' },
  'privacy.parentsBody': {
    en: 'Students under 13 cannot create accounts. Sign-up for students aged 13–17 stays turned off in production until an approved parent/guardian verification method is connected. When enabled, a minor’s account remains pending_guardian until verified (guardian emails are stored only as HMAC hashes and links expire in 7 days), and every guardian email includes a revoke link that deletes the account. Even as a guest, students under 18 should ask a parent or teacher before enabling Live AI and should never type personal contact details.',
    hi: '13 वर्ष से कम छात्र अकाउंट नहीं बना सकते। 13–17 वर्ष के छात्रों का साइन-अप उत्पादन में तब तक बंद रहता है जब तक अनुमोदित अभिभावक सत्यापन जुड़ न जाए। चालू होने पर भी अभिभावक पुष्टि तक अकाउंट प्रतीक्षा स्थिति में रहता है (अभिभावक ईमेल केवल हैश रूप में रहता है और लिंक 7 दिनों में समाप्त होता है), और हर ईमेल में अकाउंट तुरंत हटाने का रद्द लिंक होता है।',
  },
  'privacy.grievanceTitle': { en: '8. Contact & Grievance Officer', hi: '8. संपर्क और शिकायत अधिकारी' },
  'privacy.grievancePending': {
    en: 'Grievance officer and contact details will be added here before public launch.',
    hi: 'सार्वजनिक लॉन्च से पहले शिकायत अधिकारी और संपर्क विवरण यहाँ जोड़े जाएँगे।',
  },
  'privacy.grievanceNameLabel': { en: 'Grievance Officer:', hi: 'शिकायत अधिकारी:' },
  'privacy.grievanceEmailLabel': { en: 'Email:', hi: 'ईमेल:' },
  'privacy.grievanceResponseLabel': { en: 'Response time:', hi: 'प्रतिक्रिया समय:' },
  'privacy.operatorLabel': { en: 'Operated by:', hi: 'संचालक:' },
  'terms.kicker': { en: 'Terms of Use', hi: 'उपयोग की शर्तें' },
  'terms.title': { en: 'Terms of Use (Template)', hi: 'उपयोग की शर्तें (टेम्पलेट)' },
  'terms.intro': {
    en: 'By using स्वYAM (in guest mode or with an optional account), students, parents, and teachers agree to these simple rules designed to keep studying honest and safe.',
    hi: 'स्वYAM का उपयोग करके (गेस्ट मोड या वैकल्पिक अकाउंट के साथ) छात्र, अभिभावक और शिक्षक पढ़ाई को सुरक्षित और स्पष्ट रखने के इन नियमों से सहमत होते हैं।',
  },
  'terms.aiTitle': { en: '1. AI Mistakes & Study Verification', hi: '1. AI की सीमाएँ और पाठ्यपुस्तक से जाँच' },
  'terms.aiBody': {
    en: 'Sarthi uses AI models and offline heuristics that can get formulas, facts, translations, or steps wrong. It is not a substitute for your school teachers, NCERT textbooks, or official exam boards.',
    hi: 'सारथी AI और ऑफ़लाइन नियमों का उपयोग करता है जो सूत्र, तथ्य या चरण गलत बता सकते हैं। यह आपके शिक्षकों, NCERT पाठ्यपुस्तकों या परीक्षा बोर्ड का विकल्प नहीं है।',
  },
  'terms.adviceTitle': { en: '2. Not Professional or Emergency Advice', hi: '2. चिकित्सा, कानूनी या मानसिक-स्वास्थ्य सलाह नहीं' },
  'terms.adviceBody': {
    en: 'Content here is for educational study practice only. It is not medical, legal, psychological, mental-health, financial, or career-guarantee advice. If you feel overwhelmed or unsafe, pause studying and visit the Support & Helplines page (/help) or speak with a trusted adult.',
    hi: 'यहाँ दी गई सामग्री केवल शैक्षिक अभ्यास के लिए है—यह चिकित्सा, कानूनी या मानसिक-स्वास्थ्य सलाह नहीं है। यदि आप बहुत परेशान हैं, तो कृपया पढ़ाई रोककर सहायता पृष्ठ (/help) देखें या किसी भरोसेमंद वयस्क से बात करें।',
  },
  'terms.sampleTitle': { en: '3. Sample Listings & No Exam/Job Guarantees', hi: '3. नमूना विवरण और परिणाम की कोई गारंटी नहीं' },
  'terms.sampleBody': {
    en: 'Course cards, instructors, prices, durations, job-demand notes, and completion badges in स्वYAM are illustrative sample data only—never real admissions, verified job offers, or official NSDC/government certificates. We make no guarantee regarding exam marks, admissions, or employment.',
    hi: 'ऐप में दिखाए गए कोर्स, प्रशिक्षक, शुल्क, नौकरी संबंधी नोट्स और बैज केवल उदाहरण (डेमो) हैं—ये वास्तविक ऑफर या आधिकारिक प्रमाणपत्र नहीं हैं। हम परीक्षा अंकों या रोजगार की कोई गारंटी नहीं देते।',
  },
  'terms.useTitle': { en: '4. Optional Accounts & Acceptable Use', hi: '4. वैकल्पिक अकाउंट और उचित उपयोग' },
  'terms.useBody': {
    en: 'Accounts are optional, restricted to ages 13+ (with under-18 accounts subject to guardian confirmation when enabled), and intended strictly for personal study progress sync. Use a strong password, keep shared computers in session-only mode, and do not attempt to bypass rate limits, guardian checks, or inject malicious content.',
    hi: 'अकाउंट वैकल्पिक हैं, केवल 13+ आयु वर्ग के लिए हैं (चालू होने पर 18 वर्ष से कम के लिए अभिभावक पुष्टि सहित), और केवल व्यक्तिगत अध्ययन प्रगति सिंक के लिए हैं। मज़बूत पासवर्ड रखें, साझा कंप्यूटर पर सेशन-ओनली मोड चुनें, और दर-सीमा या सुरक्षा नियमों को तोड़ने का प्रयास न करें।',
  },
  'terms.lawTitle': { en: '5. Governing Law & Liability', hi: '5. लागू कानून और उत्तरदायित्व' },
  'about.kicker': { en: 'About स्वYAM', hi: 'स्वYAM के बारे में' },
  'about.title': { en: 'Independent Study Companion for Class 8–12', hi: 'कक्षा 8–12 के लिए स्वतंत्र अध्ययन साथी' },
  'about.lead': {
    en: 'स्वYAM helps school students across India revise Class 8–12 chapters, explore practical skill tracks, plan revision schedules, and optionally ask an AI tutor step-by-step doubts—even with limited connectivity.',
    hi: 'स्वYAM भारत भर के विद्यार्थियों को कक्षा 8–12 के अध्याय दोहराने, व्यावहारिक कौशल सीखने, अध्ययन योजना बनाने और वैकल्पिक AI ट्यूटर से प्रश्न पूछने में मदद करता है।',
  },
  'about.privacyFirstTitle': { en: 'Offline-First Guest Mode + Optional Sync', hi: 'ऑफ़लाइन-प्रथम गेस्ट मोड और वैकल्पिक सिंक' },
  'about.privacyFirstBody': {
    en: 'All core study tools work on your device with no login. When accounts are enabled by the operator, learners aged 13+ can optionally sync whitelisted study progress across devices with export, consent withdrawal, and full deletion controls—while AI chats and photos always stay off cloud sync.',
    hi: 'सभी मुख्य अध्ययन उपकरण बिना लॉगिन के आपके डिवाइस पर काम करते हैं। संचालक द्वारा अकाउंट सुविधा चालू किए जाने पर 13+ विद्यार्थी वैकल्पिक रूप से केवल अपनी अनुमत प्रगति सिंक कर सकते हैं, डेटा डाउनलोड या हटा सकते हैं—जबकि AI चैट और फ़ोटो कभी क्लाउड पर सिंक नहीं होते।',
  },
  'about.independenceTitle': { en: 'Independent Status', hi: 'स्वतंत्र स्थिति' },
  'about.ownerHeading': { en: 'Project Operator & Contact', hi: 'परियोजना संचालक और संपर्क' },
  'about.ownerPending': {
    en: 'Operator and contact details will be added here before public launch.',
    hi: 'सार्वजनिक लॉन्च से पहले संचालक और संपर्क विवरण यहाँ जोड़े जाएँगे।',
  },
  'about.linksHeading': { en: 'Transparency & Support Links', hi: 'पारदर्शिता और सहायता लिंक' },
  // Account & Auth UI (WP3 / WP4 / WP5 / WP8)
  'nav.account': { en: 'Account', hi: 'अकाउंट' },
  'nav.accessibility': { en: 'Accessibility', hi: 'सुगम्यता' },
  'nav.signIn': { en: 'Sign in', hi: 'साइन इन' },
  'nav.signUp': { en: 'Sign up', hi: 'साइन अप' },
  'auth.accountsDisabledTitle': {
    en: 'Accounts are turned off right now',
    hi: 'अकाउंट सुविधा अभी बंद है',
  },
  'auth.accountsDisabledDesc': {
    en: 'You can study chapters, take quizzes, and save progress on this device without creating an account.',
    hi: 'आप बिना अकाउंट बनाए भी अध्याय पढ़ सकते हैं, क्विज़ दे सकते हैं और अपनी प्रगति इसी डिवाइस पर सहेज सकते हैं।',
  },
  'auth.continueGuest': {
    en: 'Continue as guest',
    hi: 'अतिथि के रूप में जारी रखें',
  },
  'auth.emailLabel': { en: 'Email address', hi: 'ईमेल पता' },
  'auth.passwordLabel': { en: 'Password', hi: 'पासवर्ड' },
  'auth.passwordHint': {
    en: 'Use at least 10 characters. Avoid easy sequences like 1234567890 or password123.',
    hi: 'कम से कम 10 अक्षर रखें। 1234567890 या password123 जैसे आसान पासवर्ड न चुनें।',
  },
  'auth.nicknameLabel': {
    en: 'Optional nickname (max 30 characters)',
    hi: 'वैकल्पिक उपनाम (अधिकतम 30 अक्षर)',
  },
  'auth.nicknameHint': {
    en: 'Avoid typing your full real name or school name.',
    hi: 'कृपया अपना पूरा वास्तविक नाम या स्कूल का नाम न लिखें।',
  },
  'auth.captchaLabel': { en: 'Quick check to confirm you are a person', hi: 'सत्यापन जाँच' },
  'auth.captchaRequired': {
    en: 'Please complete the verification check above first.',
    hi: 'कृपया पहले ऊपर दी गई सत्यापन जाँच पूरी करें।',
  },
  'auth.captchaLoadError': {
    en: 'Could not load the verification check. Please refresh and try again.',
    hi: 'सत्यापन जाँच लोड नहीं हो सकी। कृपया पृष्ठ रीफ़्रेश करके फिर प्रयास करें।',
  },
  'auth.sharedDeviceQuestion': {
    en: 'Are you on a shared computer?',
    hi: 'क्या आप साझा कंप्यूटर उपयोग कर रहे हैं?',
  },
  'auth.sharedDeviceHint': {
    en: 'Choose Yes in a cyber café, school lab, or shared phone so your sign-in stays only until this tab closes.',
    hi: 'साइबर कैफ़े, स्कूल लैब या साझा फ़ोन में "हाँ" चुनें ताकि टैब बंद होते ही आपका साइन-इन हट जाए।',
  },
  'auth.pwErrorShort': {
    en: 'Please choose a password with at least 10 characters.',
    hi: 'कृपया कम से कम 10 अक्षरों का पासवर्ड चुनें।',
  },
  'auth.pwErrorLong': {
    en: 'Password must be 128 characters or fewer.',
    hi: 'पासवर्ड 128 अक्षरों या उससे कम का होना चाहिए।',
  },
  'auth.pwErrorCommon': {
    en: 'That password is too common or easy to guess. Please pick a stronger one.',
    hi: 'यह पासवर्ड बहुत सामान्य है। कृपया कोई अलग और मज़बूत पासवर्ड चुनें।',
  },
  'auth.invalidEmail': {
    en: 'Please enter a valid email address.',
    hi: 'कृपया एक सही ईमेल पता दर्ज करें।',
  },
  'auth.rateLimited': {
    en: 'Too many attempts right now. Please wait a minute and try again.',
    hi: 'अभी बहुत अधिक प्रयास हुए हैं। कृपया एक मिनट रुककर फिर प्रयास करें।',
  },
  'auth.unavailable': {
    en: 'Account service is unreachable right now. You can still study in guest mode.',
    hi: 'अकाउंट सेवा अभी उपलब्ध नहीं है। आप गेस्ट मोड में पढ़ाई जारी रख सकते हैं।',
  },
  'signup.title': { en: 'Create an optional account', hi: 'वैकल्पिक अकाउंट बनाएँ' },
  'signup.subtitle': {
    en: 'Save only your study progress and preferences across devices. No chats or photos are uploaded.',
    hi: 'केवल अपनी अध्ययन प्रगति और सेटिंग्स दूसरे डिवाइस पर सहेजें। कोई चैट या फ़ोटो सर्वर पर नहीं जाती।',
  },
  'signup.ageHeading': { en: 'Choose your age group', hi: 'अपना आयु वर्ग चुनें' },
  'signup.agePrivacyNote': {
    en: 'We only save your age band, never your date of birth.',
    hi: 'हम केवल आपका आयु वर्ग सहेजते हैं, जन्मतिथि कभी नहीं।',
  },
  'signup.ageUnder13': { en: 'Under 13', hi: '13 वर्ष से कम' },
  'signup.age13_15': { en: '13–15 years', hi: '13–15 वर्ष' },
  'signup.age16_17': { en: '16–17 years', hi: '16–17 वर्ष' },
  'signup.age18Plus': { en: '18 or older', hi: '18 वर्ष या अधिक' },
  'signup.under13Message': {
    en: 'Students under 13 do not need an account—and accounts are not open for under-13s. You can use all lessons, quizzes, and planner tools as a guest on this device.',
    hi: '13 वर्ष से कम आयु के विद्यार्थियों के लिए अकाउंट उपलब्ध नहीं है। आप इस डिवाइस पर गेस्ट के रूप में सभी पाठ, क्विज़ और प्लानर उपयोग कर सकते हैं।',
  },
  'signup.minorClosedMessage': {
    en: 'Accounts for students under 18 are not open yet while parent verification is being finalised. स्वYAM works fully without an account on this device.',
    hi: 'अभिभावक सत्यापन पूरा होने तक 18 वर्ष से कम छात्रों के लिए अकाउंट अभी खुले नहीं हैं। स्वYAM बिना अकाउंट के भी इसी डिवाइस पर पूरी तरह काम करता है।',
  },
  'signup.minorGuardianNotice': {
    en: 'For students aged 13–17, an email-verified account stays in waiting mode until a parent or guardian confirms it.',
    hi: '13–17 वर्ष के विद्यार्थियों के लिए ईमेल सत्यापन के बाद भी अकाउंट तब तक प्रतीक्षा स्थिति में रहता है जब तक माता-पिता या अभिभावक पुष्टि न करें।',
  },
  'signup.termsRequired': {
    en: 'Please read and tick the Privacy Policy and Terms box before creating an account.',
    hi: 'अकाउंट बनाने से पहले कृपया गोपनीयता नीति और उपयोग की शर्तों वाला बॉक्स टिक करें।',
  },
  'signup.consentTermsOnly': {
    en: 'I have read and agree to the Terms of Use (/terms).',
    hi: 'मैंने उपयोग की शर्तें (/terms) पढ़ ली हैं और मैं उनसे सहमत हूँ।',
  },
  'signup.consentPrivacyOnly': {
    en: 'I have read and understood the Privacy Policy (/privacy).',
    hi: 'मैंने गोपनीयता नीति (/privacy) पढ़ और समझ ली है।',
  },
  'signup.consentTermsLabel': {
    en: 'I have read and agree to the Privacy Policy (/privacy) and Terms of Use (/terms).',
    hi: 'मैंने गोपनीयता नीति (/privacy) और उपयोग की शर्तें (/terms) पढ़ ली हैं और सहमत हूँ।',
  },
  'signup.consentAiLabel': {
    en: 'Optional: Turn on Live AI study features (you can turn this off anytime in Settings or Account).',
    hi: 'वैकल्पिक: लाइव AI अध्ययन सुविधाएँ चालू करें (आप इसे कभी भी बंद कर सकते हैं)।',
  },
  'signup.consentSyncLabel': {
    en: 'Optional: Save my study progress, saved courses, and mistakes notebook to my account (never chats or photos).',
    hi: 'वैकल्पिक: मेरी अध्ययन प्रगति, सहेजे गए कोर्स और गलतियों की नोटबुक मेरे अकाउंट में सहेजें (चैट या फ़ोटो कभी नहीं)।',
  },
  'signup.submitBtn': { en: 'Create account', hi: 'अकाउंट बनाएँ' },
  'signup.submittingBtn': { en: 'Creating account…', hi: 'अकाउंट बनाया जा रहा है…' },
  'signup.neutralSubmitted': {
    en: 'If this email can be registered, check your inbox for a verification link. Progress sync turns on only after email verification.',
    hi: 'यदि यह ईमेल पंजीकरण योग्य है, तो कृपया अपने इनबॉक्स में सत्यापन लिंक देखें। ईमेल सत्यापन के बाद ही सिंक चालू होगा।',
  },
  'signup.haveAccountLink': { en: 'Already have an account? Sign in', hi: 'पहले से अकाउंट है? साइन इन करें' },
  'login.title': { en: 'Sign in to your account', hi: 'अपने अकाउंट में साइन इन करें' },
  'login.subtitle': {
    en: 'Bring your saved courses, chapter progress, and mistakes notebook to this device.',
    hi: 'अपने सहेजे गए कोर्स, अध्याय प्रगति और गलतियों की नोटबुक इस डिवाइस पर लाएँ।',
  },
  'login.submitBtn': { en: 'Sign in', hi: 'साइन इन करें' },
  'login.submittingBtn': { en: 'Signing in…', hi: 'साइन इन हो रहा है…' },
  'login.invalidCredentials': {
    en: 'Incorrect email or password, or your email has not been verified yet.',
    hi: 'गलत ईमेल या पासवर्ड, या आपका ईमेल अभी सत्यापित नहीं हुआ है।',
  },
  'login.unverifiedBanner': {
    en: 'Your email address is not verified yet. Please click the verification link in your inbox before syncing.',
    hi: 'आपका ईमेल अभी सत्यापित नहीं हुआ है। सिंक शुरू करने से पहले कृपया इनबॉक्स में सत्यापन लिंक खोलें।',
  },
  'login.forgotLink': { en: 'Forgot password?', hi: 'पासवर्ड भूल गए?' },
  'login.createLink': { en: 'Need an account? Sign up', hi: 'नया अकाउंट चाहिए? साइन अप करें' },
  'reset.title': { en: 'Reset password', hi: 'पासवर्ड रीसेट करें' },
  'reset.subtitle': {
    en: 'Enter your email address and, if an account exists for it, we will send a password reset link.',
    hi: 'अपना ईमेल पता लिखें; यदि इस पर अकाउंट बना है, तो हम पासवर्ड रीसेट लिंक भेज देंगे।',
  },
  'reset.sendBtn': { en: 'Send reset link', hi: 'रीसेट लिंक भेजें' },
  'reset.neutralSubmitted': {
    en: 'If an account matches this email address, check your inbox for a password reset link.',
    hi: 'यदि इस ईमेल से कोई अकाउंट जुड़ा है, तो कृपया पासवर्ड रीसेट लिंक के लिए अपना इनबॉक्स देखें।',
  },
  'reset.newPasswordTitle': { en: 'Choose a new password', hi: 'नया पासवर्ड चुनें' },
  'reset.updateBtn': { en: 'Save new password', hi: 'नया पासवर्ड सहेजें' },
  'reset.updatedDone': {
    en: 'Your password has been updated. You can now visit your account.',
    hi: 'आपका पासवर्ड अपडेट हो गया है। अब आप अपने अकाउंट पर जा सकते हैं।',
  },
  'callback.title': { en: 'Finishing sign-in check…', hi: 'सत्यापन जाँच पूरी हो रही है…' },
  'callback.done': {
    en: 'Verification complete. Continue to your account.',
    hi: 'सत्यापन पूरा हुआ। अपने अकाउंट पर जाएँ।',
  },
  'callback.failed': {
    en: 'This confirmation link has expired or already been used. You can try signing in or request a new link.',
    hi: 'यह सत्यापन लिंक समाप्त हो गया है या पहले उपयोग हो चुका है। कृपया फिर साइन इन करें या नया लिंक माँगें।',
  },
  'account.title': { en: 'Your Account', hi: 'आपका अकाउंट' },
  'account.signedOutPrompt': {
    en: 'You are currently studying in guest mode without signing in.',
    hi: 'आप अभी बिना साइन इन किए गेस्ट मोड में पढ़ाई कर रहे हैं।',
  },
  'account.emailHeading': { en: 'Signed-in email', hi: 'साइन-इन ईमेल' },
  'account.ageBandLabel': { en: 'Age band:', hi: 'आयु वर्ग:' },
  'account.statusLabel': { en: 'Account status:', hi: 'अकाउंट स्थिति:' },
  'account.statusActive': { en: 'Active', hi: 'सक्रिय' },
  'account.statusPendingGuardian': {
    en: 'Waiting for parent/guardian confirmation',
    hi: 'माता-पिता/अभिभावक की पुष्टि की प्रतीक्षा में',
  },
  'account.statusSuspended': { en: 'Suspended', hi: 'निलंबित' },
  'account.emailVerifiedYes': { en: 'Email verified', hi: 'ईमेल सत्यापित' },
  'account.emailVerifiedNo': { en: 'Email verification needed', hi: 'ईमेल सत्यापन बाकी' },
  'account.saveNicknameBtn': { en: 'Save nickname', hi: 'उपनाम सहेजें' },
  'account.nicknameSaved': { en: 'Nickname updated.', hi: 'उपनाम सहेजा गया।' },
  'account.marksSyncHeading': { en: 'Save my marks to my account', hi: 'मेरे अंक मेरे अकाउंट में सहेजें' },
  'account.marksSyncDesc': {
    en: 'Off by default. Turn on only if you want your Coach subject marks backed up with your account.',
    hi: 'यह डिफ़ॉल्ट रूप से बंद है। केवल तभी चालू करें जब आप अपने कोच विषय के अंक भी अकाउंट में सहेजना चाहते हों।',
  },
  'account.downloadDataBtn': { en: 'Download my data', hi: 'मेरा डेटा डाउनलोड करें' },
  'account.downloadDone': { en: 'Account backup JSON downloaded.', hi: 'अकाउंट डेटा JSON डाउनलोड हो गया।' },
  'account.signOutHeading': { en: 'Sign out & device data', hi: 'साइन आउट और डिवाइस डेटा' },
  'account.wipeStudyDataLabel': {
    en: 'Remove my study data from this device when signing out',
    hi: 'साइन आउट करते समय इस डिवाइस से मेरा अध्ययन डेटा हटा दें',
  },
  'account.sharedWipeNote': {
    en: 'Shared computer mode is active — local study data will be cleared automatically when you sign out.',
    hi: 'साझा कंप्यूटर मोड चालू है — साइन आउट करने पर इस डिवाइस का अध्ययन डेटा अपने-आप हट जाएगा।',
  },
  'account.signOutBtn': { en: 'Sign out', hi: 'साइन आउट' },
  'account.signOutAllBtn': { en: 'Sign out of all devices', hi: 'सभी डिवाइस से साइन आउट करें' },
  'account.withdrawConsentsBtn': { en: 'Withdraw consents', hi: 'सहमतियाँ वापस लें' },
  'account.withdrawConsentsDone': {
    en: 'Sync, marks backup, and Live AI consents have been withdrawn.',
    hi: 'सिंक, अंक बैकअप और लाइव AI की सहमतियाँ वापस ले ली गई हैं।',
  },
  'account.deleteTitle': { en: 'Delete my account and all my data', hi: 'मेरा अकाउंट और सारा डेटा हटाएँ' },
  'account.deleteDesc': {
    en: 'Permanently deletes your account profile, saved progress, consent records, and local study data on this device.',
    hi: 'आपका अकाउंट, सहेजी गई प्रगति, सहमति रिकॉर्ड और इस डिवाइस का अध्ययन डेटा स्थायी रूप से हटा देता है।',
  },
  'account.deleteBtn': { en: 'Delete my account and all my data', hi: 'मेरा अकाउंट और सारा डेटा हटाएँ' },
  'account.deleteConfirmBtn': { en: 'Confirm permanent deletion', hi: 'स्थायी रूप से हटाने की पुष्टि करें' },
  'account.guardianRequestBtn': { en: 'Send confirmation request', hi: 'पुष्टि अनुरोध भेजें' },
  'guardian.requestHeading': {
    en: 'Parent or guardian confirmation',
    hi: 'माता-पिता या अभिभावक की पुष्टि',
  },
  'guardian.requestDesc': {
    en: 'Ask a parent or guardian to check their email and confirm so sync and account AI limits can turn on. Their email is hashed and never kept in plain text.',
    hi: 'अभिभावक से उनका ईमेल जांचने और पुष्टि करने को कहें ताकि सिंक चालू हो सके। उनका ईमेल हैश के रूप में सुरक्षित रहता है।',
  },
  'guardian.emailLabel': {
    en: 'Parent or guardian email address',
    hi: 'माता-पिता या अभिभावक का ईमेल पता',
  },
  'guardian.requestSent': {
    en: 'Confirmation link sent. It expires in 7 days.',
    hi: 'पुष्टि लिंक भेजा गया है। यह 7 दिनों में समाप्त होगा।',
  },
  'guardian.confirmTitle': {
    en: 'Parent / Guardian Consent Review',
    hi: 'माता-पिता / अभिभावक सहमति समीक्षा',
  },
  'guardian.revokeTitle': {
    en: 'Cancel & Delete Minor Account',
    hi: 'अकाउंट रद्द करें और हटाएँ',
  },
  'guardian.noticeStoredTitle': {
    en: 'What is stored and why',
    hi: 'क्या सहेजा जाता है और क्यों',
  },
  'guardian.noticeStoredBody': {
    en: 'We store only study progress (chapters completed, saved courses, planner tasks, skill mentor plans, mistakes notebook), preferred language, theme, age band (13–15 or 16–17), optional nickname, and consent timestamps. We do NOT store date of birth, AI chats, AI questions, uploaded photos, or your plain email after hashing.',
    hi: 'हम केवल अध्ययन प्रगति (पूरे अध्याय, सहेजे गए कोर्स, प्लानर कार्य, मेंटर योजनाएँ, गलतियों की नोटबुक), भाषा, थीम, आयु वर्ग (13–15 या 16–17), वैकल्पिक उपनाम और सहमति समय सहेजते हैं। जन्मतिथि, AI चैट, फ़ोटो या सामान्य अभिभावक ईमेल सहेजे नहीं जाते।',
  },
  'guardian.noticeControlBody': {
    en: 'You or the student can download saved data, turn off sync, withdraw consents, or permanently delete the entire account anytime from Account Settings or by opening the revoke link from the email.',
    hi: 'आप या विद्यार्थी अकाउंट सेटिंग्स या ईमेल में दिए गए रद्द लिंक से कभी भी सारा डेटा डाउनलोड कर सकते हैं, सहमति वापस ले सकते हैं या पूरा अकाउंट स्थायी रूप से हटा सकते हैं।',
  },
  'guardian.tickLabel': {
    en: 'I am a parent or legal guardian, I have read what is stored above, and I give consent to activate this study account.',
    hi: 'मैं माता-पिता या कानूनी अभिभावक हूँ, मैंने ऊपर दी जानकारी पढ़ ली है और मैं इस अध्ययन अकाउंट को सक्रिय करने की सहमति देता/देती हूँ।',
  },
  'guardian.nameLabel': {
    en: 'Guardian full name',
    hi: 'अभिभावक का पूरा नाम',
  },
  'guardian.confirmBtn': {
    en: 'Confirm & activate account',
    hi: 'पुष्टि करें और अकाउंट सक्रिय करें',
  },
  'guardian.revokeExplain': {
    en: 'Clicking below immediately marks this consent as revoked and permanently deletes the student account and all synced progress.',
    hi: 'नीचे क्लिक करने पर यह सहमति रद्द हो जाएगी और विद्यार्थी का अकाउंट व सिंक डेटा स्थायी रूप से हट जाएगा।',
  },
  'guardian.revokeConfirmBtn': {
    en: 'Revoke consent & delete account data',
    hi: 'सहमति रद्द करें और अकाउंट डेटा हटाएँ',
  },
  'guardian.confirmedDone': {
    en: 'Guardian confirmation is complete. The student account is now active.',
    hi: 'अभिभावक पुष्टि पूरी हो गई है। विद्यार्थी का अकाउंट अब सक्रिय है।',
  },
  'guardian.revokedDone': {
    en: 'Consent revoked and the student account data has been permanently deleted.',
    hi: 'सहमति रद्द कर दी गई है और विद्यार्थी का अकाउंट डेटा स्थायी रूप से हटा दिया गया है।',
  },
  'sync.statusLabel': { en: 'Sync:', hi: 'सिंक:' },
  'sync.statusSynced': { en: 'Synced', hi: 'सिंक हो गया' },
  'sync.statusSyncing': { en: 'Syncing', hi: 'सिंक हो रहा है' },
  'sync.statusOffline': { en: 'Offline', hi: 'ऑफ़लाइन' },
  'sync.statusError': { en: 'Error', hi: 'त्रुटि' },
  'sync.conflictTitle': {
    en: 'Choose how to sync this device’s study progress',
    hi: 'इस डिवाइस की अध्ययन प्रगति कैसे सिंक करें चुनें',
  },
  'sync.conflictDesc': {
    en: 'This browser already has study progress saved locally. Pick how you want to combine it with your account before syncing.',
    hi: 'इस ब्राउज़र पर पहले से अध्ययन प्रगति सहेजी हुई है। सिंक शुरू करने से पहले चुनें कि इसे अपने अकाउंट के साथ कैसे जोड़ना है।',
  },
  'sync.deviceCountsLabel': { en: 'On this device:', hi: 'इस डिवाइस पर:' },
  'sync.accountCountsLabel': { en: 'In your account:', hi: 'आपके अकाउंट में:' },
  'sync.countsSummary': {
    en: '{{courses}} courses, {{lessons}} lessons, {{quizzes}} chapter quizzes, {{mistakes}} mistakes, {{tasks}} tasks, {{plans}} skill plans',
    hi: '{{courses}} कोर्स, {{lessons}} पाठ, {{quizzes}} अध्याय क्विज़, {{mistakes}} गलतियाँ, {{tasks}} कार्य, {{plans}} कौशल योजनाएँ',
  },
  'sync.choiceUseLocal': {
    en: 'Upload this device’s progress',
    hi: 'इस डिवाइस की प्रगति अपलोड करें',
  },
  'sync.choiceUseRemote': {
    en: 'Use my account’s progress',
    hi: 'मेरे अकाउंट की प्रगति उपयोग करें',
  },
  'sync.choiceMerge': { en: 'Merge both', hi: 'दोनों को मिलाएँ' },
  'settingsMenu.accountHeading': { en: 'Account', hi: 'अकाउंट' },
  'settingsMenu.syncNow': { en: 'Sync now', hi: 'अभी सिंक करें' },
  'settingsMenu.manageAccount': { en: 'Manage account', hi: 'अकाउंट प्रबंधन' },
  'settingsMenu.logIn': { en: 'Log in', hi: 'लॉग इन' },
  'settingsMenu.themePaper': { en: 'Paper', hi: 'पेपर' },
  'settingsMenu.themeGenz': { en: 'GenZ Dark', hi: 'जेन ज़ी डार्क' },
  'settingsMenu.voiceGuidance': { en: 'Voice guidance', hi: 'वॉयस गाइडेंस' },
  'settingsMenu.on': { en: 'On', hi: 'चालू' },
  'settingsMenu.off': { en: 'Off', hi: 'बंद' },
  'settingsMenu.allSettings': { en: 'All settings', hi: 'सभी सेटिंग्स' },
  'voice.controlsAria': { en: 'Voice Guidance Controls', hi: 'वॉयस गाइडेंस नियंत्रण' },
  'voice.onStatus': { en: 'Voice Guidance On', hi: 'वॉयस गाइडेंस चालू है' },
  'voice.noDeviceVoice': {
    en: 'No {language} voice available on this device',
    hi: 'इस डिवाइस पर {language} की आवाज़ उपलब्ध नहीं है',
  },
  'voice.readAloud': { en: 'Read Page Aloud', hi: 'पेज जोर से पढ़ें' },
  'voice.unavailable': { en: 'Speech playback unavailable', hi: 'स्पीच प्लेबैक उपलब्ध नहीं है' },
  'voice.muteTitle': { en: 'Turn off Voice Guidance', hi: 'वॉयस गाइडेंस बंद करें' },
  'voice.muteBtn': { en: 'Mute Guide', hi: 'गाइड म्यूट करें' },
  'voice.speaking': { en: 'Speaking…', hi: 'बोल रहे हैं…' },
  'common.loading': { en: 'Loading…', hi: 'लोड हो रहा है…' },
  'error.dismissAria': { en: 'Dismiss error message', hi: 'त्रुटि संदेश बंद करें' },
  'nav.primaryAria': { en: 'Primary Navigation', hi: 'मुख्य नेविगेशन' },
  'nav.toggleMenuAria': { en: 'Toggle navigation menu', hi: 'नेविगेशन मेनू खोलें या बंद करें' },
  'nav.selectLanguageAria': { en: 'Select Language', hi: 'भाषा चुनें' },
  'nav.mobileAria': { en: 'Mobile Quick Navigation', hi: 'मोबाइल त्वरित नेविगेशन' },
  'nav.myClassShort': { en: 'My Class', hi: 'मेरी कक्षा' },
  'nav.sarthiShort': { en: 'Sarthi Tutor', hi: 'सारथी ट्यूटर' },
  'nav.helperShort': { en: 'Helper', hi: 'हेल्पर' },
  'nav.searchShort': { en: 'Search', hi: 'खोजें' },
  'footer.tagline': {
    en: 'Free AI study companion for Class 8–12 students and practical skill learners across India.',
    hi: 'भारत के कक्षा 8–12 के विद्यार्थियों और कौशल सीखने वालों के लिए मुफ़्त AI अध्ययन साथी।',
  },
  'footer.classHub': { en: 'Class 8–12 Hub', hi: 'कक्षा 8–12 हब' },
  'footer.sarthiTutor': { en: 'Sarthi AI Tutor', hi: 'सारथी AI ट्यूटर' },
  'footer.skillCourses': { en: 'Skill Courses', hi: 'कौशल कोर्स' },
  'footer.coach': { en: 'AI Study Coach', hi: 'AI स्टडी कोच' },
  'footer.examPlanner': { en: 'Exam Planner', hi: 'परीक्षा प्लानर' },
  'footer.search': { en: 'Unified Search', hi: 'एकीकृत खोज' },
  'footer.helper': { en: 'Cyber-Café Helper Mode', hi: 'साइबर-कैफे हेल्पर मोड' },
  'fab.title': { en: 'Sarthi AI', hi: 'सारथी AI' },
  'fab.subtitle': { en: 'Class 8–12 doubts · Skills · Voice', hi: 'कक्षा 8–12 शंकाएँ · कौशल · वॉइस' },
  'fab.dialogAria': { en: 'Ask Sarthi AI Companion', hi: 'सारथी AI साथी से पूछें' },
  'fab.langAria': { en: 'Chat language', hi: 'चैट भाषा' },
  'fab.closeAria': { en: 'Close Ask Sarthi', hi: 'सारथी से पूछें बंद करें' },
  'fab.fullTutor': { en: 'Full Tutor', hi: 'पूरा ट्यूटर' },
  'fab.welcomeTitle': {
    en: 'Namaste! Ask me any Class 8–12 doubt, numerical, or skill question.',
    hi: 'नमस्ते! कक्षा 8–12 की कोई भी शंका, संख्यात्मक प्रश्न या कौशल सवाल पूछें।',
  },
  'fab.welcomeDesc': {
    en: 'Numerical questions open a step-by-step chalk blackboard automatically.',
    hi: 'संख्यात्मक प्रश्नों के लिए चरण-दर-चरण चॉक ब्लैकबोर्ड अपने आप खुलता है।',
  },
  'fab.starterHeading': { en: 'Try a starter question', hi: 'एक शुरुआती प्रश्न आज़माएँ' },
  'fab.boardHeading': { en: 'Chalkboard Solution', hi: 'ब्लैकबोर्ड समाधान' },
  'fab.fullBoard': { en: 'Full Board', hi: 'पूरा बोर्ड' },
  'fab.givenLabel': { en: 'Given: {items}', hi: 'दिया है: {items}' },
  'fab.formulaLabel': { en: 'Formula: {formula}', hi: 'सूत्र: {formula}' },
  'fab.thinking': { en: 'Sarthi is thinking…', hi: 'सारथी सोच रहा है…' },
  'fab.sendAria': { en: 'Send question', hi: 'प्रश्न भेजें' },
  'common.micStartAria': { en: 'Start voice input', hi: 'वॉइस इनपुट शुरू करें' },
  'common.micStopAria': { en: 'Stop voice input', hi: 'वॉइस इनपुट रोकें' },
  'auth.eyebrow': { en: 'स्वYAM Account', hi: 'स्वYAM अकाउंट' },
  'guardian.eyebrow': { en: 'स्वYAM Guardian Consent', hi: 'स्वYAM अभिभावक सहमति' },
  'guardian.missingToken': {
    en: 'Missing confirmation link token.',
    hi: 'पुष्टि लिंक टोकन मौजूद नहीं है।',
  },
  'home.deviceProgressEyebrow': { en: 'Your Device Progress', hi: 'आपके डिवाइस की प्रगति' },
  'home.continueLearning': { en: 'Continue Learning', hi: 'अध्ययन जारी रखें' },
  'home.streakDays': { en: '{count}d streak', hi: '{count} दिन स्ट्रीक' },
  'home.chaptersPassed': { en: 'Chapters Passed', hi: 'उत्तीर्ण अध्याय' },
  'home.badges': { en: 'Badges', hi: 'बैज' },
  'home.emptyProgress': {
    en: 'Start any Class 8–12 chapter quiz or free skill course. Your notes, badges, and streak save automatically on this device.',
    hi: 'कोई भी कक्षा 8–12 अध्याय क्विज़ या मुफ़्त कौशल कोर्स शुरू करें। आपके नोट्स, बैज और स्ट्रीक इस डिवाइस पर अपने आप सहेजे जाते हैं।',
  },
  'home.openMyLearning': { en: 'Open My Learning', hi: 'मेरा अध्ययन खोलें' },
  'home.sharedHelperLink': { en: 'Shared desk? Helper Mode', hi: 'साझा कंप्यूटर? हेल्पर मोड' },
  'home.chatbotTitle': { en: 'Sarthi AI Study Chatbot', hi: 'सारथी AI अध्ययन चैटबॉट' },
  'home.chatbotSubtitle': {
    en: 'Ask any Class 8–12 doubt, numerical, or skill concept right here — synced with Ask Sarthi.',
    hi: 'यहीं कक्षा 8–12 की कोई भी शंका, संख्यात्मक प्रश्न या कौशल अवधारणा पूछें।',
  },
  'home.chatbotLangAria': { en: 'Sarthi chatbot language', hi: 'सारथी चैटबॉट भाषा' },
  'home.offlineSettingsLink': { en: 'Offline Mode · Open Settings', hi: 'ऑफ़लाइन मोड · सेटिंग्स खोलें' },
  'home.fullChalkboard': { en: 'Full Chalkboard', hi: 'पूरा ब्लैकबोर्ड' },
  'home.askToExplain': { en: 'Ask to explain:', hi: 'समझाने के लिए पूछें:' },
  'home.explainSimpler': { en: 'Explain simpler', hi: 'और सरल समझाएँ' },
  'home.explainSimplerPrompt': {
    en: 'Explain that even more simply with an everyday example',
    hi: 'इसे एक रोज़मर्रा के उदाहरण के साथ और भी सरल तरीके से समझाएँ',
  },
  'home.preparing': { en: 'Sarthi is preparing your explanation…', hi: 'सारथी आपका उत्तर तैयार कर रहा है…' },
  'home.chatInputPlaceholder': {
    en: 'Ask any Class 8–12 question, formula, numerical, or skill doubt...',
    hi: 'कक्षा 8–12 का कोई भी प्रश्न, सूत्र, संख्यात्मक सवाल या कौशल शंका पूछें...',
  },
  'home.askExplainBtn': { en: 'Ask / Explain', hi: 'पूछें / समझाएँ' },
  'home.sixDoorsEyebrow': { en: 'Six Study Doors', hi: 'छह अध्ययन द्वार' },
  'home.sixDoorsTitle': { en: 'Where do you want to start?', hi: 'आप कहाँ से शुरू करना चाहते हैं?' },
  'home.searchEverything': { en: 'Search Everything', hi: 'सब कुछ खोजें' },
  'home.doorOpen': { en: 'Open', hi: 'खोलें' },
  'home.doorSarthiDesc': {
    en: 'Step-by-step animated chalk blackboard, NCERT doubts & voice support.',
    hi: 'चरण-दर-चरण एनिमेटेड चॉक ब्लैकबोर्ड, शंकाएँ और वॉइस सहायता।',
  },
  'home.doorSarthiBadge': { en: 'Voice + Chalkboard', hi: 'वॉइस + ब्लैकबोर्ड' },
  'home.doorClassDesc': {
    en: 'Curated chapter videos, crisp revision notes, and topic quizzes.',
    hi: 'चुने हुए अध्याय वीडियो, संक्षिप्त दोहराव नोट्स और विषय क्विज़।',
  },
  'home.doorClassBadge': { en: 'Class 8 Highlighted', hi: 'कक्षा 8 प्रमुख' },
  'home.doorCoursesDesc': {
    en: '40 curated courses across Tech, Trades, Healthcare, and Competitive Prep.',
    hi: 'टेक्नोलॉजी, ट्रेड, हेल्थकेयर और प्रतियोगी तैयारी के 40 चुने हुए कोर्स।',
  },
  'home.doorCoursesBadge': { en: '40 Courses', hi: '40 कोर्स' },
  'home.doorCoachDesc': {
    en: 'Upload a marksheet or enter marks to build a tailored 6-tab weekly plan.',
    hi: 'अंकपत्र अपलोड करें या अंक दर्ज करें और 6-टैब साप्ताहिक योजना बनाएँ।',
  },
  'home.doorCoachBadge': { en: 'Marksheet OCR', hi: 'अंकपत्र OCR' },
  'home.doorMentorDesc': {
    en: '22 practical skills with module checklists and a Socratic mentor guide.',
    hi: 'मॉड्यूल चेकलिस्ट और सुकराती मेंटर गाइड के साथ 22 व्यावहारिक कौशल।',
  },
  'home.doorMentorBadge': { en: '22 Skills', hi: '22 कौशल' },
  'home.doorPlannerDesc': {
    en: 'Auto-build a timetable from weak chapters and track daily study goals.',
    hi: 'कमज़ोर अध्यायों से समय-सारणी बनाएँ और दैनिक अध्ययन लक्ष्य ट्रैक करें।',
  },
  'home.doorPlannerBadge': { en: 'Timetable', hi: 'समय-सारणी' },
  'home.ncertEyebrow': { en: 'NCERT Curriculum · Classes 8–12', hi: 'NCERT पाठ्यक्रम · कक्षा 8–12' },
  'home.launcherTitle': {
    en: 'Class 8–12 Quick Subject Launcher',
    hi: 'कक्षा 8–12 त्वरित विषय लॉन्चर',
  },
  'home.class8Focus': { en: 'Class 8 Focus', hi: 'कक्षा 8 फोकस' },
  'home.selectClassAria': { en: 'Select Class Level', hi: 'कक्षा चुनें' },
  'home.chaptersMeta': {
    en: '{count} chapters · Notes, Video & Quiz',
    hi: '{count} अध्याय · नोट्स, वीडियो और क्विज़',
  },
  'home.dailyEyebrow': { en: 'Daily Practice · Build Streak', hi: 'दैनिक अभ्यास · स्ट्रीक बनाएँ' },
  'home.dailyTitle': { en: 'Question of the Day', hi: 'आज का प्रश्न' },
  'home.dailyClassAria': { en: 'Daily question class level', hi: 'दैनिक प्रश्न कक्षा स्तर' },
  'home.dailyCorrectMsg': {
    en: 'Correct! Daily streak updated.',
    hi: 'सही उत्तर! दैनिक स्ट्रीक अपडेट हो गई।',
  },
  'home.dailySavedMistake': {
    en: 'Saved to your Mistakes Notebook for review.',
    hi: 'दोहराने के लिए आपकी गलतियों की नोटबुक में सहेजा गया।',
  },
  'home.dailyAskSarthi': { en: 'Ask Sarthi to explain', hi: 'सारथी से समझाने को कहें' },
  'home.dailyOpenTutor': { en: 'Open in Full Tutor', hi: 'पूरे ट्यूटर में खोलें' },
  'home.dailyNoQuestion': {
    en: 'No daily question available for Class {level}.',
    hi: 'कक्षा {level} के लिए कोई दैनिक प्रश्न उपलब्ध नहीं है।',
  },
  'home.videosEyebrow': { en: 'YouTube One-Shot & Chapter Lessons', hi: 'YouTube वन-शॉट और अध्याय पाठ' },
  'home.videosTitle': { en: 'Featured Video Lessons', hi: 'प्रमुख वीडियो पाठ' },
  'home.videosBrowseAll': {
    en: 'Browse all Class 8–12 videos',
    hi: 'कक्षा 8–12 के सभी वीडियो देखें',
  },
  'home.coursesEyebrow': { en: 'Curated Skill Catalog', hi: 'चुना हुआ कौशल कैटलॉग' },
  'home.coursesTitle': { en: 'Featured Free Courses', hi: 'प्रमुख मुफ़्त कोर्स' },
  'home.coursesViewAll': { en: 'View all 40 courses', hi: 'सभी 40 कोर्स देखें' },
  'home.startLearning': { en: 'Start Learning', hi: 'सीखना शुरू करें' },
  'home.details': { en: 'Details', hi: 'विवरण' },
  'helpline.tele-manas.name': {
    en: 'Tele-MANAS (Mental Health Support)',
    hi: 'टेली-मानस (मानसिक स्वास्थ्य सहायता)',
  },
  'helpline.tele-manas.desc': {
    en: '24x7 toll-free mental health support in multiple Indian languages.',
    hi: 'विभिन्न भारतीय भाषाओं में 24x7 निःशुल्क मानसिक स्वास्थ्य सहायता।',
  },
  'helpline.childline.name': {
    en: 'Childline India (Under 18 Support)',
    hi: 'चाइल्डलाइन इंडिया (18 वर्ष से कम आयु के लिए)',
  },
  'helpline.childline.desc': {
    en: '24x7 toll-free helpline for children and teenagers in distress.',
    hi: 'कठिनाई में बच्चों और किशोरों के लिए 24x7 निःशुल्क हेल्पलाइन।',
  },
  'helpline.emergency-112.name': {
    en: 'Emergency Response Support System',
    hi: 'आपातकालीन सहायता सेवा',
  },
  'helpline.emergency-112.desc': {
    en: 'Immediate emergency response number across India.',
    hi: 'संपूर्ण भारत में त्वरित आपातकालीन सहायता नंबर।',
  },
  'ai.error.disabled': {
    en: 'Live AI is switched off right now.',
    hi: 'लाइव AI अभी बंद है।',
  },
  'ai.error.consent': {
    en: 'Please review and turn on Live AI permissions before sending a question, or continue in offline mode.',
    hi: 'प्रश्न भेजने से पहले कृपया लाइव AI अनुमतियों की समीक्षा करें और उन्हें चालू करें, या ऑफ़लाइन मोड में जारी रखें।',
  },
  'ai.error.rateLimited': {
    en: 'Too many AI requests in a short time. Please wait a moment and try again.',
    hi: 'कम समय में बहुत अधिक AI अनुरोध भेजे गए हैं। कृपया थोड़ा रुकें और फिर प्रयास करें।',
  },
  'ai.error.rateLimitedWait': {
    en: 'Too many AI requests in a short time. Please wait about {seconds} seconds and try again.',
    hi: 'कम समय में बहुत अधिक AI अनुरोध भेजे गए हैं। कृपया लगभग {seconds} सेकंड प्रतीक्षा करें और फिर प्रयास करें।',
  },
  'ai.error.network': {
    en: 'Could not reach the AI service. Please check your internet connection and try again.',
    hi: 'AI सेवा तक पहुँच नहीं हो सकी। कृपया अपना इंटरनेट कनेक्शन जाँचें और फिर प्रयास करें।',
  },
  'ai.error.timeout': {
    en: 'The AI request timed out after 30 seconds. Please try again.',
    hi: '30 सेकंड के बाद AI अनुरोध का समय समाप्त हो गया। कृपया फिर प्रयास करें।',
  },
  'ai.error.upstream': {
    en: 'The AI service is temporarily unavailable right now. Please try again shortly.',
    hi: 'AI सेवा अभी अस्थायी रूप से उपलब्ध नहीं है। कृपया थोड़ी देर बाद फिर प्रयास करें।',
  },
  'ai.error.blocked': {
    en: "Sarthi couldn't reply to that right now — try wording your study question another way. If you're going through a tough time, free support helplines are always here for you.",
    hi: 'सारथी अभी इसका उत्तर नहीं दे सका — अपना अध्ययन प्रश्न किसी अन्य तरीके से लिखने का प्रयास करें। यदि आप कठिन समय से गुज़र रहे हैं, तो निःशुल्क सहायता हेल्पलाइन हमेशा आपके साथ हैं।',
  },
  'ai.error.badResponse': {
    en: 'Received an unexpected response from the AI service. Please try again.',
    hi: 'AI सेवा से अप्रत्याशित उत्तर प्राप्त हुआ। कृपया फिर प्रयास करें।',
  },
  'ai.unavailableMessage': {
    en: "Sarthi's AI is unavailable right now. Browse your Class 8–12 chapter notes and worked examples in My Class (/my-class) while offline.",
    hi: 'सारथी का AI अभी उपलब्ध नहीं है। ऑफ़लाइन रहते हुए आप My Class (/my-class) में कक्षा 8–12 के अध्याय नोट्स और उदाहरण देख सकते हैं।',
  },
  'ai.unavailableWithContext': {
    en: "Sarthi's AI is unavailable right now ({context}). Browse your Class 8–12 chapter notes and worked examples in My Class (/my-class) while offline.",
    hi: 'सारथी का AI अभी उपलब्ध नहीं है ({context})। ऑफ़लाइन रहते हुए आप My Class (/my-class) में कक्षा 8–12 के अध्याय नोट्स और उदाहरण देख सकते हैं।',
  },
  'ai.chalkboardIntro': {
    en: 'Here is the step-by-step solution on the chalkboard:',
    hi: 'चॉकबोर्ड पर चरणबद्ध हल देखें:',
  },
  'myClass.defaultChapter': { en: 'this chapter', hi: 'यह अध्याय' },
  'myClass.defaultSubject': { en: 'this subject', hi: 'यह विषय' },
} as const satisfies Record<string, { en: string; hi: string } & Partial<Record<LanguageCode, string>>>;

export type UiStringKey = keyof typeof UI_STRINGS;

export function t(
  key: UiStringKey,
  lang: LanguageCode = 'en',
  vars?: Record<string, string | number>,
): string {
  const table = UI_STRINGS as Record<
    string,
    Partial<Record<LanguageCode, string>> & { en: string }
  >;
  const entry = table[key];
  if (!entry) {
    if (import.meta.env?.DEV) {
      console.warn(`[i18n] Unknown translation key "${String(key)}"`);
    }
    return key;
  }
  if (!hasLanguageLoaded(lang)) {
    void ensureLanguageLoaded(lang);
  }
  const raw = EXTRA_TRANSLATIONS[lang]?.[key] ?? entry[lang];
  if (
    import.meta.env?.DEV &&
    lang !== 'en' &&
    hasLanguageLoaded(lang) &&
    (typeof raw !== 'string' || raw.trim().length === 0)
  ) {
    console.warn(`[i18n] Missing translation for key "${String(key)}" in language "${lang}"`);
  }
  let text = typeof raw === 'string' && raw.trim().length > 0 ? raw : entry.en;
  if (vars) {
    for (const [varKey, val] of Object.entries(vars)) {
      text = text.split(`{${varKey}}`).join(String(val));
    }
  }
  return text;
}

export function pickText(hiText: string, enText: string, lang: LanguageCode = 'en'): string {
  return lang === 'hi' ? hiText : enText;
}

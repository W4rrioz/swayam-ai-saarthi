import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  Square,
  Trash2,
  ArrowUpRight,
  GraduationCap,
  BookOpen,
  Compass,
  Calendar,
  Bot,
} from 'lucide-react';
import AiConsentGatePanel from './AiConsentGatePanel';
import AiDisclaimer from './AiDisclaimer';
import AiErrorBanner from './AiErrorBanner';
import AiFeedbackButtons from './AiFeedbackButtons';
import SupportCard from './SupportCard';
import type { BlackboardSolution, LanguageCode, SarthiChatMessage } from '../types/app';
import { AiError, askSarthiChat, getFriendlyAiErrorMessage, isAiError } from '../lib/ai';
import { detectCrisis } from '../../shared/safety';
import { hasValidAiConsent } from '../lib/consent';
import { SUPPORTED_LANGUAGES, t } from '../lib/i18n';
import {
  clearSarthiChat,
  loadPreferences,
  loadSarthiChat,
  savePreferences,
  saveSarthiChat,
} from '../lib/storage';
import {
  isSttSupported,
  isTtsSupported,
  speakText,
  startListening,
  stopSpeaking,
} from '../lib/voice';

const STARTER_PROMPTS = [
  "Explain Ohm's Law simply",
  'If a train travels 180 km in 3 hours, find its speed',
  'Explain photosynthesis in easy steps',
  'How to make a Class 8 Maths revision plan?',
  'What is Python and why learn it first?',
  'Tips to avoid silly calculation mistakes',
];

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={lineIdx} className="h-1" />;

        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((seg, i) => {
          if (seg.startsWith('**') && seg.endsWith('**')) {
            return (
              <strong key={i} className="font-semibold text-[var(--color-ink)]">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          if (seg.startsWith('`') && seg.endsWith('`')) {
            return (
              <code
                key={i}
                className="rounded bg-[var(--color-paper-deep)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-ink)]"
              >
                {seg.slice(1, -1)}
              </code>
            );
          }
          return <span key={i}>{seg}</span>;
        });

        return (
          <p key={lineIdx} className="whitespace-pre-wrap">
            {parts}
          </p>
        );
      })}
    </div>
  );
}

function MiniBoardCard({
  board,
  language,
  onOpenFullTutor,
}: {
  board: BlackboardSolution;
  language: LanguageCode;
  onOpenFullTutor: () => void;
}) {
  return (
    <div className="sarthi-board mt-2.5 text-xs">
      <div className="sarthi-board-head">
        <span>{t('fab.boardHeading', language)}</span>
        <button
          type="button"
          onClick={onOpenFullTutor}
          className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-[#ffe7a8] hover:bg-white/20 cursor-pointer"
        >
          {t('fab.fullBoard', language)} <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>
      <div className="p-3 space-y-2 font-mono">
        {board.given.length > 0 && (
          <div className="sarthi-chalk-given text-xs">
            {t('fab.givenLabel', language, { items: board.given.join(' · ') })}
          </div>
        )}
        {board.formula && (
          <div className="sarthi-chalk-formula text-xs">
            {t('fab.formulaLabel', language, { formula: board.formula })}
          </div>
        )}
        <ol className="space-y-1 ps-4 list-decimal text-[12px]">
          {board.steps.map((s, idx) => (
            <li key={idx} className="text-[#f4f1e8]">
              {s.board}
            </li>
          ))}
        </ol>
        <div className="sarthi-chalk-answer text-xs">Answer: {board.answer}</div>
        {board.tip && <p className="sarthi-chalk-tip text-xs pt-1">{board.tip}</p>}
      </div>
    </div>
  );
}

export default function AskSarthiFab() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<SarthiChatMessage[]>(() => loadSarthiChat());
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<LanguageCode>(() => loadPreferences().language);
  const [loading, setLoading] = useState(false);
  const [aiError, setAiError] = useState<AiError | null>(null);
  const [supportText, setSupportText] = useState<string | null>(null);
  const [supportHint, setSupportHint] = useState<boolean>(false);
  const [showConsentGate, setShowConsentGate] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const syncPrefs = () => {
      setLanguage(loadPreferences().language);
      setMessages(loadSarthiChat());
    };
    window.addEventListener('swayam:storage-updated', syncPrefs);
    window.addEventListener('swayam:session-reset', syncPrefs);
    return () => {
      window.removeEventListener('swayam:storage-updated', syncPrefs);
      window.removeEventListener('swayam:session-reset', syncPrefs);
    };
  }, []);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      stopListenRef.current?.();
    };
  }, []);

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    savePreferences({ language: nextLang });
  };

  const handleCancelRequest = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  };

  const sendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || loading) return;

    if (detectCrisis(trimmed) !== 'high' && !hasValidAiConsent()) {
      setPendingQuestion(trimmed);
      setShowConsentGate(true);
      setAiError(null);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setVoiceError(null);
    setAiError(null);
    setSupportText(null);
    setSupportHint(false);
    const userMsg: SarthiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    saveSarthiChat(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await askSarthiChat({
        question: trimmed,
        language,
        history: nextHistory,
        signal: controller.signal,
      });
      if (res.cancelled) return;
      if (res.support) {
        setSupportText(res.text);
        return;
      }
      if (res.supportHint) {
        setSupportHint(true);
      }
      if (res.error) {
        setAiError(res.error);
      }
      const assistantMsg: SarthiChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.text,
        board: res.board,
        usedFallback: res.usedFallback,
        timestamp: new Date().toISOString(),
      };
      const updated = [...nextHistory, assistantMsg];
      setMessages(updated);
      saveSarthiChat(updated);
    } catch (err) {
      if (controller.signal.aborted) return;
      const typedErr = isAiError(err)
        ? err
        : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'));
      setAiError(typedErr);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  };

  const toggleMic = () => {
    setVoiceError(null);
    if (listening) {
      stopListenRef.current?.();
      stopListenRef.current = null;
      setListening(false);
      return;
    }

    const stop = startListening(language, {
      onPartial: (text) => setInput(text),
      onFinal: (text) => {
        setInput(text);
        setListening(false);
      },
      onError: (msg) => {
        setVoiceError(msg);
        setListening(false);
      },
      onEnd: () => {
        setListening(false);
      },
    });

    if (stop) {
      stopListenRef.current = stop;
      setListening(true);
    }
  };

  const handleSpeakMessage = (msg: SarthiChatMessage) => {
    if (speakingId === msg.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const speechBody = msg.board
      ? `${msg.text}. Formula: ${msg.board.formula}. ${msg.board.steps
          .map((s) => s.say || s.board)
          .join('. ')}. Answer: ${msg.board.answer}`
      : msg.text;
    speakText(speechBody, language, {
      onStart: () => setSpeakingId(msg.id),
      onEnd: () => setSpeakingId(null),
    });
  };

  const handleClearChat = () => {
    handleCancelRequest();
    stopSpeaking();
    setSpeakingId(null);
    setAiError(null);
    setSupportText(null);
    setSupportHint(false);
    setMessages([]);
    clearSarthiChat();
  };

  const goToRoute = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('cta.askSarthi', language)}
          className="fixed bottom-20 end-4 lg:bottom-6 lg:end-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-[var(--color-saffron-500)] px-4 py-3 text-sm font-semibold text-[var(--color-on-accent)] shadow-[var(--shadow-float)] hover:bg-[var(--color-saffron-600)] hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>{t('nav.sarthi', language)}</span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={t('fab.dialogAria', language)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-[var(--color-paper)] border-s border-[var(--color-ink-line)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--color-saffron-500)] text-[var(--color-on-accent)]">
                  <Bot className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[var(--color-ink)] leading-tight">
                    {t('fab.title', language)}
                  </h2>
                  <p className="text-[11px] text-[var(--color-ink-mute)] truncate">
                    {t('fab.subtitle', language)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  aria-label={t('fab.langAria', language)}
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
                  className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)] cursor-pointer"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native}
                    </option>
                  ))}
                </select>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title={t('chat.clearChats', language)}
                    aria-label={t('chat.clearChats', language)}
                    className="btn-ghost !py-1 !px-2 !text-[11px]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t('chat.clearChats', language)}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t('fab.closeAria', language)}
                  className="nav-icon h-8 w-8 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Quick app navigation */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--color-ink-line)] bg-[var(--color-paper-dim)]/60 px-3 py-2">
              <button
                type="button"
                onClick={() => goToRoute('/sarthi')}
                className="chip shrink-0 hover:border-[var(--color-saffron-400)] cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-[var(--color-saffron-500)]" />
                {t('fab.fullTutor', language)}
              </button>
              <button
                type="button"
                onClick={() => goToRoute('/my-class')}
                className="chip shrink-0 hover:border-[var(--color-saffron-400)] cursor-pointer"
              >
                <GraduationCap className="h-3 w-3" />
                {t('nav.myClass', language)}
              </button>
              <button
                type="button"
                onClick={() => goToRoute('/courses')}
                className="chip shrink-0 hover:border-[var(--color-saffron-400)] cursor-pointer"
              >
                <BookOpen className="h-3 w-3" />
                {t('common.courses', language)}
              </button>
              <button
                type="button"
                onClick={() => goToRoute('/coach')}
                className="chip shrink-0 hover:border-[var(--color-saffron-400)] cursor-pointer"
              >
                <Compass className="h-3 w-3" />
                {t('nav.coach', language)}
              </button>
              <button
                type="button"
                onClick={() => goToRoute('/planner')}
                className="chip shrink-0 hover:border-[var(--color-saffron-400)] cursor-pointer"
              >
                <Calendar className="h-3 w-3" />
                {t('nav.planner', language)}
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="panel p-4">
                    <p className="text-sm font-semibold text-[var(--color-ink)]">
                      {t('fab.welcomeTitle', language)}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-ink-soft)]">
                      {t('fab.welcomeDesc', language)}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="datum">{t('fab.starterHeading', language)}</p>
                    <div className="flex flex-wrap gap-2">
                      {STARTER_PROMPTS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => sendQuestion(chip)}
                          className="rounded-xl border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-3 py-2 text-start text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-saffron-400)] hover:bg-[var(--color-saffron-50)] transition-colors cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 ${
                        msg.role === 'user'
                          ? 'bg-[var(--color-saffron-500)] text-[var(--color-on-accent)]'
                          : 'panel text-[var(--color-ink)]'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                      ) : (
                        <>
                          {renderFormattedText(msg.text)}
                          {msg.board && (
                            <MiniBoardCard
                              board={msg.board}
                              language={language}
                              onOpenFullTutor={() => goToRoute('/sarthi')}
                            />
                          )}
                          {msg.usedFallback && (
                            <div className="mt-2 pt-2 border-t border-[var(--color-ink-line)]">
                              <button
                                type="button"
                                onClick={() => goToRoute('/my-class')}
                                className="btn-text !py-0 !text-xs"
                              >
                                {t('myClass.browseNotesLink', language)}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {msg.role === 'assistant' && (!msg.usedFallback || isTtsSupported()) && (
                      <div className="mt-1 flex flex-wrap items-center gap-2 px-0.5">
                        {isTtsSupported() && (
                          <button
                            type="button"
                            onClick={() => handleSpeakMessage(msg)}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-ink-mute)] hover:text-[var(--color-saffron-600)] cursor-pointer"
                          >
                            {speakingId === msg.id ? (
                              <>
                                <Square className="h-3 w-3 fill-current" />
                                {t('common.stop', language)}
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3 w-3" />
                                {t('common.speak', language)}
                              </>
                            )}
                          </button>
                        )}
                        {!msg.usedFallback && (
                          <AiFeedbackButtons
                            action={msg.board ? 'chat-board' : 'chat'}
                            language={language}
                            compact
                          />
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}

              {loading && (
                <div className="panel max-w-[90%] px-4 py-3 text-xs text-[var(--color-ink-soft)] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="voice-bars scale-75" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                    </span>
                    {t('fab.thinking', language)}
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelRequest}
                    className="btn-ghost !py-1 !px-2.5 !text-[11px]"
                  >
                    {t('common.cancel', language)}
                  </button>
                </div>
              )}
              {showConsentGate && (
                <AiConsentGatePanel
                  language={language}
                  compact
                  onGranted={() => {
                    setShowConsentGate(false);
                    const nextQ = pendingQuestion;
                    setPendingQuestion(null);
                    if (nextQ) {
                      void sendQuestion(nextQ);
                    }
                  }}
                  onDeclineOffline={() => {
                    setShowConsentGate(false);
                    if (pendingQuestion && detectCrisis(pendingQuestion) === 'moderate') {
                      setSupportHint(true);
                    }
                    setPendingQuestion(null);
                  }}
                />
              )}
              {supportText && (
                <SupportCard
                  language={language}
                  customText={supportText}
                  compact
                  onNavigate={() => setOpen(false)}
                />
              )}
              {supportHint && !supportText && (
                <SupportCard
                  variant="hint"
                  language={language}
                  onNavigate={() => setOpen(false)}
                />
              )}
              <AiErrorBanner error={aiError} onDismiss={() => setAiError(null)} language={language} />
              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="border-t border-[var(--color-ink-line)] bg-[var(--color-paper-light)] p-3 space-y-2"
            >
              {voiceError && (
                <p className="text-xs text-[var(--color-danger)]">{voiceError}</p>
              )}
              <div className="flex items-center gap-2">
                {isSttSupported() && (
                  <button
                    type="button"
                    onClick={toggleMic}
                    aria-label={
                      listening
                        ? t('common.micStopAria', language)
                        : t('common.micStartAria', language)
                    }
                    title={t('common.micTap', language)}
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border cursor-pointer transition-colors ${
                      listening
                        ? 'border-[var(--color-saffron-500)] bg-[var(--color-saffron-500)] text-[var(--color-on-accent)] animate-pulse'
                        : 'border-[var(--color-ink-line)] bg-[var(--color-paper)] text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>
                )}
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('cta.askSarthi', language)}
                  className="input flex-1 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  aria-label={t('fab.sendAria', language)}
                  className="btn-primary h-10 w-10 shrink-0 p-0 rounded-full"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <AiDisclaimer language={language} className="text-center" />
            </form>
          </div>
        </div>
      )}
    </>
  );
}

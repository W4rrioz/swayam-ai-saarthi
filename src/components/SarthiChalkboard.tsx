import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { BlackboardSolution, LanguageCode } from '../types/app';
import { isTtsSupported, speakText, stopSpeaking } from '../lib/voice';

export interface SarthiChalkboardProps {
  solution: BlackboardSolution;
  title?: string;
  language?: LanguageCode;
  autoPlay?: boolean;
  speakOnStep?: boolean;
}

type SpeedOption = 0.6 | 1 | 1.3 | 1.6;
const SPEED_OPTIONS: SpeedOption[] = [0.6, 1, 1.3, 1.6];

interface BoardLine {
  id: string;
  kind: 'given' | 'formula' | 'step' | 'answer' | 'tip';
  text: string;
  say?: string;
  stepNum?: number;
}

export function SarthiChalkboard({
  solution,
  title = 'Sarthi Chalkboard',
  language = 'en',
  autoPlay = true,
  speakOnStep = false,
}: SarthiChalkboardProps) {
  const lines = useMemo<BoardLine[]>(() => {
    const out: BoardLine[] = [];
    if (solution.given.length > 0) {
      out.push({
        id: 'given',
        kind: 'given',
        text: `Given: ${solution.given.join('  |  ')}`,
        say: `Given values: ${solution.given.join(', ')}`,
      });
    }
    if (solution.formula.trim()) {
      out.push({
        id: 'formula',
        kind: 'formula',
        text: `Formula: ${solution.formula}`,
        say: `Formula: ${solution.formula}`,
      });
    }
    solution.steps.forEach((step, idx) => {
      out.push({
        id: `step-${idx}`,
        kind: 'step',
        stepNum: idx + 1,
        text: step.board,
        say: step.say,
      });
    });
    if (solution.answer.trim()) {
      out.push({
        id: 'answer',
        kind: 'answer',
        text: `Answer: ${solution.answer}`,
        say: `Final answer is ${solution.answer}`,
      });
    }
    if (solution.tip?.trim()) {
      out.push({
        id: 'tip',
        kind: 'tip',
        text: `Exam Tip: ${solution.tip}`,
        say: solution.tip,
      });
    }
    return out;
  }, [solution]);

  const total = lines.length;
  const [visibleCount, setVisibleCount] = useState<number>(() => (total > 0 ? 1 : 0));
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay && total > 1);
  const [speed, setSpeed] = useState<SpeedOption>(1);
  const [voiceOn, setVoiceOn] = useState<boolean>(speakOnStep);
  const lastSpokenIdxRef = useRef<number>(-1);

  // Reset when solution changes
  useEffect(() => {
    setVisibleCount(total > 0 ? 1 : 0);
    setIsPlaying(autoPlay && total > 1);
    lastSpokenIdxRef.current = -1;
    return () => {
      stopSpeaking();
    };
  }, [solution, total, autoPlay]);

  // Auto-advance timer
  useEffect(() => {
    if (!isPlaying || visibleCount >= total) {
      if (visibleCount >= total && isPlaying) {
        setIsPlaying(false);
      }
      return;
    }
    const delayMs = Math.round(1800 / speed);
    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(total, prev + 1));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, visibleCount, total, speed]);

  // Speak current step aloud when voiceOn is active
  const activeIdx = Math.max(0, visibleCount - 1);
  const activeLine = lines[activeIdx];

  useEffect(() => {
    if (!voiceOn || !isTtsSupported() || !activeLine) return;
    if (lastSpokenIdxRef.current === activeIdx) return;
    lastSpokenIdxRef.current = activeIdx;
    const textToSpeak = activeLine.say || activeLine.text;
    speakText(textToSpeak, language, { rate: Math.min(1.35, Math.max(0.85, speed)) });
  }, [voiceOn, activeIdx, activeLine, language, speed]);

  const handleRestart = () => {
    stopSpeaking();
    lastSpokenIdxRef.current = -1;
    setVisibleCount(total > 0 ? 1 : 0);
    setIsPlaying(total > 1);
  };

  const handleTogglePlay = () => {
    if (visibleCount >= total) {
      handleRestart();
      return;
    }
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const handleStepBack = () => {
    stopSpeaking();
    setIsPlaying(false);
    setVisibleCount((prev) => Math.max(1, prev - 1));
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setVisibleCount((prev) => Math.min(total, prev + 1));
  };

  const handleShowAll = () => {
    stopSpeaking();
    setIsPlaying(false);
    setVisibleCount(total);
  };

  const handleToggleVoice = () => {
    if (voiceOn) {
      stopSpeaking();
      setVoiceOn(false);
    } else {
      lastSpokenIdxRef.current = -1;
      setVoiceOn(true);
    }
  };

  const handleSpeakCurrent = () => {
    if (!activeLine || !isTtsSupported()) return;
    speakText(activeLine.say || activeLine.text, language, {
      rate: Math.min(1.35, Math.max(0.85, speed)),
    });
  };

  const progressPct = total > 0 ? Math.round((visibleCount / total) * 100) : 0;
  const writeDurationSec = Math.max(0.28, Number((0.75 / speed).toFixed(2)));

  return (
    <div className="sarthi-board" role="region" aria-label={title}>
      <div className="sarthi-board-head flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-[#f2c46b]" aria-hidden="true" />
          <span className="font-semibold tracking-wider">{title}</span>
          <span className="opacity-70">
            · {visibleCount}/{total}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="sarthi-board-btn"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause chalkboard' : 'Play chalkboard'}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            className="sarthi-board-btn"
            onClick={handleRestart}
            aria-label="Restart chalkboard"
            title="Restart"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            className="sarthi-board-btn"
            onClick={handleStepBack}
            disabled={visibleCount <= 1}
            aria-label="Previous step"
            title="Step Back"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            className="sarthi-board-btn"
            onClick={handleStepForward}
            disabled={visibleCount >= total}
            aria-label="Next step"
            title="Step Forward"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleShowAll}
            disabled={visibleCount >= total}
            className="inline-flex h-[30px] items-center gap-1 rounded-lg bg-white/10 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#f4f1e8] hover:bg-white/20 disabled:opacity-40 cursor-pointer"
            title="Show all steps"
          >
            <Eye className="h-3.5 w-3.5" />
            Show All
          </button>

          <div
            className="flex items-center rounded-lg bg-white/8 p-0.5"
            role="group"
            aria-label="Playback speed"
          >
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSpeed(opt)}
                className={`rounded-md px-1.5 py-0.5 text-[11px] font-mono transition cursor-pointer ${
                  speed === opt
                    ? 'bg-[#f2c46b] text-[#16261f] font-bold'
                    : 'text-[#f4f1e8]/80 hover:bg-white/10'
                }`}
              >
                {opt}x
              </button>
            ))}
          </div>

          {isTtsSupported() && (
            <button
              type="button"
              className={`sarthi-board-btn ${voiceOn ? '!bg-[#f2c46b] !text-[#16261f]' : ''}`}
              onClick={handleToggleVoice}
              aria-pressed={voiceOn}
              aria-label={voiceOn ? 'Mute step voice' : 'Speak steps aloud'}
              title={voiceOn ? 'Auto-speak ON' : 'Auto-speak steps'}
            >
              {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </div>

      <ol className="sarthi-board-body">
        {lines.slice(0, visibleCount).map((line) => {
          const baseClass =
            line.kind === 'given'
              ? 'sarthi-chalk sarthi-chalk-given'
              : line.kind === 'formula'
                ? 'sarthi-chalk sarthi-chalk-formula'
                : line.kind === 'answer'
                  ? 'sarthi-chalk sarthi-chalk-answer'
                  : line.kind === 'tip'
                    ? 'sarthi-chalk sarthi-chalk-tip'
                    : 'sarthi-chalk';

          return (
            <li
              key={line.id}
              className={baseClass}
              style={{ animationDuration: `${writeDurationSec}s` }}
            >
              {line.kind === 'step' && line.stepNum !== undefined && (
                <span className="sarthi-chalk-no">{line.stepNum}.</span>
              )}
              <span>{line.text}</span>
            </li>
          );
        })}
      </ol>

      {activeLine?.say && (
        <div className="sarthi-board-caption flex items-center justify-between gap-3">
          <p className="m-0">
            <span className="mr-1.5 font-semibold text-[#f2c46b]">Sarthi says:</span>
            {activeLine.say}
          </p>
          {isTtsSupported() && (
            <button
              type="button"
              onClick={handleSpeakCurrent}
              className="shrink-0 inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-xs font-medium text-[#f4f1e8] hover:bg-white/20 cursor-pointer"
              aria-label="Speak this step aloud"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Speak
            </button>
          )}
        </div>
      )}

      <div className="sarthi-board-progress" aria-hidden="true">
        <div style={{ width: `${progressPct}%` }} />
      </div>
    </div>
  );
}

export default SarthiChalkboard;

import React, { useState } from 'react';
import {
  Mail,
  Trophy,
  MessageCircleQuestion,
  Clock,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  ListChecks,
  FileSpreadsheet,
  AlertTriangle,
} from 'lucide-react';
import { ActiveView, AppStep } from '../types';
import { BrandLogo } from './BrandLogo';

export interface TimerControlsProps {
  timerEnabled: boolean;
  onToggleEnabled: () => void;
  secondsLeft: number;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onAdjustMinutes: (delta: number) => void;
  onSetCustomMinutes: (minutes: number) => void;
}

interface NavbarProps {
  activeView: ActiveView;
  currentStep: AppStep;
  onSelectStep: (step: AppStep) => void;
  onOpenLetter: () => void;
  onOpenDashboard: () => void;
  onOpenCustomDoubt: () => void;
  totalMasteredText: string;
  timer: TimerControlsProps;
}

function formatTimer(totalSec: number): string {
  const clamped = Math.max(0, totalSec);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  currentStep,
  onSelectStep,
  onOpenLetter,
  onOpenDashboard,
  onOpenCustomDoubt,
  totalMasteredText,
  timer,
}) => {
  const [customInput, setCustomInput] = useState('');
  const showTimerPill = activeView === 'steps' && currentStep === 4;
  const isLowTime = timer.timerEnabled && timer.secondsLeft <= 300 && timer.secondsLeft > 0;
  const isTimeUp = timer.timerEnabled && timer.secondsLeft === 0;

  const steps: Array<{
    step: AppStep;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      step: 1,
      label: '1. Welcome',
      icon: <Mail className="h-3.5 w-3.5" />,
    },
    {
      step: 2,
      label: '2. Study Guide',
      icon: <BookOpen className="h-3.5 w-3.5" />,
    },
    {
      step: 3,
      label: '3. 60-Q Formula Practice',
      icon: <ListChecks className="h-3.5 w-3.5" />,
    },
    {
      step: 4,
      label: '4. Sample Paper',
      icon: <FileSpreadsheet className="h-3.5 w-3.5" />,
    },
  ];

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customInput, 10);
    if (!Number.isNaN(val) && val > 0 && val <= 360) {
      timer.onSetCustomMinutes(val);
      setCustomInput('');
    }
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-stone-200/90 bg-white/95 backdrop-blur-md shadow-xs">
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        {/* Top Row: Brand + Global Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 py-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectStep(2)}
              className="flex items-center gap-2.5 text-left cursor-pointer group"
            >
              <div className="shrink-0 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-2 drop-shadow-sm">
                <BrandLogo size={44} />
              </div>
              <div>
                <div className="font-display text-base sm:text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-950 via-indigo-800 to-amber-600 bg-clip-text text-transparent leading-tight">
                  Future Board Legend
                </div>
                <div className="text-[11px] font-medium text-slate-500">
                  CBSE Class 10 • Maths Basic (Code 241) • Vaibhav&apos;s Edition
                </div>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Countdown Timer Pill (visible in Step 4 Sample Paper mode) */}
            {showTimerPill && (
              <div
                className={`flex flex-wrap items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs transition-colors ${
                  isTimeUp
                    ? 'border-red-400 bg-red-100 text-red-900 animate-pulse'
                    : isLowTime
                      ? 'border-red-300 bg-red-50 text-red-800'
                      : timer.timerEnabled
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-950'
                        : 'border-stone-200 bg-stone-100 text-slate-600'
                }`}
              >
                <button
                  type="button"
                  onClick={timer.onToggleEnabled}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold cursor-pointer ${
                    timer.timerEnabled
                      ? 'bg-indigo-700 text-white'
                      : 'bg-white text-slate-700 border border-stone-300'
                  }`}
                  title="Toggle Timer ON / Untimed Practice OFF"
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>{timer.timerEnabled ? 'Timer ON' : 'Untimed OFF'}</span>
                </button>

                {timer.timerEnabled && (
                  <>
                    <span
                      className={`font-mono-tech text-sm font-bold px-1.5 ${
                        isLowTime || isTimeUp ? 'text-red-700' : 'text-indigo-950'
                      }`}
                    >
                      {(isLowTime || isTimeUp) && (
                        <AlertTriangle className="inline h-3.5 w-3.5 mr-1 text-red-600" />
                      )}
                      {formatTimer(timer.secondsLeft)}
                    </span>

                    <div className="flex items-center gap-1">
                      {!timer.isRunning ? (
                        <button
                          type="button"
                          onClick={timer.onStart}
                          className="rounded-md bg-emerald-600 px-2 py-1 font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                          title="Start Timer"
                        >
                          <Play className="h-3 w-3 inline mr-0.5" />
                          Start
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={timer.onPause}
                          className="rounded-md bg-amber-500 px-2 py-1 font-semibold text-white hover:bg-amber-600 cursor-pointer"
                          title="Pause Timer"
                        >
                          <Pause className="h-3 w-3 inline mr-0.5" />
                          Pause
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={timer.onReset}
                        className="rounded-md border border-stone-300 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-stone-100 cursor-pointer"
                        title="Reset Timer"
                      >
                        <RotateCcw className="h-3 w-3 inline" />
                      </button>
                      <button
                        type="button"
                        onClick={() => timer.onAdjustMinutes(-5)}
                        className="hidden md:inline-flex rounded-md border border-stone-300 bg-white px-1.5 py-1 font-medium text-slate-700 hover:bg-stone-100 cursor-pointer"
                      >
                        -5m
                      </button>
                      <button
                        type="button"
                        onClick={() => timer.onAdjustMinutes(5)}
                        className="hidden md:inline-flex rounded-md border border-stone-300 bg-white px-1.5 py-1 font-medium text-slate-700 hover:bg-stone-100 cursor-pointer"
                      >
                        +5m
                      </button>
                      <form
                        onSubmit={handleCustomSubmit}
                        className="hidden lg:flex items-center gap-1"
                      >
                        <input
                          type="number"
                          min={1}
                          max={360}
                          value={customInput}
                          onChange={(e) => setCustomInput(e.target.value)}
                          placeholder="Mins"
                          className="w-14 rounded-md border border-stone-300 bg-white px-1.5 py-0.5 text-xs text-slate-800"
                        />
                        <button
                          type="submit"
                          className="rounded-md bg-slate-700 px-1.5 py-0.5 text-[11px] font-medium text-white hover:bg-slate-800 cursor-pointer"
                        >
                          Set
                        </button>
                      </form>
                    </div>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onOpenLetter}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-amber-950 hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <Mail className="h-4 w-4 text-amber-600" />
              <span>Vaibhav&apos;s Letter</span>
            </button>

            <button
              type="button"
              onClick={onOpenDashboard}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeView === 'dashboard'
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              <Trophy className="h-4 w-4" />
              <span>Master Dashboard 🏆</span>
              <span
                className={`hidden sm:inline-block rounded-full px-1.5 py-0.5 text-[11px] font-mono-tech ${
                  activeView === 'dashboard'
                    ? 'bg-emerald-800 text-emerald-100'
                    : 'bg-emerald-200/80 text-emerald-950'
                }`}
              >
                {totalMasteredText}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCustomDoubt}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-3 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-indigo-800 transition-colors cursor-pointer"
            >
              <MessageCircleQuestion className="h-4 w-4 text-amber-300" />
              <span>AI Doubt Solver</span>
            </button>
          </div>
        </div>

        {/* 4-Step Progress Stepper Bar */}
        <div className="border-t border-stone-100 py-2 overflow-x-auto">
          <nav
            aria-label="4-Step Study Flow"
            className="flex items-center gap-1.5 sm:gap-2 min-w-max"
          >
            {steps.map((item, idx) => {
              const isActive =
                activeView === 'steps' && currentStep === item.step;
              const isPast =
                activeView === 'steps' && currentStep > item.step;
              return (
                <React.Fragment key={item.step}>
                  <button
                    type="button"
                    onClick={() => onSelectStep(item.step)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-900 text-white shadow-xs'
                        : isPast
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                  {idx < steps.length - 1 && (
                    <span className="text-stone-300 text-xs font-bold select-none">
                      →
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};

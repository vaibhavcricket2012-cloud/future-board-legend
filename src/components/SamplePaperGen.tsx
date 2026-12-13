import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  FileSpreadsheet,
  Layers,
  Loader2,
  MessageCircleQuestion,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CHAPTERS, MARKS_TO_MINUTES } from '../data/curriculum';
import {
  DoubtContext,
  PaperDifficulty,
  PaperMarks,
  PaperViewMode,
  SamplePaper,
  SamplePaperQuestion,
} from '../types';
import { fetchSamplePaper } from '../utils/api';
import { MathText } from './MathText';
import { TimerControlsProps } from './Navbar';

interface SamplePaperGenProps {
  selectedChapters: number[];
  onChangeSelectedChapters: (ids: number[]) => void;
  onBackToStudyGuide: () => void;
  onOpenDoubt: (ctx: DoubtContext) => void;
  timer: TimerControlsProps;
  paperMarks: PaperMarks;
  onChangePaperMarks: (marks: PaperMarks) => void;
  paper: SamplePaper | null;
  onChangePaper: (paper: SamplePaper | null) => void;
  previousSignatures: string[];
  onAddSignatures: (sigs: string[]) => void;
}

const DIFFICULTIES: Array<{
  value: PaperDifficulty;
  desc: string;
}> = [
  {
    value: 'Easy',
    desc: 'Direct NCERT formula application & straightforward calculations',
  },
  {
    value: 'Moderate',
    desc: 'Standard 2–3 step NCERT + Exemplar conceptual application',
  },
  {
    value: 'Hard',
    desc: 'Challenging multi-step word problems & tricky combinations (Code 241)',
  },
  {
    value: 'Board Level',
    desc: 'Exact replica of official CBSE Class 10 Basic (Code 241) board paper',
  },
];

const MARKS_OPTIONS: Array<{ marks: PaperMarks; minsLabel: string }> = [
  { marks: 20, minsLabel: '45 Mins' },
  { marks: 40, minsLabel: '90 Mins (1h 30m)' },
  { marks: 60, minsLabel: '135 Mins (2h 15m)' },
  { marks: 80, minsLabel: '180 Mins (3 Hours)' },
];

function formatTime(totalSec: number): string {
  const clamped = Math.max(0, totalSec);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const SamplePaperGen: React.FC<SamplePaperGenProps> = ({
  selectedChapters,
  onChangeSelectedChapters,
  onBackToStudyGuide,
  onOpenDoubt,
  timer,
  paperMarks,
  onChangePaperMarks,
  paper,
  onChangePaper,
  previousSignatures,
  onAddSignatures,
}) => {
  const [difficulty, setDifficulty] = useState<PaperDifficulty>('Board Level');
  const [viewMode, setViewMode] = useState<PaperViewMode>('both');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customMinsInput, setCustomMinsInput] = useState('');
  const [showChapterEditor, setShowChapterEditor] = useState(false);

  const toggleChapter = (id: number) => {
    const exists = selectedChapters.includes(id);
    const next = exists
      ? selectedChapters.filter((c) => c !== id)
      : [...selectedChapters, id].sort((a, b) => a - b);
    onChangeSelectedChapters(next);
  };

  const handleGenerate = async () => {
    if (selectedChapters.length === 0) {
      setError('Please select at least 1 chapter to generate a Sample Paper.');
      return;
    }

    const setId = `SET-241-${Math.floor(100000 + Math.random() * 900000)}`;
    setLoading(true);
    setError(null);

    try {
      const generated = await fetchSamplePaper({
        chapterIds: selectedChapters,
        difficulty,
        marks: paperMarks,
        setId,
        previousSignatures,
      });

      const newSigs: string[] = [];
      for (const sec of generated.sections) {
        for (const q of sec.questions) {
          if (q.topicSignature) {
            newSigs.push(q.topicSignature);
          }
        }
      }
      onAddSignatures(newSigs);
      onChangePaper(generated);
      // Reset timer to exact paper minutes when a fresh paper arrives
      timer.onSetCustomMinutes(MARKS_TO_MINUTES[paperMarks]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate Sample Paper.'
      );
    } finally {
      setLoading(false);
    }
  };

  const buildDoubtPayload = (q: SamplePaperQuestion): DoubtContext => {
    let fullText = q.questionText;
    if (q.orQuestionText) {
      fullText += `\n\n**OR**\n\n${q.orQuestionText}`;
    }
    if (q.caseSubParts && q.caseSubParts.length > 0) {
      fullText +=
        '\n\n' +
        q.caseSubParts
          .map(
            (sp) =>
              `**${sp.label} (${sp.marks}m):** ${sp.text}${sp.orText ? `\n**OR:** ${sp.orText}` : ''}`
          )
          .join('\n\n');
    }
    return {
      sourceLabel: `Sample Paper (${paper?.setId || 'Code 241'}) • Q${q.qNo} (${q.marks}m)`,
      chapterTitle: q.chapterTag || paper?.chapterNames.join(', '),
      questionText: fullText,
      options: q.options,
      marks: q.marks,
      questionType: q.type,
    };
  };

  const isLowTime =
    timer.timerEnabled && timer.secondsLeft <= 300 && timer.secondsLeft > 0;
  const isTimeUp = timer.timerEnabled && timer.secondsLeft === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      {/* Header Banner (hidden on print) */}
      <div className="no-print flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 p-5 sm:p-6 text-white shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-0.5 text-xs font-semibold text-amber-200">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            STEP 4 • CBSE BASIC MATHS (CODE 241) SAMPLE PAPER GENERATOR
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
            Unlimited Unique Board Sample Papers &amp; Exam Timer
          </h1>
          <p className="mt-1 text-sm text-indigo-200">
            Anti-repetition Set Engine generates 100% fresh questions every click with exact CBSE Code 241 marking schemes &amp; PDF print export.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToStudyGuide}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>← Back to Basics, Notes &amp; Formula Sheet</span>
        </button>
      </div>

      {/* Configuration Bar (hidden on print) */}
      <section className="no-print rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        {/* Selected Chapters Summary + Modify Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Layers className="h-4 w-4 text-indigo-600" />
              <span>Selected Chapters ({selectedChapters.length}/14):</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedChapters.length === 0 ? (
                <span className="text-xs font-semibold text-red-600">
                  No chapters selected — click Modify Chapters to pick at least 1!
                </span>
              ) : selectedChapters.length === 14 ? (
                <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-bold text-indigo-900">
                  All 14 Chapters (Full CBSE Code 241 Syllabus)
                </span>
              ) : (
                selectedChapters.map((id) => {
                  const ch = CHAPTERS.find((c) => c.id === id);
                  return (
                    <span
                      key={id}
                      className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-900"
                    >
                      Ch {id}: {ch?.shortTitle}
                    </span>
                  );
                })
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowChapterEditor((v) => !v)}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 cursor-pointer"
          >
            {showChapterEditor ? 'Done Editing Chapters' : 'Modify Chapters'}
          </button>
        </div>

        {/* Expandable Multi-Chapter Editor */}
        {showChapterEditor && (
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700">
                Toggle single or combined chapters for this Sample Paper:
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChangeSelectedChapters(CHAPTERS.map((c) => c.id))
                  }
                  className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-900 hover:bg-indigo-200 cursor-pointer"
                >
                  Select All (1–14)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSelectedChapters([])}
                  className="rounded-lg bg-stone-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-stone-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {CHAPTERS.map((ch) => {
                const checked = selectedChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => toggleChapter(ch.id)}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold cursor-pointer ${
                      checked
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                        : 'border-stone-200 bg-white text-slate-700'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-indigo-700 bg-indigo-700 text-white'
                          : 'border-stone-300 bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="truncate">
                      Ch {ch.id}: {ch.shortTitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Difficulty + Marks + Timer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Difficulty Selector (4 options) */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              1. Difficulty Level
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DIFFICULTIES.map((d) => {
                const active = difficulty === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setDifficulty(d.value)}
                    title={d.desc}
                    className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20'
                        : 'border-stone-200 bg-stone-50/60 hover:bg-white'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">
                      {d.value}
                    </div>
                    <div className="mt-0.5 text-[10px] leading-tight text-slate-500 line-clamp-2">
                      {d.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Marks & Smart Auto-Timer Selector (4 options) */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              2. Marks &amp; Smart Auto-Timer
            </label>
            <div className="grid grid-cols-2 gap-2">
              {MARKS_OPTIONS.map((opt) => {
                const active = paperMarks === opt.marks;
                return (
                  <button
                    key={opt.marks}
                    type="button"
                    onClick={() => onChangePaperMarks(opt.marks)}
                    className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20'
                        : 'border-stone-200 bg-stone-50/60 hover:bg-white'
                    }`}
                  >
                    <div className="text-sm font-bold text-indigo-950">
                      {opt.marks} Marks
                    </div>
                    <div className="text-[11px] font-medium text-slate-600">
                      ⏱ Auto: {opt.minsLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Adjustable Timer Widget */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              3. Exam Countdown Timer Controls
            </label>
            <div
              className={`rounded-xl border p-3 space-y-2.5 ${
                isTimeUp
                  ? 'border-red-400 bg-red-50'
                  : isLowTime
                    ? 'border-red-300 bg-red-50/70'
                    : 'border-stone-200 bg-stone-50/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={timer.onToggleEnabled}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    timer.timerEnabled
                      ? 'bg-indigo-700 text-white'
                      : 'bg-white border border-stone-300 text-slate-700'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>
                    {timer.timerEnabled ? 'Timer ON' : 'Untimed Practice OFF'}
                  </span>
                </button>

                {timer.timerEnabled && (
                  <span
                    className={`font-mono-tech text-lg font-bold ${
                      isLowTime || isTimeUp ? 'text-red-700' : 'text-indigo-950'
                    }`}
                  >
                    {(isLowTime || isTimeUp) && (
                      <AlertTriangle className="inline h-4 w-4 mr-1 text-red-600" />
                    )}
                    {formatTime(timer.secondsLeft)}
                  </span>
                )}
              </div>

              {timer.timerEnabled && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!timer.isRunning ? (
                      <button
                        type="button"
                        onClick={timer.onStart}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <Play className="h-3 w-3" /> Start
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={timer.onPause}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-bold text-white hover:bg-amber-600 cursor-pointer"
                      >
                        <Pause className="h-3 w-3" /> Pause
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={timer.onReset}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-stone-100 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" /> Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => timer.onAdjustMinutes(-5)}
                      className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-stone-100 cursor-pointer"
                    >
                      -5 Min
                    </button>
                    <button
                      type="button"
                      onClick={() => timer.onAdjustMinutes(5)}
                      className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-stone-100 cursor-pointer"
                    >
                      +5 Min
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const m = parseInt(customMinsInput, 10);
                      if (!Number.isNaN(m) && m > 0 && m <= 360) {
                        timer.onSetCustomMinutes(m);
                        setCustomMinsInput('');
                      }
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="number"
                      min={1}
                      max={360}
                      value={customMinsInput}
                      onChange={(e) => setCustomMinsInput(e.target.value)}
                      placeholder="Custom minutes..."
                      className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-900 cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <div className="text-xs text-slate-500">
            Session anti-repetition history:{' '}
            <strong className="text-slate-700">
              {previousSignatures.length} unique problems logged
            </strong>{' '}
            (every new generation avoids repeating past numbers &amp; contexts)
          </div>

          <button
            type="button"
            disabled={loading || selectedChapters.length === 0}
            onClick={() => void handleGenerate()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-700 to-indigo-900 px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-md hover:from-indigo-600 hover:to-indigo-800 disabled:opacity-50 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Generating Brand-New Unique Sample Paper...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5 text-amber-300" />
                <span>Generate Study Material</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Error State */}
      {error && (
        <div className="no-print flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Failed to generate sample paper</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="no-print rounded-2xl border border-indigo-200 bg-white p-10 text-center shadow-xs">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-700" />
          <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
            Drafting your fresh {paperMarks}-Mark CBSE Basic (Code 241) Paper...
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 max-w-lg mx-auto">
            Building {difficulty} questions across exact CBSE sections (MCQs, Assertion-Reason, VSA, SA, LA &amp; Case Studies) along with complete step-by-step CBSE marking scheme solutions.
          </p>
        </div>
      )}

      {/* Generated Paper View */}
      {!loading && paper && (
        <div className="space-y-4">
          {/* Segmented View Mode Bar + Print Button (hidden on print) */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
            <div
              role="group"
              aria-label="Sample Paper View Mode"
              className="flex flex-wrap items-center gap-1.5 rounded-xl bg-stone-100 p-1"
            >
              {(
                [
                  { id: 'both', label: 'Question Paper + Solution Sheet' },
                  { id: 'questions', label: 'Only Question Paper' },
                  { id: 'solutions', label: 'Only Solution Sheet' },
                ] as Array<{ id: PaperViewMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setViewMode(m.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    viewMode === m.id
                      ? 'bg-indigo-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-800 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Print / Save as PDF</span>
            </button>
          </div>

          {/* Printable Paper Sheet */}
          <div className="print-paper-container rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm space-y-6">
            {/* Official CBSE Paper Header */}
            <header className="border-b-2 border-slate-900 pb-4 text-center space-y-2">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-600">
                Sample Question Paper • Unique Anti-Repetition Edition
              </div>
              <h2 className="font-display text-lg sm:text-2xl font-bold uppercase tracking-wide text-slate-950">
                CENTRAL BOARD OF SECONDARY EDUCATION (CBSE) | CLASS X | MATHEMATICS BASIC (CODE 241)
              </h2>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs sm:text-sm font-semibold text-slate-800 border-t border-stone-200">
                <div>
                  Set ID:{' '}
                  <span className="font-mono-tech font-bold text-indigo-900">
                    {paper.setId}
                  </span>
                </div>
                <div>Difficulty: {paper.difficulty}</div>
                <div>Time Allowed: {paper.timeAllowedMinutes} Minutes</div>
                <div>Maximum Marks: {paper.maxMarks}</div>
              </div>

              <div className="text-xs text-slate-600">
                <strong>Chapters Covered:</strong> {paper.chapterNames.join(' • ')}
              </div>
            </header>

            {/* General Instructions (shown in Question modes) */}
            {viewMode !== 'solutions' && (
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs sm:text-sm space-y-1.5">
                <h3 className="font-bold uppercase tracking-wide text-slate-900">
                  General Instructions:
                </h3>
                <ol className="list-decimal pl-5 space-y-1 text-slate-700">
                  {paper.generalInstructions.map((inst, i) => (
                    <li key={i}>
                      <MathText content={inst} compact />
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* QUESTION PAPER SECTIONS (when viewMode is 'both' or 'questions') */}
            {viewMode !== 'solutions' && (
              <div className="space-y-8">
                {paper.sections.map((section) => (
                  <section key={section.name} className="space-y-4">
                    <div className="border-y border-slate-800 bg-slate-100 px-4 py-2.5 text-center">
                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-950">
                        {section.title} ({section.totalMarks} Marks)
                      </h3>
                      <p className="text-xs text-slate-700 mt-0.5">
                        {section.instruction}
                      </p>
                    </div>

                    <div className="space-y-5">
                      {section.questions.map((q) => (
                        <div
                          key={q.qNo}
                          className="print-break-inside-avoid border-b border-stone-200 pb-4 last:border-b-0"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                <span className="font-bold text-slate-950">
                                  Q{q.qNo}.
                                </span>
                                <span className="no-print rounded bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                  {q.chapterTag}
                                </span>
                              </div>
                              <MathText content={q.questionText} />
                            </div>
                            <span className="shrink-0 font-bold text-xs sm:text-sm text-slate-800">
                              [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
                            </span>
                          </div>

                          {/* Options for MCQ / Assertion-Reason */}
                          {q.options && (
                            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4">
                              {(['A', 'B', 'C', 'D'] as const).map((k) => (
                                <div key={k} className="flex items-start gap-1.5 text-sm">
                                  <span className="font-semibold text-slate-900">
                                    ({k})
                                  </span>
                                  <MathText content={q.options?.[k] || ''} compact />
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Internal OR choice */}
                          {q.orQuestionText && (
                            <div className="mt-3 pl-4">
                              <div className="my-1.5 text-center text-xs font-bold uppercase tracking-widest text-slate-500">
                                — OR —
                              </div>
                              <MathText content={q.orQuestionText} />
                            </div>
                          )}

                          {/* Case Study Sub-parts */}
                          {q.caseSubParts && q.caseSubParts.length > 0 && (
                            <div className="mt-3 space-y-2.5 pl-4 border-l-2 border-indigo-200">
                              {q.caseSubParts.map((sp, spIdx) => (
                                <div key={spIdx} className="space-y-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-start gap-1.5 text-sm">
                                      <span className="font-bold text-slate-900">
                                        {sp.label}
                                      </span>
                                      <MathText content={sp.text} compact />
                                    </div>
                                    <span className="shrink-0 text-xs font-semibold text-slate-600">
                                      [{sp.marks}m]
                                    </span>
                                  </div>
                                  {sp.orText && (
                                    <div className="pl-4 text-sm">
                                      <span className="text-xs font-bold text-slate-500 mr-2">
                                        OR
                                      </span>
                                      <MathText
                                        content={sp.orText}
                                        compact
                                        className="inline-block"
                                      />
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Mandatory Per-Question Ultra-Detailed Doubt Button */}
                          <div className="no-print mt-3">
                            <button
                              type="button"
                              onClick={() => onOpenDoubt(buildDoubtPayload(q))}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100 transition-colors cursor-pointer"
                            >
                              <MessageCircleQuestion className="h-3.5 w-3.5 text-amber-600" />
                              <span>Explain This Doubt in Ultra-Detail</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}

            {/* SOLUTION SHEET / CBSE MARKING SCHEME (when viewMode is 'both' or 'solutions') */}
            {viewMode !== 'questions' && (
              <div
                className={`space-y-6 ${
                  viewMode === 'both'
                    ? 'print-page-break-before border-t-4 border-indigo-900 pt-8 mt-8'
                    : ''
                }`}
              >
                <div className="rounded-xl bg-emerald-900 px-5 py-3 text-center text-white">
                  <h3 className="font-display text-lg sm:text-xl font-bold">
                    CBSE OFFICIAL-STYLE MARKING SCHEME &amp; STEP-BY-STEP SOLUTION SHEET
                  </h3>
                  <p className="text-xs text-emerald-100">
                    Set ID: {paper.setId} • Class X Mathematics Basic (Code 241) • {paper.maxMarks} Marks
                  </p>
                </div>

                {paper.sections.map((section) => (
                  <section key={`sol-${section.name}`} className="space-y-4">
                    <h4 className="border-b border-emerald-300 pb-1 font-display text-base font-bold text-emerald-950">
                      Solutions — {section.title}
                    </h4>

                    <div className="space-y-4">
                      {section.questions.map((q) => (
                        <div
                          key={`sol-q-${q.qNo}`}
                          className="print-break-inside-avoid rounded-xl border border-stone-200 bg-stone-50/50 p-4 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-indigo-950">
                                Q{q.qNo}.
                              </span>
                              {q.correctOption && (
                                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                                  Answer: Option ({q.correctOption})
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-semibold text-slate-600">
                              [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
                            </span>
                          </div>

                          <MathText content={q.solutionSteps} compact />

                          {q.orSolutionSteps && (
                            <div className="mt-2 border-t border-stone-200 pt-2">
                              <div className="text-xs font-bold uppercase text-indigo-800 mb-1">
                                Solution for OR Choice:
                              </div>
                              <MathText content={q.orSolutionSteps} compact />
                            </div>
                          )}

                          {q.caseSubParts && q.caseSubParts.length > 0 && (
                            <div className="mt-2 space-y-2 border-t border-stone-200 pt-2">
                              {q.caseSubParts.map((sp, spIdx) => (
                                <div key={spIdx} className="text-sm space-y-1">
                                  <div className="font-bold text-slate-900">
                                    Sub-part {sp.label} [{sp.marks}m]:
                                  </div>
                                  <MathText content={sp.solution} compact />
                                  {sp.orSolution && (
                                    <div className="pl-3 border-l-2 border-amber-300">
                                      <span className="text-xs font-bold text-amber-800">
                                        OR Solution:{' '}
                                      </span>
                                      <MathText content={sp.orSolution} compact />
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {q.finalAnswer && (
                            <div className="rounded-lg bg-white border border-emerald-200 px-3 py-1.5 text-sm font-semibold text-emerald-950">
                              <span className="text-emerald-700 mr-1">
                                Final Answer:
                              </span>
                              <MathText
                                content={q.finalAnswer}
                                compact
                                className="inline-block"
                              />
                            </div>
                          )}

                          {viewMode === 'solutions' && (
                            <div className="no-print pt-1">
                              <button
                                type="button"
                                onClick={() => onOpenDoubt(buildDoubtPayload(q))}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
                              >
                                <MessageCircleQuestion className="h-3.5 w-3.5 text-amber-600" />
                                <span>Explain This Doubt in Ultra-Detail</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

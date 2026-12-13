import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Filter,
  FunctionSquare,
  HardDriveDownload,
  Layers,
  Loader2,
  MessageCircleQuestion,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { CHAPTERS, getChapterById } from '../data/curriculum';
import {
  DifficultyBand,
  DoubtContext,
  PracticeBank,
  PracticeMode,
  PracticeQuestion,
  SolvedProgressMap,
} from '../types';
import { fetchPracticeBatch } from '../utils/api';
import {
  countSolvedBreakdown,
  getPracticeBankKey,
  savePracticeBankToVault,
  saveProgressForBank,
} from '../utils/storage';
import { InlineFormula, MathText } from './MathText';

interface PracticeBank60Props {
  selectedChapters: number[];
  activePracticeChapterId: number;
  onChangePracticeChapterId: (id: number) => void;
  practiceBanks: Record<string, PracticeBank>;
  onSavePracticeBank: (bank: PracticeBank) => void;
  solvedProgress: Record<string, SolvedProgressMap>;
  onUpdateSolvedProgress: (bankKey: string, nextMap: SolvedProgressMap) => void;
  onOpenDoubt: (ctx: DoubtContext) => void;
  onGoToSamplePaper: () => void;
}

type BatchStatus = 'idle' | 'loading' | 'done' | 'error';

export const PracticeBank60: React.FC<PracticeBank60Props> = ({
  selectedChapters,
  activePracticeChapterId,
  onChangePracticeChapterId,
  practiceBanks,
  onSavePracticeBank,
  solvedProgress,
  onUpdateSolvedProgress,
  onOpenDoubt,
  onGoToSamplePaper,
}) => {
  const chapter = getChapterById(activePracticeChapterId);

  const [mode, setMode] = useState<PracticeMode>('chapter');
  const [selectedFormulaId, setSelectedFormulaId] = useState<string>(
    chapter.formulas[0]?.id || ''
  );
  const [activeTab, setActiveTab] = useState<DifficultyBand>('Easy');
  const [hideSolved, setHideSolved] = useState(false);
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [showAllSolutions, setShowAllSolutions] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [batchStatuses, setBatchStatuses] = useState<Record<DifficultyBand, BatchStatus>>({
    Easy: 'idle',
    Moderate: 'idle',
    'Board Level': 'idle',
  });
  const [error, setError] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Sync formula default when chapter changes
  useEffect(() => {
    const ch = getChapterById(activePracticeChapterId);
    if (!ch.formulas.some((f) => f.id === selectedFormulaId)) {
      setSelectedFormulaId(ch.formulas[0]?.id || '');
    }
  }, [activePracticeChapterId, selectedFormulaId]);

  const activeFormula =
    chapter.formulas.find((f) => f.id === selectedFormulaId) ||
    chapter.formulas[0];

  const currentBankKey = getPracticeBankKey(
    chapter.id,
    mode,
    mode === 'formula' ? activeFormula?.id : undefined
  );
  const currentBank = practiceBanks[currentBankKey];
  const currentProgressMap = solvedProgress[currentBankKey] || {};
  const breakdown = countSolvedBreakdown(currentProgressMap);
  const overallPct = Math.round((breakdown.total / 60) * 100);

  const handleGenerate60 = async (forceNew = false) => {
    if (!forceNew && currentBank) {
      return;
    }

    setGenerating(true);
    setError(null);
    setBatchStatuses({
      Easy: 'loading',
      Moderate: 'loading',
      'Board Level': 'loading',
    });

    try {
      const commonParams = {
        chapterId: chapter.id,
        mode,
        ...(mode === 'formula' && activeFormula
          ? {
              formulaId: activeFormula.id,
              formulaName: activeFormula.name,
              formulaExpression: activeFormula.expression,
              formulaDescription: activeFormula.description,
            }
          : {}),
      };

      const runBatch = async (
        difficulty: DifficultyBand,
        startNumber: number
      ): Promise<PracticeQuestion[]> => {
        try {
          const res = await fetchPracticeBatch({
            ...commonParams,
            difficulty,
            startNumber,
          });
          setBatchStatuses((prev) => ({ ...prev, [difficulty]: 'done' }));
          return res.questions;
        } catch (err) {
          setBatchStatuses((prev) => ({ ...prev, [difficulty]: 'error' }));
          throw err;
        }
      };

      const [easyQs, modQs, boardQs] = await Promise.all([
        runBatch('Easy', 1),
        runBatch('Moderate', 21),
        runBatch('Board Level', 41),
      ]);

      const merged: PracticeQuestion[] = [...easyQs, ...modQs, ...boardQs];
      const newBank: PracticeBank = {
        bankKey: currentBankKey,
        chapterId: chapter.id,
        mode,
        ...(mode === 'formula' && activeFormula
          ? {
              formulaId: activeFormula.id,
              formulaName: activeFormula.name,
            }
          : {}),
        generatedAt: new Date().toISOString(),
        questions: merged,
      };

      await savePracticeBankToVault(newBank);
      onSavePracticeBank(newBank);
      setActiveTab('Easy');
      setExpandedSolutions({});
      setShowAllSolutions(false);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to build all 3 batches of the 60-Question Bank.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleSolved = async (qId: string) => {
    const nextMap: SolvedProgressMap = {
      ...currentProgressMap,
      [qId]: !currentProgressMap[qId],
    };
    onUpdateSolvedProgress(currentBankKey, nextMap);
    await saveProgressForBank(currentBankKey, nextMap, solvedProgress);
  };

  const handleConfirmResetProgress = async () => {
    const emptyMap: SolvedProgressMap = {};
    onUpdateSolvedProgress(currentBankKey, emptyMap);
    await saveProgressForBank(currentBankKey, emptyMap, solvedProgress);
    setConfirmResetOpen(false);
  };

  const handleToggleAllSolutions = () => {
    if (!currentBank) return;
    const nextState = !showAllSolutions;
    setShowAllSolutions(nextState);
    const map: Record<string, boolean> = {};
    if (nextState) {
      for (const q of currentBank.questions) {
        map[q.id] = true;
      }
    }
    setExpandedSolutions(map);
  };

  const filteredQuestions = (currentBank?.questions || []).filter((q) => {
    if (q.difficulty !== activeTab) return false;
    if (hideSolved && currentProgressMap[q.id]) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 p-5 sm:p-6 text-white shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-0.5 text-xs font-semibold text-amber-200">
            <BookCheck className="h-3.5 w-3.5" />
            STEP 3 • 60-QUESTION FORMULA &amp; CHAPTER MASTERY BANK
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
            Formula-Wise &amp; Chapter-Wise 60-Question Bank
          </h1>
          <p className="mt-1 text-sm text-indigo-200 max-w-2xl">
            Master every formula or entire chapter with <strong>20 Easy + 20 Moderate + 20 Board Level</strong> questions. Saved permanently offline with live question-by-question progress tracking!
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToSamplePaper}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-md hover:bg-amber-300 transition-all cursor-pointer"
        >
          <span>Ready for Exam? Go to Sample Paper Generator →</span>
        </button>
      </div>

      {/* Chapter + Mode Selector Panel */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        {/* Active Chapter Selector */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-600" />
              Active Chapter for 60-Question Practice
            </h2>
            {selectedChapters.length > 1 && (
              <p className="text-xs text-slate-500 mt-0.5">
                Quick-switch between your {selectedChapters.length} selected Study Guide chapters or pick any of Chapters 1–14 below:
              </p>
            )}
          </div>

          <select
            value={activePracticeChapterId}
            onChange={(e) => onChangePracticeChapterId(Number(e.target.value))}
            className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-sm font-bold text-indigo-950 focus:border-indigo-500 focus:outline-none cursor-pointer"
          >
            {CHAPTERS.map((ch) => {
              const fullSaved = Boolean(
                practiceBanks[getPracticeBankKey(ch.id, 'chapter')]
              );
              return (
                <option key={ch.id} value={ch.id}>
                  Chapter {ch.id}: {ch.title} {fullSaved ? '✓ (Saved Offline)' : ''}
                </option>
              );
            })}
          </select>
        </div>

        {/* Active Study Guide Chapters Quick Pills */}
        {selectedChapters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">
              Your Study Guide Chapters:
            </span>
            {selectedChapters.map((id) => {
              const c = getChapterById(id);
              const isAct = id === activePracticeChapterId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangePracticeChapterId(id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    isAct
                      ? 'bg-indigo-700 text-white shadow-2xs'
                      : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                  }`}
                >
                  Ch {c.id}: {c.shortTitle}
                </button>
              );
            })}
          </div>
        )}

        {/* Two Clear Mode Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => setMode('formula')}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
              mode === 'formula'
                ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-500/20'
                : 'border-stone-200 bg-stone-50/60 hover:bg-white'
            }`}
          >
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                mode === 'formula'
                  ? 'bg-indigo-700 text-white'
                  : 'bg-white border border-stone-200 text-slate-600'
              }`}
            >
              <FunctionSquare className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">
                Specific Formula Practice (60 Questions for 1 Formula)
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                Pick one exact formula/theorem of Chapter {chapter.id} and drill 60 targeted questions (20 Easy + 20 Moderate + 20 Board Level).
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMode('chapter')}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
              mode === 'chapter'
                ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-500/20'
                : 'border-stone-200 bg-stone-50/60 hover:bg-white'
            }`}
          >
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                mode === 'chapter'
                  ? 'bg-indigo-700 text-white'
                  : 'bg-white border border-stone-200 text-slate-600'
              }`}
            >
              <BookCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">
                Entire Chapter Practice (60 Questions for Whole Chapter)
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                Generate all 60 questions covering every concept of Chapter {chapter.id}: {chapter.title}. Counts toward your 840-question Master Dashboard!
              </p>
            </div>
          </button>
        </div>

        {/* Mode A Formula Cards Picker */}
        {mode === 'formula' && (
          <div className="space-y-3 rounded-2xl border border-indigo-100 bg-stone-50/70 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-900">
              Select a Formula / Theorem from Chapter {chapter.id}: {chapter.title}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {chapter.formulas.map((f) => {
                const isSelected = activeFormula?.id === f.id;
                const fKey = getPracticeBankKey(chapter.id, 'formula', f.id);
                const fBank = practiceBanks[fKey];
                const fSolved = countSolvedBreakdown(solvedProgress[fKey] || {}).total;

                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFormulaId(f.id)}
                    className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-white ring-2 ring-indigo-500/20 shadow-xs'
                        : 'border-stone-200 bg-white/70 hover:border-indigo-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-indigo-950">
                        {f.name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {fSolved > 0 && (
                          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                            {fSolved}/60 Solved
                          </span>
                        )}
                        {fBank && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            Offline ✓
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 overflow-x-auto rounded-lg bg-stone-50 px-2.5 py-1.5 text-xs text-slate-800 border border-stone-100">
                      <InlineFormula tex={f.expression} />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500 leading-snug">
                      {f.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary Generate / Vault Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {currentBank ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
                <HardDriveDownload className="h-4 w-4" />
                Saved Offline Forever ✓
              </span>
            ) : (
              <span className="text-xs text-slate-500">
                Not yet in Offline Vault — click below to build &amp; lock all 60 questions forever.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {currentBank && (
              <button
                type="button"
                disabled={generating}
                onClick={() => void handleGenerate60(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-stone-50 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
                Generate New Set
              </button>
            )}

            {!currentBank && (
              <button
                type="button"
                disabled={generating}
                onClick={() => void handleGenerate60(false)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-800 disabled:opacity-50 transition-all cursor-pointer"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Building 60-Question Bank...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    {mode === 'formula'
                      ? 'Generate 60 Questions for This Formula'
                      : 'Generate 60 Questions for Full Chapter'}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Anti-Cutoff 3-Batch Live Progress Indicator */}
      {generating && (
        <section className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-700" />
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Building 60-Question Bank: 20 Easy → 20 Moderate → 20 Board Level...
              </h3>
              <p className="text-xs text-slate-500">
                Running 3 anti-cutoff batches of 20 questions each so all 60 questions and full step-by-step solutions generate completely without truncation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['Easy', 'Moderate', 'Board Level'] as DifficultyBand[]).map((band, idx) => {
              const st = batchStatuses[band];
              const range = idx === 0 ? 'Q1–Q20' : idx === 1 ? 'Q21–Q40' : 'Q41–Q60';
              return (
                <div
                  key={band}
                  className={`flex items-center justify-between rounded-xl border p-3.5 text-sm font-semibold ${
                    st === 'done'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : st === 'error'
                        ? 'border-red-300 bg-red-50 text-red-900'
                        : 'border-indigo-200 bg-indigo-50/70 text-indigo-900'
                  }`}
                >
                  <span>
                    Batch {idx + 1}: 20 {band} ({range})
                  </span>
                  {st === 'loading' && <Loader2 className="h-4 w-4 animate-spin" />}
                  {st === 'done' && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                  {st === 'error' && <AlertCircle className="h-4 w-4 text-red-600" />}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          <div>
            <p className="font-semibold">Error building 60-Question Bank</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loaded 60-Question Bank + Live Progress Tracker (EDIT 2) */}
      {!generating && currentBank && (
        <section className="space-y-5">
          {/* Live Progress Bar & Breakdown Header */}
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                    Saved Offline Forever ✓
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {currentBank.mode === 'formula'
                      ? `Formula Focus: ${currentBank.formulaName}`
                      : `Full Chapter ${chapter.id}: ${chapter.title}`}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                  Solved: {breakdown.total} / 60 Questions ({overallPct}%)
                </h3>
              </div>

              {/* Mastery Badge at 60/60 */}
              {breakdown.total === 60 && (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-100 to-emerald-100 px-4 py-2 text-sm font-bold text-slate-900 shadow-xs">
                  <Trophy className="h-5 w-5 text-amber-600" />
                  <span>Formula / Chapter Mastered! 60/60 Solved 🏆</span>
                </div>
              )}

              {/* Level-Wise Mini Counters */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-900">
                  Easy: {breakdown.easy} / 20
                </span>
                <span className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-900">
                  Moderate: {breakdown.moderate} / 20
                </span>
                <span className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-indigo-900">
                  Board Level: {breakdown.board} / 20
                </span>
              </div>
            </div>

            {/* Smooth Green Progress Bar */}
            <div className="h-3.5 w-full overflow-hidden rounded-full bg-stone-100 border border-stone-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>

            {/* Controls Bar: Filter Tabs + Hide Solved + Global Solutions + Reset Progress */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* 3 Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {(['Easy', 'Moderate', 'Board Level'] as DifficultyBand[]).map(
                  (band, idx) => {
                    const count =
                      idx === 0
                        ? breakdown.easy
                        : idx === 1
                          ? breakdown.moderate
                          : breakdown.board;
                    const range =
                      idx === 0 ? 'Q1–Q20' : idx === 1 ? 'Q21–Q40' : 'Q41–Q60';
                    const isAct = activeTab === band;
                    return (
                      <button
                        key={band}
                        type="button"
                        onClick={() => setActiveTab(band)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          isAct
                            ? 'bg-indigo-900 text-white shadow-xs'
                            : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                        }`}
                      >
                        <span>
                          {band} (20 Questions: {range})
                        </span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            isAct
                              ? 'bg-indigo-700 text-indigo-100'
                              : 'bg-white text-slate-700'
                          }`}
                        >
                          {count}/20
                        </span>
                      </button>
                    );
                  }
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHideSolved((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    hideSolved
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                      : 'border-stone-200 bg-white text-slate-700 hover:bg-stone-50'
                  }`}
                >
                  <Filter className="h-3.5 w-3.5" />
                  <span>{hideSolved ? 'Showing Unsolved Only' : 'Hide Solved Questions'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAllSolutions}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50 cursor-pointer"
                >
                  {showAllSolutions ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide All Solutions</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Show All Solutions</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Progress</span>
                </button>
              </div>
            </div>
          </div>

          {/* Reset Confirmation Modal */}
          {confirmResetOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4">
                <h4 className="font-display text-lg font-bold text-slate-900">
                  Reset Progress for This 60-Question Bank?
                </h4>
                <p className="text-sm text-slate-600">
                  This will clear your solved checkboxes ({breakdown.total}/60) for{' '}
                  <strong>
                    {mode === 'formula'
                      ? activeFormula?.name
                      : `Chapter ${chapter.id}: ${chapter.title}`}
                  </strong>{' '}
                  so you can re-attempt all 60 questions from scratch. Your offline questions stay saved.
                </p>
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(false)}
                    className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConfirmResetProgress()}
                    className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 cursor-pointer"
                  >
                    Yes, Reset Progress
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Question Cards List */}
          {filteredQuestions.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h4 className="mt-2 font-display text-lg font-bold text-emerald-950">
                All {activeTab} Questions Solved!
              </h4>
              <p className="mt-1 text-sm text-emerald-800">
                Turn off &ldquo;Hide Solved Questions&rdquo; above if you want to review them, or switch to the next difficulty tab!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q) => {
                const isSolved = Boolean(currentProgressMap[q.id]);
                const isExpanded = Boolean(expandedSolutions[q.id]);
                return (
                  <article
                    key={q.id}
                    className={`rounded-2xl border bg-white p-5 shadow-xs transition-all ${
                      isSolved
                        ? 'border-emerald-300 bg-emerald-50/20'
                        : 'border-stone-200'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-7 items-center rounded-lg bg-indigo-900 px-2.5 font-mono-tech text-xs font-bold text-white">
                          Q{q.number}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            q.difficulty === 'Easy'
                              ? 'bg-emerald-100 text-emerald-800'
                              : q.difficulty === 'Moderate'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-purple-100 text-purple-900'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {q.questionType}
                        </span>
                        <span className="rounded-full border border-indigo-100 bg-indigo-50/70 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                          {q.formulaTag}
                        </span>
                      </div>

                      {/* Mark as Solved Checkbox Button */}
                      <button
                        type="button"
                        onClick={() => void handleToggleSolved(q.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          isSolved
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                            : 'border-stone-300 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-700'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            isSolved
                              ? 'border-white bg-emerald-700 text-white'
                              : 'border-stone-400 bg-white text-transparent'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{isSolved ? 'Solved ✓' : 'Mark as Solved ✓'}</span>
                      </button>
                    </div>

                    {/* Question Text & Options */}
                    <div className="mt-3.5">
                      <MathText content={q.questionText} />

                      {q.options && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {(['A', 'B', 'C', 'D'] as const).map((optKey) => (
                            <div
                              key={optKey}
                              className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
                                isExpanded && q.correctOption === optKey
                                  ? 'border-emerald-400 bg-emerald-50'
                                  : 'border-stone-200 bg-stone-50/60'
                              }`}
                            >
                              <span className="font-bold text-indigo-900">
                                ({optKey})
                              </span>
                              <div className="flex-1">
                                <MathText content={q.options?.[optKey] || ''} compact />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Card Footer Buttons */}
                    <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSolutions((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 cursor-pointer"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="h-4 w-4" />
                            <span>Hide Step-by-Step Solution</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4" />
                            <span>Show / Hide Step-by-Step Solution</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenDoubt({
                            sourceLabel: `60-Q Bank • Q${q.number} (${q.difficulty})`,
                            chapterTitle: `Chapter ${chapter.id}: ${chapter.title}`,
                            questionText: q.questionText,
                            options: q.options,
                            questionType: q.questionType,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
                      >
                        <MessageCircleQuestion className="h-4 w-4 text-amber-600" />
                        <span>Ask AI Doubt Explainer</span>
                      </button>
                    </div>

                    {/* Expandable Solution */}
                    {isExpanded && (
                      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                            Step-by-Step Solution
                          </span>
                          {q.correctOption && (
                            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                              Correct Option: ({q.correctOption})
                            </span>
                          )}
                        </div>
                        <MathText content={q.solutionSteps} compact />
                        {q.finalAnswer && (
                          <div className="mt-2 rounded-lg bg-white border border-emerald-200 px-3 py-2 text-sm font-semibold text-emerald-950">
                            <span className="text-emerald-700 mr-1.5">Final Answer:</span>
                            <MathText content={q.finalAnswer} compact className="inline-block" />
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Bottom Transition Button */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onGoToSamplePaper}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-700 to-indigo-900 px-6 py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-indigo-900/20 hover:from-indigo-600 hover:to-indigo-800 transition-all cursor-pointer"
        >
          <span>Ready for Exam? Go to Sample Paper Generator →</span>
        </button>
      </div>
    </div>
  );
};

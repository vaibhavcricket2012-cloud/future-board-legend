import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  FunctionSquare,
  HardDriveDownload,
  Layers,
  Loader2,
  RefreshCw,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { CHAPTERS } from '../data/curriculum';
import { StudyGuideContent } from '../types';
import { fetchStudyGuide } from '../utils/api';
import { getStudyGuideKey, saveStudyGuideToVault } from '../utils/storage';
import { MathText } from './MathText';

interface StudyGuideHubProps {
  selectedChapters: number[];
  onChangeSelectedChapters: (ids: number[]) => void;
  studyGuides: Record<string, StudyGuideContent>;
  onSaveGuide: (guide: StudyGuideContent) => void;
  onGoToPractice: () => void;
  autoLoadTrigger: number;
}

type GuideTab = 'basics' | 'notes' | 'formulas';

export const StudyGuideHub: React.FC<StudyGuideHubProps> = ({
  selectedChapters,
  onChangeSelectedChapters,
  studyGuides,
  onSaveGuide,
  onGoToPractice,
  autoLoadTrigger,
}) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('basics');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedFromVault, setLoadedFromVault] = useState(false);
  const lastTriggerRef = useRef<number>(0);

  const activeKey =
    selectedChapters.length > 0 ? getStudyGuideKey(selectedChapters) : '';
  const currentGuide = activeKey ? studyGuides[activeKey] : undefined;

  const loadGuide = async (ids: number[], forceRegenerate = false) => {
    if (ids.length === 0) {
      setError('Please select at least 1 chapter first.');
      return;
    }
    const key = getStudyGuideKey(ids);
    if (!forceRegenerate && studyGuides[key]) {
      setLoadedFromVault(true);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setLoadedFromVault(false);
    try {
      const guide = await fetchStudyGuide(ids);
      await saveStudyGuideToVault(guide);
      onSaveGuide(guide);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to generate study guide.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Handle direct navigation triggers (e.g. from Master Dashboard "Open Study Guide")
  useEffect(() => {
    if (autoLoadTrigger !== lastTriggerRef.current) {
      lastTriggerRef.current = autoLoadTrigger;
      if (selectedChapters.length > 0) {
        void loadGuide(selectedChapters, false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLoadTrigger]);

  // Also check if current selection already exists in vault
  useEffect(() => {
    if (currentGuide) {
      setLoadedFromVault(true);
    }
  }, [activeKey, currentGuide]);

  const handleToggleCheckbox = (
    e: React.MouseEvent,
    chapterId: number
  ) => {
    e.stopPropagation();
    const exists = selectedChapters.includes(chapterId);
    const next = exists
      ? selectedChapters.filter((id) => id !== chapterId)
      : [...selectedChapters, chapterId].sort((a, b) => a - b);
    onChangeSelectedChapters(next);

    if (next.length === 1) {
      void loadGuide(next, false);
    }
  };

  const handleSingleChapterClick = (chapterId: number) => {
    const next = [chapterId];
    onChangeSelectedChapters(next);
    void loadGuide(next, false);
  };

  const handleSelectAll = () => {
    onChangeSelectedChapters(CHAPTERS.map((c) => c.id));
  };

  const handleClearAll = () => {
    onChangeSelectedChapters([]);
    setError(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Top Action & Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 p-5 sm:p-6 text-white shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-0.5 text-xs font-semibold text-amber-200">
            <BookOpen className="h-3.5 w-3.5" />
            STEP 2 • CHAPTER PREPARATION &amp; FOUNDATION HUB
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
            Class 3–10 Basics, Notes &amp; Formula Sheet
          </h1>
          <p className="mt-1 text-sm text-indigo-200 max-w-2xl">
            Click any single chapter to auto-load instantly, or tick multiple checkboxes to combine chapters. Everything you load locks permanently into your Lifetime Offline Vault.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToPractice}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-md hover:bg-amber-300 transition-all cursor-pointer"
        >
          <span>Next: Practice 60 Questions (Formula-Wise / Chapter-Wise) →</span>
        </button>
      </div>

      {/* Chapter Selection Panel */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-600" />
              Select Chapter(s) — NCERT Class 10 Mathematics Basic (Code 241)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click a chapter pill to auto-load it solo, or use checkboxes to combine multiple chapters.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAll}
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 cursor-pointer"
            >
              Select All (Chapters 1–14)
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* 14 Chapter Pills Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
          {CHAPTERS.map((ch) => {
            const isSelected = selectedChapters.includes(ch.id);
            const isSavedOffline = Boolean(studyGuides[getStudyGuideKey([ch.id])]);
            return (
              <div
                key={ch.id}
                onClick={() => handleSingleChapterClick(ch.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSingleChapterClick(ch.id);
                  }
                }}
                className={`group flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer select-none ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/90 ring-2 ring-indigo-500/20 shadow-xs'
                    : 'border-stone-200 bg-stone-50/50 hover:border-indigo-300 hover:bg-white'
                }`}
              >
                {/* Checkbox for combining multiple chapters */}
                <button
                  type="button"
                  aria-label={`Combine Chapter ${ch.id}: ${ch.title}`}
                  onClick={(e) => handleToggleCheckbox(e, ch.id)}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-indigo-700 bg-indigo-700 text-white'
                      : 'border-stone-300 bg-white text-transparent hover:border-indigo-400'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isSelected ? 'text-indigo-700' : 'text-slate-500'
                      }`}
                    >
                      Ch {ch.id}
                    </span>
                    {isSavedOffline && (
                      <span
                        title="Saved Offline Forever"
                        className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800"
                      >
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        Offline
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-sm font-semibold leading-snug ${
                      isSelected ? 'text-indigo-950' : 'text-slate-800'
                    }`}
                  >
                    {ch.title}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Selection Summary + Load CTA */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <div className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">Active Selection:</span>{' '}
            {selectedChapters.length === 0 ? (
              <span className="text-amber-700 font-medium">
                None selected — click any chapter above!
              </span>
            ) : selectedChapters.length === 14 ? (
              <span className="text-indigo-700 font-semibold">
                All 14 Chapters (Full Syllabus)
              </span>
            ) : (
              <span className="text-indigo-700 font-semibold">
                {selectedChapters
                  .map((id) => `Ch ${id}`)
                  .join(', ')}{' '}
                ({selectedChapters.length} chapter{selectedChapters.length > 1 ? 's' : ''})
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {currentGuide && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                <HardDriveDownload className="h-3.5 w-3.5" />
                Saved Offline Forever ✓
              </span>
            )}

            {currentGuide && (
              <button
                type="button"
                disabled={loading || selectedChapters.length === 0}
                onClick={() => void loadGuide(selectedChapters, true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Generate Fresh Set
              </button>
            )}

            <button
              type="button"
              disabled={loading || selectedChapters.length === 0}
              onClick={() => void loadGuide(selectedChapters, false)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building Foundation &amp; Notes...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  Load Chapter Foundation, Notes &amp; Formulas
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Error State */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          <div>
            <p className="font-semibold">Could not load the Study Guide</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
            Vaibhav&apos;s AI Mentor is building your Zero-to-Hero Study Guide...
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 max-w-lg mx-auto">
            Preparing Class 3–10 basics clearance, ultra-detailed NCERT notes, Board Exam Trap Alerts, and your KaTeX Master Formula Sheet. Once built, it locks permanently in your Offline Vault!
          </p>
        </div>
      )}

      {/* Study Guide Content Tabs */}
      {!loading && currentGuide && (
        <section className="rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-stone-200 bg-stone-50/80 px-4 sm:px-6 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-indigo-950">
                  {currentGuide.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {loadedFromVault
                    ? 'Loaded instantaneously (0s) from Lifetime Offline Vault'
                    : 'Freshly built and locked into your Lifetime Offline Vault'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saved Offline Forever ✓
              </span>
            </div>

            {/* 3 Comprehensive Tabs */}
            <div className="flex flex-wrap gap-2 -mb-px">
              <button
                type="button"
                onClick={() => setActiveTab('basics')}
                className={`inline-flex items-center gap-2 rounded-t-xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'basics'
                    ? 'border-stone-200 border-b-white bg-white text-indigo-900 shadow-2xs'
                    : 'border-transparent text-slate-600 hover:text-indigo-800 hover:bg-white/60'
                }`}
              >
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>Class 3 to Class 10 Basics Clearance (Zero-to-Hero Foundation)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('notes')}
                className={`inline-flex items-center gap-2 rounded-t-xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'notes'
                    ? 'border-stone-200 border-b-white bg-white text-indigo-900 shadow-2xs'
                    : 'border-transparent text-slate-600 hover:text-indigo-800 hover:bg-white/60'
                }`}
              >
                <FileText className="h-4 w-4 text-indigo-600" />
                <span>Ultra-Detailed Chapter Notes</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('formulas')}
                className={`inline-flex items-center gap-2 rounded-t-xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'formulas'
                    ? 'border-stone-200 border-b-white bg-white text-indigo-900 shadow-2xs'
                    : 'border-transparent text-slate-600 hover:text-indigo-800 hover:bg-white/60'
                }`}
              >
                <FunctionSquare className="h-4 w-4 text-emerald-600" />
                <span>Complete Master Formula Sheet</span>
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            {activeTab === 'basics' && (
              <MathText content={currentGuide.tab1Basics} />
            )}
            {activeTab === 'notes' && (
              <MathText content={currentGuide.tab2Notes} />
            )}
            {activeTab === 'formulas' && (
              <MathText content={currentGuide.tab3Formulas} />
            )}
          </div>
        </section>
      )}

      {/* Prompt if no guide loaded yet */}
      {!loading && !currentGuide && selectedChapters.length > 0 && (
        <div className="rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/40 p-8 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-indigo-600" />
          <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
            Ready to build your Combined Study Guide!
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            You&apos;ve selected {selectedChapters.length} chapter{selectedChapters.length > 1 ? 's' : ''}. Click{' '}
            <strong className="text-indigo-900">&ldquo;Load Chapter Foundation, Notes &amp; Formulas&rdquo;</strong>{' '}
            above to generate your 3-tab study hub and save it offline forever.
          </p>
        </div>
      )}

      {/* Bottom Primary Transition Button */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onGoToPractice}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-700 to-indigo-900 px-6 py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-indigo-900/20 hover:from-indigo-600 hover:to-indigo-800 transition-all cursor-pointer"
        >
          <span>Next: Practice 60 Questions (Formula-Wise / Chapter-Wise) →</span>
        </button>
      </div>
    </div>
  );
};

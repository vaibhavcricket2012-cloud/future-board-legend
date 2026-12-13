import React, { useEffect, useState } from 'react';
import {
  X,
  Sparkles,
  Loader2,
  BookOpen,
  Compass,
  ListOrdered,
  CheckSquare,
  Lightbulb,
  Send,
  AlertCircle,
} from 'lucide-react';
import { CHAPTERS } from '../data/curriculum';
import { DoubtContext, DoubtExplanation } from '../types';
import { fetchDoubtExplanation } from '../utils/api';
import { MathText } from './MathText';

interface DoubtDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialContext: DoubtContext | null;
}

export const DoubtDrawer: React.FC<DoubtDrawerProps> = ({
  isOpen,
  onClose,
  initialContext,
}) => {
  const [context, setContext] = useState<DoubtContext | null>(initialContext);
  const [explanation, setExplanation] = useState<DoubtExplanation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Custom question composer state
  const [customText, setCustomText] = useState('');
  const [customChapter, setCustomChapter] = useState('');
  const [includeMcqOptions, setIncludeMcqOptions] = useState(false);
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');

  const runExplain = async (ctx: DoubtContext) => {
    setContext(ctx);
    setExplanation(null);
    setError(null);
    setLoading(true);
    try {
      const res = await fetchDoubtExplanation(ctx);
      setExplanation(res);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate explanation.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    if (initialContext) {
      void runExplain(initialContext);
    } else {
      setContext(null);
      setExplanation(null);
      setError(null);
    }
  }, [isOpen, initialContext]);

  if (!isOpen) return null;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;
    const ctx: DoubtContext = {
      sourceLabel: 'Custom Question',
      chapterTitle: customChapter || 'CBSE Class 10 Mathematics Basic (Code 241)',
      questionText: customText.trim(),
      questionType: includeMcqOptions ? 'MCQ' : 'Custom Problem',
      ...(includeMcqOptions && (optA || optB || optC || optD)
        ? {
            options: {
              A: optA.trim() || 'Option A',
              B: optB.trim() || 'Option B',
              C: optC.trim() || 'Option C',
              D: optD.trim() || 'Option D',
            },
          }
        : {}),
    };
    void runExplain(ctx);
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div
        className="flex h-full w-full max-w-2xl flex-col bg-stone-50 shadow-2xl border-l border-stone-200 animate-in slide-in-from-right duration-200"
        role="dialog"
        aria-modal="true"
        aria-label="Ultra-Detailed AI Doubt Explainer"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-indigo-900/20 bg-gradient-to-r from-indigo-950 to-indigo-900 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">
                Ultra-Detailed AI Doubt Explainer
              </h2>
              <p className="text-xs text-indigo-200">
                Zero skipped steps • Plain English • Deep MCQ Option Audit
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {context && (
              <button
                type="button"
                onClick={() => {
                  setContext(null);
                  setExplanation(null);
                  setError(null);
                }}
                className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                Ask Custom Q
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-indigo-200 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close Doubt Drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Custom Question Composer when no question attached */}
          {!context && (
            <form
              onSubmit={handleCustomSubmit}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Ask Vaibhav&apos;s AI Doubt Solver Anything!
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paste or type any Class 10 Maths question (from NCERT, Exemplar, textbook, or sample paper) and get a 5-section ultra-detailed breakdown.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Chapter (Optional)
                </label>
                <select
                  value={customChapter}
                  onChange={(e) => setCustomChapter(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">Auto-detect Chapter (CBSE Code 241)</option>
                  {CHAPTERS.map((ch) => (
                    <option key={ch.id} value={`Chapter ${ch.id}: ${ch.title}`}>
                      Ch {ch.id}: {ch.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Question
                </label>
                <textarea
                  rows={4}
                  required
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Example: Find the value of k for which the quadratic equation 2x^2 + kx + 3 = 0 has two equal real roots."
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeMcqOptions}
                    onChange={(e) => setIncludeMcqOptions(e.target.checked)}
                    className="rounded border-stone-300 text-indigo-600"
                  />
                  <span>Include MCQ Options (A, B, C, D) for Deep Option Audit</span>
                </label>

                {includeMcqOptions && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Option (A)"
                      value={optA}
                      onChange={(e) => setOptA(e.target.value)}
                      className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Option (B)"
                      value={optB}
                      onChange={(e) => setOptB(e.target.value)}
                      className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Option (C)"
                      value={optC}
                      onChange={(e) => setOptC(e.target.value)}
                      className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Option (D)"
                      value={optD}
                      onChange={(e) => setOptD(e.target.value)}
                      className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-800 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Explain This Doubt in Ultra-Detail
              </button>
            </form>
          )}

          {/* Selected Question Preview */}
          {context && (
            <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-900">
                  {context.sourceLabel}
                </span>
                {context.chapterTitle && (
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {context.chapterTitle}
                  </span>
                )}
              </div>
              <MathText content={context.questionText} compact />
              {context.options && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                  {(['A', 'B', 'C', 'D'] as const).map((k) => (
                    <div key={k} className="flex items-start gap-1.5">
                      <span className="font-bold text-indigo-800">({k})</span>
                      <MathText content={context.options?.[k] || ''} compact />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="rounded-2xl border border-indigo-200 bg-white p-8 text-center shadow-xs">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                Breaking down every single step for you...
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Building Plain-English Translation, Foundation Recall, Zero-Skipped-Steps Solution, MCQ Audit &amp; Vaibhav&apos;s Pro-Tip.
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold">Error explaining doubt</p>
                <p className="text-xs mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* Mandatory 5 Structured Sections */}
          {!loading && explanation && (
            <div className="space-y-4 pb-6">
              {/* Section 1 */}
              <div className="rounded-2xl border border-sky-200 bg-white p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 text-sky-900 font-display font-bold text-base mb-2">
                  <Compass className="h-5 w-5 text-sky-600" />
                  <span>1. Plain-English Translation</span>
                </div>
                <MathText content={explanation.plainEnglishTranslation} />
              </div>

              {/* Section 2 */}
              <div className="rounded-2xl border border-indigo-200 bg-white p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 text-indigo-950 font-display font-bold text-base mb-2">
                  <BookOpen className="h-5 w-5 text-indigo-600" />
                  <span>2. Foundation &amp; Formula Recall</span>
                </div>
                <MathText content={explanation.foundationAndFormulaRecall} />
              </div>

              {/* Section 3 */}
              <div className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 text-emerald-950 font-display font-bold text-base mb-2">
                  <ListOrdered className="h-5 w-5 text-emerald-600" />
                  <span>3. Ultra-Detailed Step-by-Step Solution</span>
                </div>
                <MathText content={explanation.ultraDetailedStepByStep} />
              </div>

              {/* Section 4 */}
              {explanation.deepMcqOptionAudit && (
                <div className="rounded-2xl border border-purple-200 bg-white p-4 sm:p-5 shadow-xs">
                  <div className="flex items-center gap-2 text-purple-950 font-display font-bold text-base mb-2">
                    <CheckSquare className="h-5 w-5 text-purple-600" />
                    <span>4. Deep MCQ Option Audit</span>
                  </div>
                  <MathText content={explanation.deepMcqOptionAudit} />
                </div>
              )}

              {/* Section 5 */}
              <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 text-amber-950 font-display font-bold text-base mb-2">
                  <Lightbulb className="h-5 w-5 text-amber-600" />
                  <span>5. Vaibhav&apos;s Board Exam Pro-Tip</span>
                </div>
                <MathText content={explanation.vaibhavProTip} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

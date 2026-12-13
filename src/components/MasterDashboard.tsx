import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  HardDrive,
  ListChecks,
  Trophy,
  Upload,
  AlertCircle,
} from 'lucide-react';
import {
  PracticeBank,
  SolvedProgressMap,
  StudyGuideContent,
} from '../types';
import {
  computeMasteryDashboardStats,
  importVaultIntoStorage,
  VaultSnapshot,
} from '../utils/storage';

interface MasterDashboardProps {
  studyGuides: Record<string, StudyGuideContent>;
  practiceBanks: Record<string, PracticeBank>;
  solvedProgress: Record<string, SolvedProgressMap>;
  onVaultRestored: (data: {
    studyGuides: Record<string, StudyGuideContent>;
    practiceBanks: Record<string, PracticeBank>;
    solvedProgress: Record<string, SolvedProgressMap>;
  }) => void;
  onBackToStudyHub: () => void;
  onOpenChapterStudyGuide: (chapterId: number) => void;
  onOpenChapterPracticeBank: (chapterId: number) => void;
}

export const MasterDashboard: React.FC<MasterDashboardProps> = ({
  studyGuides,
  practiceBanks,
  solvedProgress,
  onVaultRestored,
  onBackToStudyHub,
  onOpenChapterStudyGuide,
  onOpenChapterPracticeBank,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importBanner, setImportBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const stats = computeMasteryDashboardStats(
    studyGuides,
    practiceBanks,
    solvedProgress
  );

  const handleExport = () => {
    const snapshot: VaultSnapshot = {
      version: 1,
      exportedAt: new Date().toISOString(),
      studyGuides,
      practiceBanks,
      solvedProgress,
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const datePart = new Date().toISOString().slice(0, 10);
    a.download = `cbse-241-offline-vault-backup-${datePart}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as VaultSnapshot;
      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        (!parsed.studyGuides && !parsed.practiceBanks && !parsed.solvedProgress)
      ) {
        throw new Error('Invalid backup JSON format.');
      }
      const restored = await importVaultIntoStorage(parsed);
      onVaultRestored(restored);
      setImportBanner({
        type: 'success',
        text: 'Backup restored successfully! All offline guides, 60-Q banks, and solved progress are synced.',
      });
    } catch (err: unknown) {
      setImportBanner({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Failed to import backup JSON.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Top Bar: Back + Export/Import */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToStudyHub}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-2xs hover:bg-stone-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Study Hub</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export Progress &amp; Offline Vault (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-indigo-900 hover:bg-indigo-100 cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            <span>Import Backup (.json)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />
        </div>
      </div>

      {/* Import Feedback Banner */}
      {importBanner && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-medium ${
            importBanner.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-red-300 bg-red-50 text-red-900'
          }`}
        >
          {importBanner.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-600" />
          )}
          <span>{importBanner.text}</span>
        </div>
      )}

      {/* TOP HERO MASTERY SUMMARY BANNER */}
      <section className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 p-6 sm:p-8 text-white shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-1 text-xs font-bold text-amber-200">
              <Trophy className="h-4 w-4" />
              14-CHAPTER MASTER PROGRESS DASHBOARD • CODE 241
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
              All 14 Chapters at a Glance
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-300/40 bg-amber-400/15 px-4 py-2 text-sm font-bold text-amber-200">
            <Award className="h-5 w-5 text-amber-300" />
            <span>Rank: {stats.rankLabel}</span>
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Card 1: Overall Syllabus Mastery */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-200">
              Overall Syllabus Mastery
            </div>
            <div className="font-display text-xl font-bold text-white">
              Total Mastery: {stats.totalCoreSolved} / {stats.totalCoreQuestions}{' '}
              Questions Solved ({stats.overallPercent}%)
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950/50">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all duration-500"
                style={{ width: `${stats.overallPercent}%` }}
              />
            </div>
            {stats.formulaSpecificSolved > 0 ? (
              <div className="inline-block rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                + {stats.formulaSpecificSolved} Formula-Specific Questions Solved
              </div>
            ) : (
              <div className="text-[11px] text-indigo-200">
                14 chapters × 60 core questions = 840 total
              </div>
            )}
          </div>

          {/* Card 2: Difficulty Breakdown Across All Chapters */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-200">
              Difficulty Breakdown (All Chapters)
            </div>
            <div className="space-y-2 text-sm font-semibold">
              <div className="flex items-center justify-between rounded-lg bg-emerald-500/20 px-3 py-1.5 text-emerald-100">
                <span>Easy Solved:</span>
                <span className="font-mono-tech font-bold">
                  {stats.totalEasySolved} / 280
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-amber-500/20 px-3 py-1.5 text-amber-100">
                <span>Moderate Solved:</span>
                <span className="font-mono-tech font-bold">
                  {stats.totalModerateSolved} / 280
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-purple-500/20 px-3 py-1.5 text-purple-100">
                <span>Board Level Solved:</span>
                <span className="font-mono-tech font-bold">
                  {stats.totalBoardSolved} / 280
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Offline Vault Readiness */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-200 flex items-center gap-1.5">
              <HardDrive className="h-4 w-4 text-emerald-300" />
              <span>Offline Vault Readiness</span>
            </div>
            <div className="font-display text-2xl font-bold text-emerald-300">
              {stats.offlineReadyChapters} / 14 Chapters Saved Offline ✓
            </div>
            <div className="text-xs text-indigo-100 space-y-1">
              <div>• Study Guides Saved: {stats.studyGuidesSavedCount} / 14</div>
              <div>• 60-Q Chapter Banks Saved: {stats.practiceBanksSavedCount} / 14</div>
            </div>
          </div>

          {/* Card 4: Mastered Chapters */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-200 flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-amber-300" />
              <span>Mastered Chapters</span>
            </div>
            <div className="font-display text-2xl font-bold text-amber-300">
              {stats.masteredChaptersCount} / 14 Chapters at 60/60 🏆
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
              {[
                'Board Rookie',
                'Concept Builder',
                'Code 241 Warrior',
                'Board Legend',
              ].map((badge) => (
                <span
                  key={badge}
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    stats.rankLabel === badge
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/10 text-indigo-200'
                  }`}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 14-CHAPTER GRID */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {stats.chapters.map((ch) => {
          const pct = Math.round((ch.coreSolvedTotal / 60) * 100);
          const anyOffline = ch.hasStudyGuide || ch.hasFullBank;

          return (
            <article
              key={ch.chapterId}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all hover:shadow-md ${
                ch.isMastered
                  ? 'border-amber-400 ring-1 ring-amber-300/60'
                  : 'border-stone-200'
              }`}
            >
              <div className="space-y-3">
                {/* Chapter Header + Offline Pill */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                      Chapter {ch.chapterId}
                    </span>
                    <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                      {ch.title}
                    </h3>
                  </div>

                  {ch.isSavedOffline ? (
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                      Saved Offline ✓
                    </span>
                  ) : anyOffline ? (
                    <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      {ch.hasStudyGuide ? 'Guide Offline ✓' : '60-Q Offline ✓'}
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                      Not Generated Yet
                    </span>
                  )}
                </div>

                {/* Progress Bar & Exact Count */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-800">
                    <span>
                      Solved: {ch.coreSolvedTotal} / 60
                      {ch.isMastered && ' 🏆'}
                    </span>
                    <span className="font-mono-tech text-xs text-emerald-700">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-xs font-medium text-slate-600">
                    Easy: {ch.easySolved}/20 | Mod: {ch.moderateSolved}/20 | Board:{' '}
                    {ch.boardSolved}/20
                  </div>
                </div>

                {/* Formula Banks Badge */}
                {ch.formulaBanksActiveCount > 0 && (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-[11px] font-bold text-indigo-800">
                    <span>
                      {ch.formulaBanksActiveCount} Formula Bank
                      {ch.formulaBanksActiveCount > 1 ? 's' : ''} Active
                      {ch.formulaSolvedTotal > 0
                        ? ` (${ch.formulaSolvedTotal} Solved)`
                        : ''}
                    </span>
                  </div>
                )}
              </div>

              {/* Quick-Action Buttons */}
              <div className="mt-5 grid grid-cols-2 gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => onOpenChapterStudyGuide(ch.chapterId)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-stone-100 cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Open Study Guide</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenChapterPracticeBank(ch.chapterId)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-800 cursor-pointer"
                >
                  <ListChecks className="h-3.5 w-3.5 text-amber-300" />
                  <span>Practice 60-Q Bank →</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};

import {
  CHAPTERS,
} from '../data/curriculum';
import {
  PracticeBank,
  SolvedProgressMap,
  StudyGuideContent,
} from '../types';

const DB_NAME = 'cbse_class10_maths_241_vault';
const DB_VERSION = 1;
const STORE_GUIDES = 'study_guides';
const STORE_BANKS = 'practice_banks';
const STORE_PROGRESS = 'solved_progress';
const LS_PROGRESS_MIRROR = 'cbse241_progress_mirror_v1';

export interface VaultSnapshot {
  version: number;
  exportedAt: string;
  studyGuides: Record<string, StudyGuideContent>;
  practiceBanks: Record<string, PracticeBank>;
  solvedProgress: Record<string, SolvedProgressMap>;
}

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_GUIDES)) {
        db.createObjectStore(STORE_GUIDES, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_BANKS)) {
        db.createObjectStore(STORE_BANKS, { keyPath: 'bankKey' });
      }
      if (!db.objectStoreNames.contains(STORE_PROGRESS)) {
        db.createObjectStore(STORE_PROGRESS, { keyPath: 'bankKey' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readAllStore<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openVaultDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function putStoreItem<T>(storeName: string, item: T): Promise<void> {
  try {
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback handled gracefully via localStorage mirror for progress
  }
}

function readProgressMirror(): Record<string, SolvedProgressMap> {
  try {
    const raw = localStorage.getItem(LS_PROGRESS_MIRROR);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function writeProgressMirror(progress: Record<string, SolvedProgressMap>): void {
  try {
    localStorage.setItem(LS_PROGRESS_MIRROR, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadFullVault(): Promise<{
  studyGuides: Record<string, StudyGuideContent>;
  practiceBanks: Record<string, PracticeBank>;
  solvedProgress: Record<string, SolvedProgressMap>;
}> {
  const [guidesList, banksList, progressList] = await Promise.all([
    readAllStore<StudyGuideContent>(STORE_GUIDES),
    readAllStore<PracticeBank>(STORE_BANKS),
    readAllStore<{ bankKey: string; map: SolvedProgressMap }>(STORE_PROGRESS),
  ]);

  const studyGuides: Record<string, StudyGuideContent> = {};
  for (const g of guidesList) {
    if (g && g.key) studyGuides[g.key] = g;
  }

  const practiceBanks: Record<string, PracticeBank> = {};
  for (const b of banksList) {
    if (b && b.bankKey) practiceBanks[b.bankKey] = b;
  }

  const solvedProgress: Record<string, SolvedProgressMap> = readProgressMirror();
  for (const p of progressList) {
    if (p && p.bankKey && p.map) {
      solvedProgress[p.bankKey] = {
        ...(solvedProgress[p.bankKey] || {}),
        ...p.map,
      };
    }
  }
  writeProgressMirror(solvedProgress);

  return { studyGuides, practiceBanks, solvedProgress };
}

export async function saveStudyGuideToVault(guide: StudyGuideContent): Promise<void> {
  await putStoreItem(STORE_GUIDES, guide);
}

export async function savePracticeBankToVault(bank: PracticeBank): Promise<void> {
  await putStoreItem(STORE_BANKS, bank);
}

export async function saveProgressForBank(
  bankKey: string,
  map: SolvedProgressMap,
  allProgress: Record<string, SolvedProgressMap>
): Promise<void> {
  writeProgressMirror({ ...allProgress, [bankKey]: map });
  await putStoreItem(STORE_PROGRESS, { bankKey, map });
}

export async function importVaultIntoStorage(
  snapshot: VaultSnapshot
): Promise<{
  studyGuides: Record<string, StudyGuideContent>;
  practiceBanks: Record<string, PracticeBank>;
  solvedProgress: Record<string, SolvedProgressMap>;
}> {
  const studyGuides = snapshot.studyGuides || {};
  const practiceBanks = snapshot.practiceBanks || {};
  const solvedProgress = snapshot.solvedProgress || {};

  await Promise.all([
    ...Object.values(studyGuides).map((g) => putStoreItem(STORE_GUIDES, g)),
    ...Object.values(practiceBanks).map((b) => putStoreItem(STORE_BANKS, b)),
    ...Object.entries(solvedProgress).map(([bankKey, map]) =>
      putStoreItem(STORE_PROGRESS, { bankKey, map })
    ),
  ]);

  const currentMirror = readProgressMirror();
  writeProgressMirror({ ...currentMirror, ...solvedProgress });
  return loadFullVault();
}

export function getStudyGuideKey(chapterIds: number[]): string {
  const sorted = [...new Set(chapterIds)].sort((a, b) => a - b);
  return `ch-${sorted.join(',')}`;
}

export function getPracticeBankKey(
  chapterId: number,
  mode: 'chapter' | 'formula',
  formulaId?: string
): string {
  if (mode === 'formula' && formulaId) {
    return `ch-${chapterId}:formula:${formulaId}`;
  }
  return `ch-${chapterId}:full`;
}

export interface ChapterMasterySummary {
  chapterId: number;
  title: string;
  hasStudyGuide: boolean;
  hasFullBank: boolean;
  isSavedOffline: boolean;
  coreSolvedTotal: number;
  easySolved: number;
  moderateSolved: number;
  boardSolved: number;
  formulaBanksActiveCount: number;
  formulaSolvedTotal: number;
  isMastered: boolean;
}

export interface OverallMasteryStats {
  totalCoreSolved: number; // out of 840
  totalCoreQuestions: number; // 840
  overallPercent: number;
  formulaSpecificSolved: number;
  totalEasySolved: number; // out of 280
  totalModerateSolved: number; // out of 280
  totalBoardSolved: number; // out of 280
  offlineReadyChapters: number; // Study Guide + 60-Q Bank saved
  studyGuidesSavedCount: number;
  practiceBanksSavedCount: number;
  masteredChaptersCount: number;
  rankLabel: string;
  chapters: ChapterMasterySummary[];
}

export function countSolvedBreakdown(map: SolvedProgressMap = {}) {
  let easy = 0;
  let moderate = 0;
  let board = 0;
  for (let i = 1; i <= 60; i++) {
    if (map[`q-${i}`]) {
      if (i <= 20) easy++;
      else if (i <= 40) moderate++;
      else board++;
    }
  }
  return {
    easy,
    moderate,
    board,
    total: easy + moderate + board,
  };
}

export function computeMasteryDashboardStats(
  studyGuides: Record<string, StudyGuideContent>,
  practiceBanks: Record<string, PracticeBank>,
  solvedProgress: Record<string, SolvedProgressMap>
): OverallMasteryStats {
  let totalCoreSolved = 0;
  let formulaSpecificSolved = 0;
  let totalEasySolved = 0;
  let totalModerateSolved = 0;
  let totalBoardSolved = 0;
  let offlineReadyChapters = 0;
  let studyGuidesSavedCount = 0;
  let practiceBanksSavedCount = 0;
  let masteredChaptersCount = 0;

  const chapters: ChapterMasterySummary[] = CHAPTERS.map((ch) => {
    const guideKey = getStudyGuideKey([ch.id]);
    const fullBankKey = getPracticeBankKey(ch.id, 'chapter');

    const hasStudyGuide = Boolean(studyGuides[guideKey]);
    const hasFullBank = Boolean(practiceBanks[fullBankKey]);
    const isSavedOffline = hasStudyGuide && hasFullBank;

    if (hasStudyGuide) studyGuidesSavedCount++;
    if (hasFullBank) practiceBanksSavedCount++;
    if (isSavedOffline) offlineReadyChapters++;

    const coreMap = solvedProgress[fullBankKey] || {};
    const breakdown = countSolvedBreakdown(coreMap);

    totalCoreSolved += breakdown.total;
    totalEasySolved += breakdown.easy;
    totalModerateSolved += breakdown.moderate;
    totalBoardSolved += breakdown.board;

    const isMastered = breakdown.total === 60;
    if (isMastered) masteredChaptersCount++;

    // Count formula-specific banks & solved counts for this chapter
    const formulaPrefix = `ch-${ch.id}:formula:`;
    const activeFormulaKeys = new Set<string>();
    for (const k of Object.keys(practiceBanks)) {
      if (k.startsWith(formulaPrefix)) activeFormulaKeys.add(k);
    }
    let chFormulaSolved = 0;
    for (const [k, map] of Object.entries(solvedProgress)) {
      if (k.startsWith(formulaPrefix)) {
        const c = countSolvedBreakdown(map).total;
        if (c > 0) activeFormulaKeys.add(k);
        chFormulaSolved += c;
      }
    }
    formulaSpecificSolved += chFormulaSolved;

    return {
      chapterId: ch.id,
      title: ch.title,
      hasStudyGuide,
      hasFullBank,
      isSavedOffline,
      coreSolvedTotal: breakdown.total,
      easySolved: breakdown.easy,
      moderateSolved: breakdown.moderate,
      boardSolved: breakdown.board,
      formulaBanksActiveCount: activeFormulaKeys.size,
      formulaSolvedTotal: chFormulaSolved,
      isMastered,
    };
  });

  const totalCoreQuestions = 840;
  const overallPercent = Math.round((totalCoreSolved / totalCoreQuestions) * 100);

  let rankLabel = 'Board Rookie';
  if (masteredChaptersCount >= 10 || totalCoreSolved >= 600) {
    rankLabel = 'Board Legend';
  } else if (masteredChaptersCount >= 4 || totalCoreSolved >= 250) {
    rankLabel = 'Code 241 Warrior';
  } else if (totalCoreSolved >= 40 || offlineReadyChapters >= 2) {
    rankLabel = 'Concept Builder';
  }

  return {
    totalCoreSolved,
    totalCoreQuestions,
    overallPercent,
    formulaSpecificSolved,
    totalEasySolved,
    totalModerateSolved,
    totalBoardSolved,
    offlineReadyChapters,
    studyGuidesSavedCount,
    practiceBanksSavedCount,
    masteredChaptersCount,
    rankLabel,
    chapters,
  };
}

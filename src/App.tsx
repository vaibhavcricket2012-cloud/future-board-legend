import { useEffect, useState } from 'react';
import { MARKS_TO_MINUTES } from './data/curriculum';
import {
  ActiveView,
  AppStep,
  DoubtContext,
  PaperMarks,
  PracticeBank,
  SamplePaper,
  SolvedProgressMap,
  StudyGuideContent,
} from './types';
import { computeMasteryDashboardStats, loadFullVault } from './utils/storage';
import { Navbar, TimerControlsProps } from './components/Navbar';
import { WelcomeModal } from './components/WelcomeModal';
import { StudyGuideHub } from './components/StudyGuideHub';
import { PracticeBank60 } from './components/PracticeBank60';
import { SamplePaperGen } from './components/SamplePaperGen';
import { DoubtDrawer } from './components/DoubtDrawer';
import { MasterDashboard } from './components/MasterDashboard';

export function App() {
  // Always open Step 1 (Vaibhav's Welcome Letter) first on landing
  const [activeView, setActiveView] = useState<ActiveView>('steps');
  const [currentStep, setCurrentStep] = useState<AppStep>(1);

  // Selected chapters carried across Step 2, Step 3, and Step 4
  const [selectedChapters, setSelectedChapters] = useState<number[]>([]);
  const [activePracticeChapterId, setActivePracticeChapterId] =
    useState<number>(1);
  const [studyGuideAutoLoadTrigger, setStudyGuideAutoLoadTrigger] =
    useState<number>(0);

  // Offline Vault state (Study Guides, 60-Q Practice Banks, Solved Progress)
  const [studyGuides, setStudyGuides] = useState<
    Record<string, StudyGuideContent>
  >({});
  const [practiceBanks, setPracticeBanks] = useState<
    Record<string, PracticeBank>
  >({});
  const [solvedProgress, setSolvedProgress] = useState<
    Record<string, SolvedProgressMap>
  >({});

  // Sample paper marks, generated paper & smart timer state
  const [paperMarks, setPaperMarks] = useState<PaperMarks>(80);
  const [generatedPaper, setGeneratedPaper] = useState<SamplePaper | null>(null);
  const [previousSignatures, setPreviousSignatures] = useState<string[]>([]);
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [baseMinutes, setBaseMinutes] = useState<number>(MARKS_TO_MINUTES[80]);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    MARKS_TO_MINUTES[80] * 60
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Slide-over Doubt Explainer Drawer state
  const [doubtOpen, setDoubtOpen] = useState<boolean>(false);
  const [doubtContext, setDoubtContext] = useState<DoubtContext | null>(null);

  // Hydrate Lifetime Offline Vault on initial mount
  useEffect(() => {
    void loadFullVault().then((vault) => {
      setStudyGuides(vault.studyGuides);
      setPracticeBanks(vault.practiceBanks);
      setSolvedProgress(vault.solvedProgress);
    });
  }, []);

  // Countdown tick
  useEffect(() => {
    if (!timerEnabled || !isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerEnabled, isRunning]);

  const handleChangePaperMarks = (marks: PaperMarks) => {
    setPaperMarks(marks);
    const mins = MARKS_TO_MINUTES[marks];
    setBaseMinutes(mins);
    setSecondsLeft(mins * 60);
    setIsRunning(false);
  };

  const timerControls: TimerControlsProps = {
    timerEnabled,
    onToggleEnabled: () => {
      setTimerEnabled((prev) => {
        const next = !prev;
        if (!next) setIsRunning(false);
        return next;
      });
    },
    secondsLeft,
    isRunning,
    onStart: () => {
      if (secondsLeft === 0) {
        setSecondsLeft(baseMinutes * 60);
      }
      setIsRunning(true);
    },
    onPause: () => setIsRunning(false),
    onReset: () => {
      setIsRunning(false);
      setSecondsLeft(baseMinutes * 60);
    },
    onAdjustMinutes: (delta: number) => {
      setSecondsLeft((prev) => Math.max(60, prev + delta * 60));
    },
    onSetCustomMinutes: (minutes: number) => {
      setBaseMinutes(minutes);
      setSecondsLeft(minutes * 60);
      setIsRunning(false);
    },
  };

  const handleSelectStep = (step: AppStep) => {
    setActiveView('steps');
    setCurrentStep(step);
    if (step === 3 && selectedChapters.length > 0) {
      setActivePracticeChapterId(selectedChapters[0]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToPracticeFromGuide = () => {
    if (selectedChapters.length > 0) {
      setActivePracticeChapterId(selectedChapters[0]);
    }
    setActiveView('steps');
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToSamplePaperFromPractice = () => {
    if (selectedChapters.length === 0) {
      setSelectedChapters([activePracticeChapterId]);
    }
    setActiveView('steps');
    setCurrentStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDoubtForQuestion = (ctx: DoubtContext) => {
    setDoubtContext(ctx);
    setDoubtOpen(true);
  };

  const handleOpenCustomDoubt = () => {
    setDoubtContext(null);
    setDoubtOpen(true);
  };

  const masteryStats = computeMasteryDashboardStats(
    studyGuides,
    practiceBanks,
    solvedProgress
  );

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-slate-900">
      <Navbar
        activeView={activeView}
        currentStep={currentStep}
        onSelectStep={handleSelectStep}
        onOpenLetter={() => handleSelectStep(1)}
        onOpenDashboard={() => {
          setActiveView('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenCustomDoubt={handleOpenCustomDoubt}
        totalMasteredText={`${masteryStats.totalCoreSolved}/840`}
        timer={timerControls}
      />

      <main className="flex-1">
        {activeView === 'dashboard' ? (
          <MasterDashboard
            studyGuides={studyGuides}
            practiceBanks={practiceBanks}
            solvedProgress={solvedProgress}
            onVaultRestored={(restored) => {
              setStudyGuides(restored.studyGuides);
              setPracticeBanks(restored.practiceBanks);
              setSolvedProgress(restored.solvedProgress);
            }}
            onBackToStudyHub={() => {
              setActiveView('steps');
              if (currentStep === 1) setCurrentStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenChapterStudyGuide={(chapterId) => {
              setSelectedChapters([chapterId]);
              setActivePracticeChapterId(chapterId);
              setStudyGuideAutoLoadTrigger((n) => n + 1);
              setActiveView('steps');
              setCurrentStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenChapterPracticeBank={(chapterId) => {
              setSelectedChapters((prev) =>
                prev.length > 0 ? prev : [chapterId]
              );
              setActivePracticeChapterId(chapterId);
              setActiveView('steps');
              setCurrentStep(3);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            {currentStep === 1 && (
              <WelcomeModal onEnterHub={() => handleSelectStep(2)} />
            )}

            {currentStep === 2 && (
              <StudyGuideHub
                selectedChapters={selectedChapters}
                onChangeSelectedChapters={setSelectedChapters}
                studyGuides={studyGuides}
                onSaveGuide={(guide) =>
                  setStudyGuides((prev) => ({ ...prev, [guide.key]: guide }))
                }
                onGoToPractice={handleGoToPracticeFromGuide}
                autoLoadTrigger={studyGuideAutoLoadTrigger}
              />
            )}

            {currentStep === 3 && (
              <PracticeBank60
                selectedChapters={selectedChapters}
                activePracticeChapterId={activePracticeChapterId}
                onChangePracticeChapterId={setActivePracticeChapterId}
                practiceBanks={practiceBanks}
                onSavePracticeBank={(bank) =>
                  setPracticeBanks((prev) => ({
                    ...prev,
                    [bank.bankKey]: bank,
                  }))
                }
                solvedProgress={solvedProgress}
                onUpdateSolvedProgress={(bankKey, nextMap) =>
                  setSolvedProgress((prev) => ({ ...prev, [bankKey]: nextMap }))
                }
                onOpenDoubt={handleOpenDoubtForQuestion}
                onGoToSamplePaper={handleGoToSamplePaperFromPractice}
              />
            )}

            {currentStep === 4 && (
              <SamplePaperGen
                selectedChapters={selectedChapters}
                onChangeSelectedChapters={setSelectedChapters}
                onBackToStudyGuide={() => handleSelectStep(2)}
                onOpenDoubt={handleOpenDoubtForQuestion}
                timer={timerControls}
                paperMarks={paperMarks}
                onChangePaperMarks={handleChangePaperMarks}
                paper={generatedPaper}
                onChangePaper={setGeneratedPaper}
                previousSignatures={previousSignatures}
                onAddSignatures={(sigs) =>
                  setPreviousSignatures((prev) => [...prev, ...sigs].slice(-90))
                }
              />
            )}
          </>
        )}
      </main>

      <footer className="no-print border-t border-stone-200 bg-white py-5 text-center text-xs text-slate-500">
        Future Board Legend • CBSE Class 10 Mathematics Basic (Subject Code 241) • Lifetime Offline Vault Active
      </footer>

      <DoubtDrawer
        isOpen={doubtOpen}
        onClose={() => setDoubtOpen(false)}
        initialContext={doubtContext}
      />
    </div>
  );
}

export default App;

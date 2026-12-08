import React, { useState, Suspense } from "react";
import { ExperimentData, AgeLevel, LanguageCode } from "../types";
import { sounds } from "../utils/soundEffects";
import { QuizModal } from "./QuizModal";
import { ExperimentInstructionsPanel } from "./common/ExperimentInstructionsPanel";
import {
  HelpCircle,
  Sparkles,
  CheckCircle2,
  BookOpen,
  ChevronRight,
  ChevronLeft,
  X,
  Layers,
} from "lucide-react";

// Lazy-loaded simulation chunks to drastically improve initial load time
const ChemistrySimulations = React.lazy(() =>
  import("./simulations/ChemistrySimulations").then((m) => ({ default: m.ChemistrySimulations }))
);
const PhysicsSimulations = React.lazy(() =>
  import("./simulations/PhysicsSimulations").then((m) => ({ default: m.PhysicsSimulations }))
);
const BiologySimulations = React.lazy(() =>
  import("./simulations/BiologySimulations").then((m) => ({ default: m.BiologySimulations }))
);
const SpaceSimulations = React.lazy(() =>
  import("./simulations/SpaceSimulations").then((m) => ({ default: m.SpaceSimulations }))
);
const EnvironmentSimulations = React.lazy(() =>
  import("./simulations/EnvironmentSimulations").then((m) => ({ default: m.EnvironmentSimulations }))
);
const NatureSimulations = React.lazy(() =>
  import("./simulations/NatureSimulations").then((m) => ({ default: m.NatureSimulations }))
);
const MathSimulations = React.lazy(() =>
  import("./simulations/MathSimulations").then((m) => ({ default: m.MathSimulations }))
);

interface ExperimentWorkspaceProps {
  experiment: ExperimentData;
  ageLevel: AgeLevel;
  lang: LanguageCode;
  onFinishExperiment: (payload: { completedStepIds: string[]; quizAnswers: number[] }) => void;
  onBack: () => void;
}

export const ExperimentWorkspace: React.FC<ExperimentWorkspaceProps> = ({
  experiment,
  lang,
  onFinishExperiment,
  onBack,
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [completedStepIds, setCompletedStepIds] = useState<string[]>([]);
  const [isSimCompleted, setIsSimCompleted] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);

  const steps = experiment.steps;
  const currentStep = steps[currentStepIdx] || steps[0];

  const getStepId = (step?: typeof currentStep) =>
    step ? step.id || `${experiment.id}-step-${step.stepNumber}` : undefined;

  const markStepCompleted = (stepId?: string) => {
    if (!stepId) return;
    setCompletedStepIds((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
  };

  const handleSimComplete = () => {
    markStepCompleted(getStepId(currentStep));
    setIsSimCompleted(true);
  };

  const handleNextStep = () => {
    sounds.playPop();
    markStepCompleted(getStepId(currentStep));
    if (currentStepIdx + 1 < steps.length) {
      setCurrentStepIdx((s) => s + 1);
    }
  };

  const handlePrevStep = () => {
    sounds.playPop();
    if (currentStepIdx > 0) {
      setCurrentStepIdx((s) => s - 1);
    }
  };

  const renderSimulation = () => {
    const category = experiment.labCategory;
    let content = null;
    if (category === "chemistry") {
      content = (
        <ChemistrySimulations
          experimentId={experiment.id}
          lang={lang}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "physics") {
      content = (
        <PhysicsSimulations
          experimentId={experiment.id}
          lang={lang}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "biology") {
      content = (
        <BiologySimulations
          experimentId={experiment.id}
          lang={lang}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "space") {
      content = (
        <SpaceSimulations
          experimentId={experiment.id}
          lang={lang}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "environment") {
      content = (
        <EnvironmentSimulations
          experimentId={experiment.id}
          lang={lang}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "math") {
      content = (
        <MathSimulations
          experimentId={experiment.id}
          lang={lang}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "nature") {
      content = (
        <NatureSimulations
          experimentId={experiment.id}
          lang={lang}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else {
      content = <div className="p-8 text-center text-slate-500 font-bold">Simulation unavailable</div>;
    }

    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 font-bold p-8">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-slate-700">Loading 3D Laboratory...</span>
          </div>
        }
      >
        {content}
      </Suspense>
    );
  };

  return (
    <div className="relative w-full h-full flex flex-col pt-15 sm:pt-18 pb-2 sm:pb-3 px-2 sm:px-4 md:px-6 max-w-6xl mx-auto overflow-hidden select-none">
      {/* Top Header Card: Title, Objective, Guide Drawer Toggle & Quiz Button */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl border border-slate-200/90 shadow-2xs shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 truncate">
              {experiment.title[lang] || experiment.title.en}
            </h2>
            <p className="text-[11px] sm:text-xs text-blue-600 font-semibold truncate">
              🎯 {experiment.learningObjective[lang] || experiment.learningObjective.en}
            </p>
          </div>
        </div>

        {/* Action Controls: Instructions Drawer Toggle + Knowledge Quiz */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              sounds.playPop();
              setShowDrawer(!showDrawer);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer border ${
              showDrawer
                ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Guide & Equipment</span>
            <span className="inline sm:hidden">Guide</span>
            <span className="text-[10px] opacity-75 font-mono">
              ({currentStepIdx + 1}/{steps.length})
            </span>
          </button>

          <button
            disabled={!isSimCompleted || completedStepIds.length < steps.length}
            onClick={() => {
              if (!isSimCompleted || completedStepIds.length < steps.length) return;
              sounds.playPop();
              setShowQuiz(true);
            }}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              isSimCompleted && completedStepIds.length >= steps.length
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200 animate-pulse hover:scale-105 active:scale-95 cursor-pointer"
                : "bg-slate-100 text-slate-400 border border-slate-200/80 opacity-60 cursor-not-allowed"
            }`}
          >
            {isSimCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-white" />
            ) : (
              <HelpCircle className="w-4 h-4" />
            )}
            <span>
              {isSimCompleted
                ? lang === "te"
                  ? "క్విజ్ రాయండి ⭐"
                  : lang === "hi"
                  ? "क्विज़ शुरू करें ⭐"
                  : "Quiz ⭐"
                : "Knowledge Check"}
            </span>
          </button>
        </div>
      </div>

      {/* Main Full-Size Interactive Simulation Canvas (Hero View — Undisturbed by sidebars) */}
      <div className="relative my-2.5 flex-1 min-h-0 bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col">
        {/* Floating Non-Intrusive Quick-Step Header Bar */}
        <div className="px-3.5 py-2 bg-slate-50/95 border-b border-slate-200/80 flex items-center justify-between gap-3 text-xs font-bold text-slate-800 shrink-0">
          {/* Step Progress Indicators & Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-blue-600 font-black tracking-wider text-[11px] uppercase shrink-0">
              STEP {currentStepIdx + 1} OF {steps.length}
            </span>

            <div className="flex gap-1 items-center shrink-0">
              {steps.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === currentStepIdx
                      ? "bg-blue-600 w-4"
                      : i < currentStepIdx
                      ? "bg-emerald-500 w-1.5"
                      : "bg-slate-200 w-1.5"
                  }`}
                />
              ))}
            </div>

            <span className="text-slate-400 hidden xs:inline">•</span>

            <span className="truncate text-slate-700 font-semibold hidden xs:inline">
              {currentStep.title[lang] || currentStep.title.en}
            </span>
          </div>

          {/* Previous / Next Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handlePrevStep}
              disabled={currentStepIdx === 0}
              className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1 transition-all"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>

            <button
              onClick={handleNextStep}
              disabled={currentStepIdx + 1 >= steps.length}
              className="px-3 py-1 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1 transition-all shadow-xs"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Center: Interactive Simulation */}
        <div className="flex-1 min-h-0 relative flex flex-col">
          {renderSimulation()}
        </div>

        {/* Bottom Status / Observation Strip */}
        <div className="px-4 py-1.5 bg-slate-50/90 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-bold text-slate-600 shrink-0">
          <div className="flex items-center gap-2 truncate">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isSimCompleted ? "bg-emerald-500" : "bg-blue-500 animate-pulse"
              }`}
            />
            <span className="truncate">
              {isSimCompleted
                ? "✨ Objective accomplished! You can now take the Knowledge Quiz above."
                : currentStep.instruction[lang] || currentStep.instruction.en}
            </span>
          </div>

          <button
            onClick={() => setShowDrawer(true)}
            className="text-blue-600 hover:underline shrink-0 ml-2"
          >
            Full Details →
          </button>
        </div>

        {/* Slide-Over Drawer: Detailed Instructions, Tools & Concepts (Does NOT squeeze or disturb the 3D scene) */}
        {showDrawer && (
          <div className="absolute inset-0 z-30 flex justify-end bg-slate-900/20 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="w-full max-w-md h-full bg-white/98 shadow-2xl border-l border-slate-200 p-5 flex flex-col gap-4 overflow-y-auto animate-in slide-in-from-right duration-200">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-black text-slate-900">
                    Step Guide & Equipment
                  </h3>
                </div>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Body: Instructions Panel */}
              <ExperimentInstructionsPanel
                experiment={experiment}
                currentStepIdx={currentStepIdx}
                totalSteps={steps.length}
                onNextStep={handleNextStep}
                onPrevStep={handlePrevStep}
                lang={lang}
              />
            </div>
          </div>
        )}
      </div>

      {/* Knowledge Quiz Modal */}
      {showQuiz && (
        <QuizModal
          quiz={experiment.quiz}
          lang={lang}
          onFinishQuiz={(answers) => {
            setShowQuiz(false);
            onFinishExperiment({ completedStepIds, quizAnswers: answers });
          }}
          onClose={() => setShowQuiz(false)}
        />
      )}
    </div>
  );
};

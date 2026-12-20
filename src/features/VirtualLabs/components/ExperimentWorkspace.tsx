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

  const handleSimStepComplete = () => {
    markStepCompleted(getStepId(currentStep));
    if (currentStepIdx + 1 < steps.length) {
      setCurrentStepIdx((s) => s + 1);
    }
  };

  const handleSimComplete = () => {
    steps.forEach((st) => markStepCompleted(getStepId(st)));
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
          onStepComplete={handleSimStepComplete}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "physics") {
      content = (
        <PhysicsSimulations
          experimentId={experiment.id}
          lang={lang}
          onStepComplete={handleSimStepComplete}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "biology") {
      content = (
        <BiologySimulations
          experimentId={experiment.id}
          lang={lang}
          onStepComplete={handleSimStepComplete}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "space") {
      content = (
        <SpaceSimulations
          experimentId={experiment.id}
          lang={lang}
          onStepComplete={handleSimStepComplete}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "environment") {
      content = (
        <EnvironmentSimulations
          experimentId={experiment.id}
          lang={lang}
          onStepComplete={handleSimStepComplete}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "math") {
      content = (
        <MathSimulations
          experimentId={experiment.id}
          lang={lang}
          onStepComplete={handleSimStepComplete}
          onExperimentComplete={handleSimComplete}
        />
      );
    } else if (category === "nature") {
      content = (
        <NatureSimulations
          experimentId={experiment.id}
          lang={lang}
          onStepComplete={handleSimStepComplete}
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
    <div className="relative w-full flex-1 min-h-0 flex flex-col py-2 px-2 sm:px-4 max-w-7xl mx-auto lg:overflow-hidden select-none">
      {/* Top Header Card: Title, Objective, Guide Drawer Toggle & Quiz Button */}
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-2 rounded-2xl border border-slate-200/90 shadow-2xs shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 leading-tight line-clamp-1">
              {experiment.title[lang] || experiment.title.en}
            </h2>
            <p className="text-[11px] sm:text-xs text-blue-600 font-semibold leading-tight line-clamp-1">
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
            <span className="hidden sm:inline">Guide &amp; Equipment</span>
            <span className="inline sm:hidden">Guide</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              setShowQuiz(true);
            }}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
              isSimCompleted
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200 hover:scale-105 active:scale-95"
                : "bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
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
                : "Quiz"}
            </span>
          </button>
        </div>
      </div>

      {/* Main Full-Size Interactive Simulation Canvas (Unobstructed — Scrollable on mobile, full-height on desktop) */}
      <div className="relative mt-2 flex-1 min-h-[540px] lg:min-h-0 bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-y-auto lg:overflow-hidden flex flex-col">
        {/* Center: Interactive Simulation */}
        <div className="flex-1 min-h-[520px] lg:min-h-0 relative flex flex-col">
          {renderSimulation()}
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

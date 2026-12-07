// framework/biology/BiologyLabShell.tsx
// Complete NCERT Biology Virtual Laboratory Workspace Shell:
// Covers Introduction, Scientific Principle, Apparatus, Realistic 3D Lab (Guided/Practice/Revision/Assessment),
// Observations & Diagrams, Result & Precautions, MCQ + 3D Labelling + Viva Assessment,
// Practical Record Book format, XP Rewards, Badges, and Completion Certificate.

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Leaf,
  Bug,
  Microscope,
  Printer,
  ShieldAlert,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useIntermediateLabs } from "../../context/IntermediateContext";
import {
  BiologyExperimentSpec,
  BiologyGuidedStep,
  BiologyLabMode,
  BiologyRewardProgress,
  BiologyTabId,
  getSyllabusBadgeInfo,
} from "./biologyTypes";

const REWARD_STORAGE_KEY = "kks_bio_rewards_v1";

function loadBiologyRewards(): BiologyRewardProgress {
  if (typeof window === "undefined") {
    return { totalXp: 0, completedIds: [], badges: [], bestQuizScores: {} };
  }
  try {
    const raw = localStorage.getItem(REWARD_STORAGE_KEY);
    if (!raw) return { totalXp: 0, completedIds: [], badges: [], bestQuizScores: {} };
    return JSON.parse(raw) as BiologyRewardProgress;
  } catch {
    return { totalXp: 0, completedIds: [], badges: [], bestQuizScores: {} };
  }
}

function saveBiologyRewards(data: BiologyRewardProgress) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(REWARD_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota
  }
}

interface BiologyLabShellProps {
  spec: BiologyExperimentSpec;
  mode: BiologyLabMode;
  onModeChange: (mode: BiologyLabMode) => void;
  guidedSteps: BiologyGuidedStep[];
  /** Main realistic 3D virtual lab + interactive controls */
  renderVirtualLab: () => React.ReactNode;
  /** Experiment-specific observation table, live calculations, and annotated scientific diagram */
  renderObservationsSection: () => React.ReactNode;
  /** Optional interactive 3D-pin / specimen identification quiz component rendered inside Assessment tab */
  renderSpecimenLabellingQuiz?: () => React.ReactNode;
  /** Optional custom Practical Record observations summary */
  recordObservationSummary?: string;
}

export const BiologyLabShell: React.FC<BiologyLabShellProps> = ({
  spec,
  mode,
  onModeChange,
  guidedSteps,
  renderVirtualLab,
  renderObservationsSection,
  renderSpecimenLabellingQuiz,
  recordObservationSummary,
}) => {
  const {
    selectedBoard,
    activeExperimentEntry,
    openExperiment,
    getProgress,
    markStatus,
    toggleSaved,
    recordVivaScore,
  } = useIntermediateLabs();

  const [activeTab, setActiveTab] = useState<BiologyTabId>("virtual-lab");
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [revealedViva, setRevealedViva] = useState<Record<string, boolean>>({});
  const [showCertificate, setShowCertificate] = useState(false);
  const [rewards, setRewards] = useState<BiologyRewardProgress>(() => loadBiologyRewards());

  const experimentId = activeExperimentEntry?.experiment.id ?? spec.id;
  const prog = getProgress(experimentId);
  const isSaved = !!prog?.saved;
  const isCompleted = prog?.status === "completed" || rewards.completedIds.includes(spec.id);

  const completedStepsCount = guidedSteps.filter((s) => s.completed).length;
  const syllabusBadge = getSyllabusBadgeInfo(spec.reference.syllabusStatus);
  const isBotany = spec.reference.biologyLabSection === "botany";

  const mcqScore = useMemo(() => {
    return spec.mcqs.reduce(
      (acc, q) => acc + (mcqAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
  }, [mcqAnswers, spec.mcqs]);

  const handleSubmitMcqs = () => {
    setMcqSubmitted(true);
    recordVivaScore(experimentId, mcqScore, spec.mcqs.length);

    setRewards((prev) => {
      const prevBest = prev.bestQuizScores[spec.id]?.score ?? 0;
      const nextBest = Math.max(prevBest, mcqScore);
      const alreadyDone = prev.completedIds.includes(spec.id);
      const passed = mcqScore >= Math.ceil(spec.mcqs.length * 0.6);
      const next: BiologyRewardProgress = {
        totalXp: !alreadyDone && passed ? prev.totalXp + spec.xpReward : prev.totalXp,
        completedIds:
          !alreadyDone && passed ? [...prev.completedIds, spec.id] : prev.completedIds,
        badges:
          !alreadyDone && passed && !prev.badges.includes(spec.badgeTitle)
            ? [...prev.badges, spec.badgeTitle]
            : prev.badges,
        bestQuizScores: {
          ...prev.bestQuizScores,
          [spec.id]: { score: nextBest, total: spec.mcqs.length },
        },
      };
      saveBiologyRewards(next);
      return next;
    });

    if (mcqScore >= Math.ceil(spec.mcqs.length * 0.6)) {
      markStatus(experimentId, "completed");
    }
  };

  const handleMarkCompleted = () => {
    markStatus(experimentId, "completed");
    setRewards((prev) => {
      if (prev.completedIds.includes(spec.id)) return prev;
      const next: BiologyRewardProgress = {
        ...prev,
        totalXp: prev.totalXp + spec.xpReward,
        completedIds: [...prev.completedIds, spec.id],
        badges: prev.badges.includes(spec.badgeTitle)
          ? prev.badges
          : [...prev.badges, spec.badgeTitle],
      };
      saveBiologyRewards(next);
      return next;
    });
    setShowCertificate(true);
  };

  const tabs: { id: BiologyTabId; label: string; icon: React.ElementType; badge?: string }[] = [
    {
      id: "virtual-lab",
      label: "3D Virtual Lab",
      icon: Microscope,
      badge: `${completedStepsCount}/${guidedSteps.length}`,
    },
    { id: "intro-principle", label: "Intro, Principle & Apparatus", icon: BookOpen },
    { id: "observations", label: "Observations, Result & Precautions", icon: Eye },
    {
      id: "assessment",
      label: "Assessment, Viva & Record",
      icon: GraduationCap,
      badge: mcqSubmitted ? `${mcqScore}/${spec.mcqs.length}` : undefined,
    },
  ];

  return (
    <div className="space-y-4 pb-10">
      {/* Top Official NCERT Biology Header */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-2xs p-4 sm:p-5 space-y-4 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => openExperiment(null)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Biology Catalogue</span>
              </button>

              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black border ${
                  isBotany
                    ? "bg-green-50 text-green-800 border-green-200"
                    : "bg-rose-50 text-rose-800 border-rose-200"
                }`}
              >
                {isBotany ? <Leaf className="w-3 h-3" /> : <Bug className="w-3 h-3" />}
                <span>{isBotany ? "Botany Lab" : "Zoology Lab"}</span>
              </span>

              <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[11px] font-mono font-bold">
                Class {spec.classLevel} • {spec.reference.exerciseNumber}
              </span>

              <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${syllabusBadge.className}`}>
                {syllabusBadge.shortLabel}
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                <Clock className="w-3 h-3" />
                {spec.estimatedMinutes} min
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-snug">
              {spec.reference.exactTitle}
            </h1>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>
                <strong className="text-slate-700">Topic:</strong> {spec.reference.chapterTopic}
              </span>
              <span>•</span>
              <a
                href={spec.reference.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-semibold"
              >
                <span>
                  NCERT Source: {spec.reference.sourcePdf} (Book {spec.reference.bookPage}, PDF {spec.reference.pdfPage})
                </span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Right Rewards, Save & Completion Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black">
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span>{rewards.totalXp} XP</span>
            </div>

            <button
              type="button"
              onClick={() => toggleSaved(experimentId)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                isSaved
                  ? "bg-amber-50 border-amber-300 text-amber-800"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`} />
              <span>{isSaved ? "Saved" : "Save"}</span>
            </button>

            <button
              type="button"
              onClick={handleMarkCompleted}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                isCompleted
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                  : "bg-slate-900 hover:bg-black text-white"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? "Completed • Certificate" : `Complete (+${spec.xpReward} XP)`}</span>
            </button>
          </div>
        </div>

        {/* Mode Switcher + Section Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          {/* Primary Section Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                    active
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                        active ? "bg-white/20 text-white" : "bg-white text-slate-700"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Learning Mode Pills */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0 self-start md:self-auto">
            {(
              [
                { id: "guided", label: "Guided" },
                { id: "practice", label: "Practice" },
                { id: "revision", label: "Revision" },
                { id: "assessment", label: "Exam Mode" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onModeChange(m.id);
                  if (m.id === "assessment") {
                    setActiveTab("virtual-lab");
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                  mode === m.id
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TAB 1: REALISTIC 3D VIRTUAL LABORATORY WITH PINNED SIDE-BY-SIDE STEP-BY-STEP SUGGESTIONS */}
      {activeTab === "virtual-lab" && (() => {
        const nextPendingIdx = guidedSteps.findIndex((s) => !s.completed);
        const activeStepIdx = nextPendingIdx === -1 ? Math.max(0, guidedSteps.length - 1) : nextPendingIdx;
        const activeStep = guidedSteps[activeStepIdx];
        const allStepsDone = guidedSteps.length > 0 && completedStepsCount === guidedSteps.length;
        const showSideCoach = mode !== "assessment" && guidedSteps.length > 0;

        return (
          <div className={showSideCoach ? "grid grid-cols-1 lg:grid-cols-12 gap-4 items-start" : "space-y-4"}>
            {/* Main 3D Virtual Lab & Controls */}
            <div className={showSideCoach ? "lg:col-span-9 min-w-0" : ""}>
              {renderVirtualLab()}
            </div>

            {/* Pinned Beside-the-3D-Lab Step-by-Step Guide & Live Action Suggestions (Zero Scrolling!) */}
            {showSideCoach && (
              <aside className="lg:col-span-3 lg:sticky lg:top-3 rounded-3xl bg-white border-2 border-emerald-200/90 shadow-sm p-3.5 space-y-3">
                {/* Header & Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-display font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <ClipboardCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Step-by-Step Guide</span>
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10.5px] font-black">
                      {completedStepsCount}/{guidedSteps.length}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{
                        width: `${guidedSteps.length > 0 ? Math.round((completedStepsCount / guidedSteps.length) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Highlighted "DO THIS NOW" Live Suggestion Card */}
                {allStepsDone ? (
                  <div className="rounded-2xl bg-emerald-600 text-white p-3 space-y-2 shadow-xs">
                    <div className="text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>All Practical Steps Complete!</span>
                    </div>
                    <p className="text-[11.5px] text-emerald-50 leading-relaxed">
                      Great job performing the 3D practical! Review your observations or take the Viva &amp; MCQ Assessment.
                    </p>
                    <div className="flex gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab("observations")}
                        className="flex-1 py-1.5 rounded-xl bg-white text-emerald-800 text-[11px] font-black cursor-pointer hover:bg-emerald-50"
                      >
                        Observations
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("assessment")}
                        className="flex-1 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-black cursor-pointer hover:bg-black"
                      >
                        Quiz &amp; Viva
                      </button>
                    </div>
                  </div>
                ) : activeStep ? (
                  <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-400 p-3 space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider">
                        Now: Step {activeStepIdx + 1} of {guidedSteps.length}
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    </div>
                    <div className="text-xs font-extrabold text-slate-900 leading-snug">
                      {activeStep.title}
                    </div>
                    <p className="text-[11.5px] text-slate-700 leading-relaxed">
                      {activeStep.instruction}
                    </p>
                    <div className="rounded-xl bg-white/95 border border-emerald-200 px-2.5 py-2 text-[11px] font-bold text-emerald-900 leading-snug">
                      <span className="text-emerald-600 font-black">Action Tip: </span>
                      {activeStep.hint}
                    </div>
                  </div>
                ) : null}

                {/* Compact Live Steps Checklist right beside the 3D Lab */}
                <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-0.5">
                  {guidedSteps.map((step, i) => {
                    const isCurrent = !allStepsDone && i === activeStepIdx;
                    return (
                      <div
                        key={step.id}
                        className={`rounded-xl p-2.5 border text-[11px] transition-all ${
                          step.completed
                            ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                            : isCurrent
                            ? "bg-amber-50/70 border-amber-300 text-slate-900"
                            : "bg-slate-50 border-slate-200/80 text-slate-600"
                        }`}
                      >
                        <div className="flex items-start gap-2 font-extrabold">
                          <span
                            className={`w-4 h-4 rounded-full text-[9.5px] flex items-center justify-center shrink-0 mt-0.5 ${
                              step.completed
                                ? "bg-emerald-600 text-white"
                                : isCurrent
                                ? "bg-amber-500 text-white"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {step.completed ? "✓" : i + 1}
                          </span>
                          <div className="min-w-0">
                            <div className={step.completed ? "line-through opacity-75" : ""}>
                              {step.title}
                            </div>
                            {!step.completed && !isCurrent && mode === "guided" && (
                              <div className="mt-0.5 text-[10px] font-medium text-slate-500 leading-snug">
                                {step.hint}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </aside>
            )}
          </div>
        );
      })()}

      {/* TAB 2: INTRODUCTION, SCIENTIFIC PRINCIPLE & APPARATUS */}
      {activeTab === "intro-principle" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* A. Introduction & Learning Objectives */}
            <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
              <h2 className="text-sm font-display font-extrabold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                <span>A. Introduction &amp; Learning Objectives</span>
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">{spec.scientificBackground}</p>
              <div className="pt-1 space-y-1.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  What You Will Learn
                </h3>
                <ul className="space-y-1.5">
                  {spec.learningObjectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* B. Scientific Principle */}
            <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
              <h2 className="text-sm font-display font-extrabold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>B. Scientific Principle</span>
              </h2>
              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-3.5 text-sm text-indigo-950 leading-relaxed">
                {spec.scientificPrinciple}
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Why This Works
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">{spec.whyItWorks}</p>
              </div>
            </div>
          </div>

          {/* Key Scientific Terminology */}
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
            <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider">
              Key Biological &amp; Optical Terminology
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {spec.keyTerms.map((kt, i) => (
                <div key={i} className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3">
                  <div className="text-xs font-black text-slate-900">{kt.term}</div>
                  <p className="mt-1 text-[11.5px] text-slate-600 leading-relaxed">{kt.definition}</p>
                </div>
              ))}
            </div>
          </div>

          {/* C. Apparatus & Materials */}
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
            <h2 className="text-sm font-display font-extrabold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" />
              <span>C. Apparatus &amp; Materials Required (NCERT Specification)</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {spec.apparatus.map((item, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-xs font-extrabold text-slate-900">{item.name}</strong>
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10.5px] font-semibold text-slate-600">
                      {item.specification}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-600">{item.purpose}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: OBSERVATIONS, RESULT & PRECAUTIONS */}
      {activeTab === "observations" && (
        <div className="space-y-4">
          {renderObservationsSection()}

          {/* G. Result & Conclusion */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-emerald-50/70 border border-emerald-200 p-5 space-y-2.5">
              <h2 className="text-sm font-display font-extrabold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Result &amp; Scientific Conclusion</span>
              </h2>
              <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed font-semibold">
                {spec.expectedResult}
              </p>
              <p className="text-xs text-emerald-900/90 leading-relaxed">{spec.conclusion}</p>
            </div>

            {/* H. Precautions */}
            <div className="rounded-3xl bg-amber-50/70 border border-amber-200 p-5 space-y-2.5">
              <h2 className="text-sm font-display font-extrabold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                <span>Precautions &amp; Lab Safety (NCERT Manual)</span>
              </h2>
              <ul className="space-y-1.5 text-xs text-amber-950 list-disc pl-4">
                {spec.precautions.map((p, i) => (
                  <li key={i} className="leading-relaxed">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ASSESSMENT, LABELLING QUIZ, VIVA & PRACTICAL RECORD */}
      {activeTab === "assessment" && (
        <div className="space-y-5">
          {/* Interactive Specimen / Diagram Labelling Quiz */}
          {renderSpecimenLabellingQuiz && renderSpecimenLabellingQuiz()}

          {/* Multiple-Choice Questions (Includes Official NCERT Manual Questions) */}
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-emerald-600" />
                  <span>Practical Assessment &amp; NCERT Questions</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Score at least 60% to unlock the <strong>{spec.badgeTitle}</strong> badge and +{spec.xpReward} XP.
                </p>
              </div>
              {mcqSubmitted && (
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
                  Score: {mcqScore} / {spec.mcqs.length} ({Math.round((mcqScore / spec.mcqs.length) * 100)}%)
                </span>
              )}
            </div>

            <div className="space-y-4">
              {spec.mcqs.map((q, qIdx) => {
                const picked = mcqAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        {qIdx + 1}. {q.question}
                      </p>
                      {q.fromNcert && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-[10px] font-black shrink-0">
                          NCERT Manual Q
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = picked === oIdx;
                        const isCorrect = q.correctIndex === oIdx;
                        let cls = "bg-white border-slate-200 text-slate-700 hover:border-emerald-400";
                        if (mcqSubmitted) {
                          if (isCorrect) cls = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold";
                          else if (isPicked && !isCorrect) cls = "bg-rose-50 border-rose-400 text-rose-900";
                        } else if (isPicked) {
                          cls = "bg-emerald-600 border-emerald-600 text-white font-bold";
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              if (!mcqSubmitted) {
                                setMcqAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                              }
                            }}
                            className={`text-left px-3 py-2 rounded-xl border text-xs transition-all cursor-pointer ${cls}`}
                          >
                            <span className="font-mono font-bold mr-1.5">
                              ({String.fromCharCode(97 + oIdx)})
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {mcqSubmitted && (
                      <p className="text-[11.5px] text-slate-600 bg-white rounded-xl p-2.5 border border-slate-200">
                        <strong className="text-emerald-700">Explanation:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!mcqSubmitted ? (
                <button
                  type="button"
                  onClick={handleSubmitMcqs}
                  disabled={Object.keys(mcqAnswers).length < spec.mcqs.length}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-black cursor-pointer transition-colors"
                >
                  Submit Assessment
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMcqAnswers({});
                    setMcqSubmitted(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-black cursor-pointer"
                >
                  Retake Quiz (Progress Preserved)
                </button>
              )}
            </div>
          </div>

          {/* Interactive Viva Voce Preparation */}
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-600" />
              <span>Interactive Viva Voce Preparation</span>
            </h2>
            <div className="space-y-2.5">
              {spec.vivaQuestions.map((v, idx) => {
                const open = !!revealedViva[v.id];
                return (
                  <div key={v.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedViva((prev) => ({ ...prev, [v.id]: !prev[v.id] }))
                      }
                      className="w-full text-left flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-bold text-slate-900">
                        Q{idx + 1}. {v.question}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[10.5px] font-bold text-indigo-700 shrink-0">
                        {open ? "Hide Answer" : "Reveal Answer"}
                      </span>
                    </button>
                    {open && (
                      <p className="mt-2 pt-2 border-t border-slate-200 text-xs text-slate-700 leading-relaxed">
                        <strong className="text-emerald-700">Answer:</strong> {v.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Practical Record Book Format (Printable) */}
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>Practical Record Book Sheet</span>
              </h2>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer print:hidden"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Practical Record</span>
              </button>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-xs space-y-2 text-slate-700">
              <div>
                <strong>Board / Class:</strong> {selectedBoard?.shortName ?? "CBSE"} • Class{" "}
                {spec.classLevel} Biology ({isBotany ? "Botany" : "Zoology"})
              </div>
              <div>
                <strong>{spec.reference.exerciseNumber}:</strong> {spec.reference.exactTitle}
              </div>
              <div>
                <strong>Source Citation:</strong> NCERT Biology Lab Manual ({spec.reference.sourcePdf},{" "}
                Book {spec.reference.bookPage})
              </div>
              <div>
                <strong>Principle:</strong> {spec.scientificPrinciple}
              </div>
              {recordObservationSummary && (
                <div>
                  <strong>Key Observations:</strong> {recordObservationSummary}
                </div>
              )}
              <div>
                <strong>Result:</strong> {spec.expectedResult}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Experiment Completion Certificate Modal */}
      {showCertificate && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-3xl bg-white border-4 border-emerald-500 p-6 sm:p-8 text-center shadow-2xl space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-3xl">
              {spec.badgeIcon}
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-black uppercase tracking-widest text-emerald-700">
                KinderKidsSpace NCERT Biology Virtual Laboratory
              </div>
              <h3 className="text-2xl font-display font-extrabold text-slate-900">
                Practical Completion Certificate
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Awarded for successfully performing and verifying{" "}
              <strong className="text-slate-900">
                Class {spec.classLevel} {spec.reference.exerciseNumber}: {spec.reference.exactTitle}
              </strong>{" "}
              in accordance with the official NCERT Biology Laboratory Manual ({spec.reference.sourcePdf}).
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                <Award className="w-3.5 h-3.5" />
                {spec.badgeTitle}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
                +{spec.xpReward} XP Earned
              </span>
            </div>
            <div className="flex items-center justify-center gap-2 pt-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
              >
                Print Certificate
              </button>
              <button
                type="button"
                onClick={() => setShowCertificate(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

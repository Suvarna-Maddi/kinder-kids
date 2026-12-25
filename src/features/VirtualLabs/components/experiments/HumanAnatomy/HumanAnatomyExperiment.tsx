import React, { useRef, useState } from "react";
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  XCircle,
  Trophy,
  Compass,
  Layers,
  Target,
  HelpCircle,
  ArrowLeft,
} from "lucide-react";
import { sounds } from "../../../utils/soundEffects";
import { LanguageCode } from "../../../types";
import { HumanAnatomyScene3D, HumanAnatomySceneHandle } from "./HumanAnatomyScene3D";
import {
  ORGANS,
  ORGAN_LIST,
  ORGAN_SYSTEMS,
  ANATOMY_QUIZ,
  OrganId,
  SystemId,
} from "./humanAnatomyData";

interface HumanAnatomyExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

type TabId = "organs" | "systems" | "challenge" | "quiz";

export const HumanAnatomyExperiment: React.FC<HumanAnatomyExperimentProps> = ({
  onComplete,
  onStepComplete,
}) => {
  const sceneRef = useRef<HumanAnatomySceneHandle>(null);

  const [mode, setMode] = useState<"external" | "internal">("internal");
  const [selectedOrgan, setSelectedOrgan] = useState<OrganId | null>("heart");
  const [activeSystem, setActiveSystem] = useState<SystemId>("all");
  const [showAllOrgans, setShowAllOrgans] = useState(true);
  const [isolatedOrgan, setIsolatedOrgan] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("organs");

  // Find the Organ Challenge state
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [challengeTarget, setChallengeTarget] = useState<OrganId>("heart");
  const [challengeFeedback, setChallengeFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [challengeScore, setChallengeScore] = useState(0);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const pickNextChallenge = (diff: "beginner" | "intermediate" | "advanced") => {
    const pool = ORGAN_LIST.filter((o) => diff === "advanced" || o.difficulty === diff);
    const next = pool[Math.floor(Math.random() * pool.length)] || ORGAN_LIST[0];
    setChallengeTarget(next.id);
    setChallengeFeedback(null);
  };

  const handleSelectOrgan = (id: OrganId) => {
    sounds.playPop?.();
    if (activeTab === "challenge") {
      if (id === challengeTarget) {
        sounds.playSuccess?.();
        setChallengeScore((s) => s + 10);
        setChallengeFeedback({ ok: true, msg: `Correct! You found the ${ORGANS[id].name}.` });
        onStepComplete?.();
      } else {
        sounds.playWarning?.();
        setChallengeFeedback({
          ok: false,
          msg: `That's the ${ORGANS[id].name}. Try finding the ${ORGANS[challengeTarget].name}!`,
        });
      }
      setSelectedOrgan(id);
      return;
    }

    setSelectedOrgan(id);
    setMode("internal");
    onStepComplete?.();
  };

  const handleBackToFullBody = () => {
    setSelectedOrgan(null);
    setIsolatedOrgan(false);
    sceneRef.current?.setCameraPreset("reset");
  };

  const handleQuizAnswer = (idx: number) => {
    if (quizSelected !== null) return;
    setQuizSelected(idx);
    const q = ANATOMY_QUIZ[quizIdx];
    if (idx === q.correctIndex) {
      sounds.playSuccess?.();
      setQuizScore((s) => s + 1);
    } else {
      sounds.playWarning?.();
    }
  };

  const handleQuizNext = () => {
    if (quizIdx + 1 < ANATOMY_QUIZ.length) {
      setQuizIdx((i) => i + 1);
      setQuizSelected(null);
    } else {
      setQuizDone(true);
      onComplete?.();
    }
  };

  const currentOrgan = selectedOrgan ? ORGANS[selectedOrgan] : null;
  const currentSystem = ORGAN_SYSTEMS.find((s) => s.id === activeSystem) || ORGAN_SYSTEMS[0];

  return (
    <div className="w-full h-full flex flex-col lg:flex-row bg-[#f0f7ff] text-slate-800 overflow-y-auto lg:overflow-hidden select-none">
      {/* LEFT / MAIN: 3D HUMAN BODY VIEWPORT (65-70% on desktop) */}
      <div className="relative flex-1 h-[48vh] min-h-[300px] lg:h-full shrink-0">
        <HumanAnatomyScene3D
          ref={sceneRef}
          mode={mode}
          selectedOrgan={selectedOrgan}
          activeSystem={activeSystem}
          showAllOrgans={showAllOrgans}
          isolatedOrgan={isolatedOrgan}
          onSelectOrgan={handleSelectOrgan}
        />

        {/* Top Header Row: Title, Mode Toggle & Back to Full Body (Zero overlap on mobile!) */}
        <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
            <div className="px-3.5 py-2 rounded-2xl bg-white/85 backdrop-blur-xl border border-sky-200/80 shadow-lg">
              <h2 className="text-xs sm:text-sm font-display font-extrabold text-slate-900">
                Explore the Human Body
              </h2>
              <p className="text-[10px] font-semibold text-sky-700">
                Click any organ to inspect &amp; animate
              </p>
            </div>

            <div className="flex rounded-2xl bg-white/85 backdrop-blur-xl border border-sky-200/80 p-1 shadow-lg">
              <button
                onClick={() => setMode("external")}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                  mode === "external"
                    ? "bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                External
              </button>
              <button
                onClick={() => setMode("internal")}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                  mode === "internal"
                    ? "bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Internal
              </button>
            </div>
          </div>

          {selectedOrgan && (
            <button
              onClick={handleBackToFullBody}
              className="pointer-events-auto px-3 py-1.5 rounded-2xl bg-white/95 hover:bg-white border border-sky-200 shadow-sm text-xs font-bold text-sky-800 flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Full Body</span>
            </button>
          )}
        </div>

        {/* Bottom Compact Camera & Visibility Controls */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-wrap items-center justify-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/92 backdrop-blur-md border border-sky-200 shadow-md max-w-[95%]">
          {(["front", "back", "side"] as const).map((preset) => (
            <button
              key={preset}
              onClick={() => sceneRef.current?.setCameraPreset(preset)}
              className="px-2 py-1 rounded-xl text-[11px] font-bold text-slate-700 hover:bg-sky-50 capitalize cursor-pointer"
            >
              {preset}
            </button>
          ))}
          <span className="h-4 w-px bg-slate-200" />
          <button
            onClick={() => sceneRef.current?.zoomBy(-0.35)}
            title="Zoom In"
            className="p-1 rounded-xl text-slate-700 hover:bg-sky-50 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => sceneRef.current?.zoomBy(0.35)}
            title="Zoom Out"
            className="p-1 rounded-xl text-slate-700 hover:bg-sky-50 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => sceneRef.current?.setCameraPreset("reset")}
            title="Reset Camera"
            className="p-1 rounded-xl text-slate-700 hover:bg-sky-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <span className="h-4 w-px bg-slate-200" />
          <button
            onClick={() => setShowAllOrgans((v) => !v)}
            className="px-2 py-1 rounded-xl text-[11px] font-bold text-slate-700 hover:bg-sky-50 flex items-center gap-1 cursor-pointer"
          >
            {showAllOrgans ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showAllOrgans ? "Hide" : "Show"}</span>
          </button>
          {selectedOrgan && (
            <button
              onClick={() => setIsolatedOrgan((v) => !v)}
              className={`px-2 py-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                isolatedOrgan ? "bg-teal-600 text-white" : "text-slate-700 hover:bg-sky-50"
              }`}
            >
              Isolate
            </button>
          )}
        </div>
      </div>

      {/* RIGHT: COMPACT ANATOMY EXPLORATION & QUIZ PANEL */}
      <aside className="w-full lg:w-[360px] xl:w-[390px] lg:h-full bg-white border-t lg:border-t-0 lg:border-l border-sky-200/80 flex flex-col overflow-hidden">
        {/* Panel Tabs */}
        <div className="grid grid-cols-4 gap-1 p-2 bg-sky-50/70 border-b border-sky-100 shrink-0">
          {[
            { id: "organs", label: "Organs", icon: Compass },
            { id: "systems", label: "Systems", icon: Layers },
            { id: "challenge", label: "Find", icon: Target },
            { id: "quiz", label: "Quiz", icon: HelpCircle },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as TabId)}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                activeTab === id
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Panel Body */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
          {activeTab === "organs" && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {ORGAN_LIST.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => handleSelectOrgan(o.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition-all ${
                      selectedOrgan === o.id
                        ? "bg-gradient-to-r from-sky-600 to-blue-600 text-white border-sky-600 shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: selectedOrgan === o.id ? "#ffffff" : o.color }}
                    />
                    {o.name}
                  </button>
                ))}
              </div>

              {currentOrgan ? (
                <div className="rounded-2xl bg-sky-50/70 border border-sky-200/80 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-display font-extrabold text-slate-900">
                      {currentOrgan.name}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[11px] font-extrabold capitalize">
                      {currentOrgan.system} System
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                    <p>
                      <strong className="text-slate-900">Biological Nature:</strong> {currentOrgan.biologicalNature}
                    </p>
                    <p>
                      <strong className="text-slate-900">Location:</strong> {currentOrgan.location}
                    </p>
                    <p>
                      <strong className="text-slate-900">Structure:</strong> {currentOrgan.structure}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-xs font-bold text-sky-700">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Active Animation: {currentOrgan.animationLabel}</span>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                      Main Functions
                    </h4>
                    <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                      {currentOrgan.functions.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                      Key Facts
                    </h4>
                    <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                      {currentOrgan.facts.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs text-slate-600">
                    <strong className="text-slate-900">Related Organs:</strong> {currentOrgan.relatedOrgans.join(", ")}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center text-xs text-slate-600">
                  Click any organ on the 3D human body or select one above to inspect its structure and biological animation.
                </div>
              )}
            </>
          )}

          {activeTab === "systems" && (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                {ORGAN_SYSTEMS.map((sys) => (
                  <button
                    key={sys.id}
                    onClick={() => {
                      setActiveSystem(sys.id);
                      setMode("internal");
                      setSelectedOrgan(null);
                    }}
                    className={`px-2.5 py-2 rounded-xl text-left text-xs font-bold border cursor-pointer transition-all ${
                      activeSystem === sys.id
                        ? "bg-teal-600 text-white border-teal-600 shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-teal-50"
                    }`}
                  >
                    {sys.name}
                  </button>
                ))}
              </div>
              <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-3.5 space-y-2">
                <h3 className="text-sm font-display font-extrabold text-slate-900">
                  {currentSystem.name} System
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">{currentSystem.description}</p>
                <div className="px-2.5 py-1.5 rounded-xl bg-white border border-teal-200 text-[11px] font-bold text-teal-800">
                  Process: {currentSystem.processFlow}
                </div>
              </div>
            </>
          )}

          {activeTab === "challenge" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-700">Find the Organ!</span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
                  Score: {challengeScore}
                </span>
              </div>
              <div className="flex gap-1.5">
                {(["beginner", "intermediate", "advanced"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => {
                      setDifficulty(lvl);
                      pickNextChallenge(lvl);
                    }}
                    className={`flex-1 py-1 rounded-xl text-[11px] font-bold capitalize border cursor-pointer ${
                      difficulty === lvl
                        ? "bg-purple-600 text-white border-purple-600"
                        : "bg-slate-50 text-slate-600 border-slate-200"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <div className="rounded-2xl bg-purple-50 border border-purple-200 p-3.5 text-center space-y-2">
                <p className="text-xs font-semibold text-purple-700">Click this organ on the 3D body:</p>
                <p className="text-lg font-display font-extrabold text-purple-950">
                  {ORGANS[challengeTarget].name}
                </p>
                {challengeFeedback && (
                  <div
                    className={`flex items-center justify-center gap-1.5 text-xs font-bold ${
                      challengeFeedback.ok ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {challengeFeedback.ok ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{challengeFeedback.msg}</span>
                  </div>
                )}
                <button
                  onClick={() => pickNextChallenge(difficulty)}
                  className="mt-1 px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
                >
                  Next Organ
                </button>
              </div>
            </div>
          )}

          {activeTab === "quiz" && (
            <div className="space-y-3">
              {quizDone ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-2.5">
                  <Trophy className="w-8 h-8 text-amber-500 mx-auto" />
                  <h3 className="text-base font-display font-extrabold text-slate-900">
                    Quiz Complete!
                  </h3>
                  <p className="text-sm font-bold text-emerald-700">
                    Score: {quizScore} / {ANATOMY_QUIZ.length}
                  </p>
                  <button
                    onClick={() => {
                      setQuizIdx(0);
                      setQuizSelected(null);
                      setQuizScore(0);
                      setQuizDone(false);
                    }}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Retry Quiz
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span>
                      Question {quizIdx + 1} of {ANATOMY_QUIZ.length}
                    </span>
                    <span>Score: {quizScore}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {ANATOMY_QUIZ[quizIdx].question}
                  </p>
                  <div className="space-y-1.5">
                    {ANATOMY_QUIZ[quizIdx].options.map((opt, idx) => {
                      const isPicked = quizSelected === idx;
                      const isCorrect = idx === ANATOMY_QUIZ[quizIdx].correctIndex;
                      let cls = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50";
                      if (quizSelected !== null) {
                        if (isCorrect) cls = "bg-emerald-50 border-emerald-400 text-emerald-800";
                        else if (isPicked) cls = "bg-rose-50 border-rose-400 text-rose-800";
                      }
                      return (
                        <button
                          key={opt}
                          onClick={() => handleQuizAnswer(idx)}
                          className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSelected !== null && (
                    <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5 text-xs text-slate-700 space-y-2">
                      <p>{ANATOMY_QUIZ[quizIdx].explanation}</p>
                      <button
                        onClick={handleQuizNext}
                        className="w-full py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
                      >
                        {quizIdx + 1 < ANATOMY_QUIZ.length ? "Next Question" : "Finish Quiz"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

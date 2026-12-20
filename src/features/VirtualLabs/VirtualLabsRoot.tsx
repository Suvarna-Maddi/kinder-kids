import React, { useState, useEffect, Suspense } from "react";
import { ScienceCenter3D } from "./components/ScienceCenter3D";
import { LabOverviewScreen } from "./components/LabOverviewScreen";
import { HUDOverlay } from "./components/HUDOverlay";
import { RewardModal } from "./components/RewardModal";
import { BadgesDrawer } from "./components/BadgesDrawer";
import { AdminLabsModal } from "./components/AdminLabsModal";
import { LabSecondaryNavigation } from "./components/common/LabSecondaryNavigation";
import { LABORATORIES, ALL_BADGES } from "./data/labsData";
import { LabCategory, AgeLevel, LanguageCode, ExperimentData, Badge } from "./types";
import { sounds } from "./utils/soundEffects";
import { narrator } from "./utils/voiceNarrator";
import { useProgress, awardStar, awardCoin } from "@/lib/progress";
import { VirtualLabsLanding } from "../IntermediateLabs/components/VirtualLabsLanding";
import { INITIAL_EDUCATION_BOARDS } from "../IntermediateLabs/data/sampleBoards";
import { INITIAL_MASTER_EXPERIMENTS } from "../IntermediateLabs/data/masterExperiments";
import { ArrowLeft } from "lucide-react";

// Lazy-loaded Experiment Workspace & Intermediate Labs to keep initial bundle lean
const loadExperimentWorkspace = () => import("./components/ExperimentWorkspace");
const loadIntermediateLabsRoot = () => import("../IntermediateLabs/components/IntermediateLabsRoot");
const ExperimentWorkspace = React.lazy(() =>
  loadExperimentWorkspace().then((m) => ({ default: m.ExperimentWorkspace }))
);
const IntermediateLabsRoot = React.lazy(() =>
  loadIntermediateLabsRoot().then((m) => ({
    default: m.IntermediateLabsRoot,
  }))
);

type LabsHubSection = "landing" | "existing_3d" | "intermediate";

// Warm up lab code in the background while the user is on the doors page,
// so entering a lab never stalls on a network download / Suspense spinner.
const PreloadLabChunks: React.FC = () => {
  React.useEffect(() => {
    const run = () => {
      loadIntermediateLabsRoot().catch(() => {});
      loadExperimentWorkspace().catch(() => {});
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(run);
    else setTimeout(run, 600);
  }, []);
  return null;
};

export const VirtualLabsRoot: React.FC = () => {
  const globalProgress = useProgress();

  // Determine initial section with 100% backward compatibility for existing ?lab= / ?exp= deep links!
  const getInitialState = () => {
    if (typeof window === "undefined") {
      return { section: "landing" as LabsHubSection, lab: null, exp: null };
    }
    const params = new URLSearchParams(window.location.search);
    const urlSection = params.get("section");
    const urlLab = params.get("lab") as LabCategory | null;
    const urlExp = params.get("exp");

    if (urlSection === "intermediate" || params.get("board")) {
      return { section: "intermediate" as LabsHubSection, lab: null, exp: null };
    }

    if (urlLab) {
      const foundLab = LABORATORIES.find((l) => l.id === urlLab);
      if (foundLab) {
        const foundExp = urlExp
          ? foundLab.experiments.find((e) => e.id === urlExp) || null
          : null;
        return { section: "existing_3d" as LabsHubSection, lab: urlLab, exp: foundExp };
      }
    }

    if (urlSection === "3d") {
      return { section: "existing_3d" as LabsHubSection, lab: null, exp: null };
    }

    return { section: "landing" as LabsHubSection, lab: null, exp: null };
  };

  const initial = getInitialState();
  const [hubSection, setHubSection] = useState<LabsHubSection>(initial.section);
  const [currentLab, setCurrentLab] = useState<LabCategory | null>(initial.lab);
  const [activeExperiment, setActiveExperiment] = useState<ExperimentData | null>(initial.exp);
  const [ageLevel, setAgeLevel] = useState<AgeLevel>("level2");
  const [lang, setLang] = useState<LanguageCode>("en");
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Keep URL search params and localStorage in sync with navigation
  const updateUrlAndHistory = (lab: LabCategory | null, exp: ExperimentData | null, replace = false) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (lab) {
      url.searchParams.set("lab", lab);
      localStorage.setItem("kks_virtuallabs_last_lab", lab);
    } else {
      url.searchParams.delete("lab");
      localStorage.removeItem("kks_virtuallabs_last_lab");
    }

    if (exp) {
      url.searchParams.set("exp", exp.id);
      localStorage.setItem("kks_virtuallabs_last_exp", exp.id);
    } else {
      url.searchParams.delete("exp");
      localStorage.removeItem("kks_virtuallabs_last_exp");
    }

    if (replace) {
      window.history.replaceState({ lab, expId: exp?.id }, "", url.toString());
    } else {
      window.history.pushState({ lab, expId: exp?.id }, "", url.toString());
    }
  };

  // Sync initial URL on mount if restored from localStorage or present in URL
  useEffect(() => {
    if (currentLab || activeExperiment) {
      updateUrlAndHistory(currentLab, activeExperiment, true);
    }
  }, []);

  // Listen to browser Back and Forward buttons (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const labId = params.get("lab") as LabCategory | null;
      const expId = params.get("exp");

      if (labId) {
        const foundLab = LABORATORIES.find((l) => l.id === labId);
        if (foundLab) {
          setCurrentLab(labId);
          if (expId) {
            const foundExp = foundLab.experiments.find((e) => e.id === expId) || null;
            setActiveExperiment(foundExp);
          } else {
            setActiveExperiment(null);
          }
          return;
        }
      }
      setCurrentLab(null);
      setActiveExperiment(null);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Gamification & Progress state
  const [totalXp, setTotalXp] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("kks_virtuallabs_xp");
      return saved ? Number(saved) : 320;
    }
    return 320;
  });

  const [totalStars, setTotalStars] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("kks_virtuallabs_stars");
      return saved ? Number(saved) : 6;
    }
    return 6;
  });

  const [completedExperiments, setCompletedExperiments] = useState<Record<string, any>>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("kks_virtuallabs_completed");
      return saved ? JSON.parse(saved) : {};
    }
    return {};
  });

  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("kks_virtuallabs_badges");
      return saved ? JSON.parse(saved) : ["badge-circuit-master", "badge-color-master"];
    }
    return ["badge-circuit-master", "badge-color-master"];
  });

  // Modals
  const [showBadgesModal, setShowBadgesModal] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [returnFromLab, setReturnFromLab] = useState<LabCategory | null>(null);
  const [recentReward, setRecentReward] = useState<{
    badge: Badge | null;
    xpEarned: number;
    starsEarned: number;
    score: number;
  } | null>(null);

  // Save Progress to localStorage & Sync to KinderKidsSpace Global Progress
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("kks_virtuallabs_xp", totalXp.toString());
      localStorage.setItem("kks_virtuallabs_stars", totalStars.toString());
      localStorage.setItem("kks_virtuallabs_completed", JSON.stringify(completedExperiments));
      localStorage.setItem("kks_virtuallabs_badges", JSON.stringify(unlockedBadges));
    }
  }, [totalXp, totalStars, completedExperiments, unlockedBadges]);

  // Audio mute handler
  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    sounds.setMuted(nextMuted);
    narrator.setEnabled(!nextMuted);
  };

  // Hydrate authoritative server progress via onAuthStateChanged & clear on logout/account switch
  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};

    import("../../lib/firebase")
      .then(async ({ auth }) => {
        if (!auth || cancelled) return;
        const { onAuthStateChanged } = await import("firebase/auth");
        unsubscribe = onAuthStateChanged(auth, async (user) => {
          if (cancelled) return;
          if (!user || !user.emailVerified) {
            setTotalXp(0);
            setTotalStars(0);
            setCompletedExperiments({});
            setUnlockedBadges([]);
            return;
          }
          try {
            const idToken = await user.getIdToken();
            const res = await fetch("/api/virtual-labs-progress", {
              method: "GET",
              headers: { Authorization: `Bearer ${idToken}` },
            });
            if (!res.ok || cancelled) return;
            const data = await res.json();
            if (data?.progress && !cancelled) {
              setTotalXp(data.progress.totalXp ?? 0);
              setTotalStars(data.progress.totalStars ?? 0);
              setCompletedExperiments(data.progress.completedExperiments ?? {});
              setUnlockedBadges(data.progress.unlockedBadges ?? []);
            }
          } catch {
            // Keep clean state on network failure rather than leaking another user's localStorage
          }
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Complete an experiment
  const handleFinishExperiment = async (
    exp: ExperimentData,
    payload: { completedStepIds: string[]; quizAnswers: number[] },
  ) => {
    const badgeAward = ALL_BADGES.find((b) => b.id === exp.badgeId);
    try {
      const { auth } = await import("../../lib/firebase");
      const currentUser = auth?.currentUser;
      if (!currentUser) {
        console.warn("Unauthenticated user: server rewards not awarded.");
        return;
      }

      const idToken = await currentUser.getIdToken();
      const res = await fetch("/api/virtual-labs-progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          experimentId: exp.id,
          completedStepIds: payload.completedStepIds,
          quizAnswers: payload.quizAnswers,
        }),
      });

      if (!res.ok) {
        console.error("Failed to verify experiment completion on server:", res.status);
        return;
      }

      const data = await res.json();
      if (!data?.success || !data?.progress) {
        return;
      }

      const serverProgress = data.progress;
      setTotalXp(serverProgress.totalXp ?? totalXp);
      setTotalStars(serverProgress.totalStars ?? totalStars);
      setCompletedExperiments(serverProgress.completedExperiments ?? completedExperiments);
      setUnlockedBadges(serverProgress.unlockedBadges ?? unlockedBadges);

      if (data.newlyCompleted && typeof data.score === "number") {
        const earnedStars = data.rewardDelta?.stars ?? 0;
        const earnedXp = data.rewardDelta?.xp ?? 0;
        setRecentReward({
          badge: badgeAward ?? null,
          xpEarned: earnedXp,
          starsEarned: earnedStars,
          score: data.score,
        });
      }
    } catch (err) {
      console.error("Network error syncing experiment completion:", err);
    }
  };

  // Dynamic Mascot Message
  const getMascotMessage = () => {
    if (activeExperiment) {
      if (lang === "te") {
        return `పరికరాలను అమర్చి ప్రయోగాన్ని ప్రారంభించండి! పూర్తయ్యాక క్విజ్ పరీక్ష రాయండి.`;
      }
      if (lang === "hi") {
        return `उपकरणों को जोड़कर प्रयोग शुरू करें! पूरा होने पर क्विज़ लें।`;
      }
      return `Follow the guided steps and interact with the 3D apparatus. When you're ready, take the knowledge quiz!`;
    }

    if (currentLab) {
      const labInfo = LABORATORIES.find((l) => l.id === currentLab);
      if (lang === "te") {
        return `${labInfo?.name.te || "ప్రయోగశాల"}కు స్వాగతం! ఒక ప్రయోగాన్ని ఎంచుకోండి.`;
      }
      if (lang === "hi") {
        return `${labInfo?.name.hi || "लैब"} में आपका स्वागत है! एक प्रयोग चुनें।`;
      }
      return `Welcome to the ${labInfo?.name.en || "Lab"}! Choose an interactive experiment to begin discovering.`;
    }

    if (lang === "te") {
      return `కిండర్‌కిడ్స్‌స్పేస్ 3D వర్చువల్ ల్యాబ్స్‌కు స్వాగతం! ప్రవేశించడానికి ఏదైనా ప్రయోగశాల తలుపును తాకండి.`;
    }
    if (lang === "hi") {
      return `किंडरकिड्सस्पेस 3D वर्चुअल साइंस लैब्स में आपका स्वागत है! किसी भी लैब में प्रवेश करने के लिए टैप करें।`;
    }
    return `Welcome to KinderKidsSpace 3D Science Discovery Center! Drag to look around and tap any lab portal to enter.`;
  };

  const handleBack = () => {
    if (activeExperiment) {
      setActiveExperiment(null);
      updateUrlAndHistory(currentLab, null);
    } else if (currentLab) {
      setReturnFromLab(currentLab);
      setCurrentLab(null);
      updateUrlAndHistory(null, null);
    }
  };

  const handleSelectLab = (labId: LabCategory) => {
    setReturnFromLab(null);
    setCurrentLab(labId);
    setActiveExperiment(null);
    updateUrlAndHistory(labId, null);
  };

  const handleSelectExperiment = (exp: ExperimentData) => {
    setActiveExperiment(exp);
    updateUrlAndHistory(currentLab, exp);
  };

  const currentLabData = currentLab ? LABORATORIES.find((l) => l.id === currentLab) : null;
  const completedIdsSet = new Set(Object.keys(completedExperiments));
  const totalExistingExperiments = LABORATORIES.reduce(
    (sum, lab) => sum + lab.experiments.length,
    0
  );

  const navigateHubSection = (nextSection: LabsHubSection) => {
    sounds.playPop();
    setHubSection(nextSection);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (nextSection === "landing") {
        url.searchParams.delete("section");
        url.searchParams.delete("lab");
        url.searchParams.delete("exp");
        url.searchParams.delete("board");
        url.searchParams.delete("year");
        url.searchParams.delete("subject");
        url.searchParams.delete("map");
      } else if (nextSection === "existing_3d") {
        url.searchParams.set("section", "3d");
        url.searchParams.delete("board");
        url.searchParams.delete("year");
        url.searchParams.delete("subject");
        url.searchParams.delete("map");
      } else {
        url.searchParams.set("section", "intermediate");
        url.searchParams.delete("lab");
        url.searchParams.delete("exp");
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  if (hubSection === "landing") {
    return (
      <div className="relative w-full h-[calc(100dvh-58px)] lg:h-[calc(100dvh-76px)] min-h-[520px] overflow-hidden bg-[#FAF8F4] font-sans text-slate-800 select-none">
        <PreloadLabChunks />
        <VirtualLabsLanding
          onEnterExisting3DLabs={() => navigateHubSection("existing_3d")}
          onEnterIntermediateLabs={() => navigateHubSection("intermediate")}
          existingExperimentCount={totalExistingExperiments}
          intermediateBoardCount={INITIAL_EDUCATION_BOARDS.length}
          intermediateExperimentCount={INITIAL_MASTER_EXPERIMENTS.length}
        />
      </div>
    );
  }

  if (hubSection === "intermediate") {
    return (
      <div className="relative w-full h-[calc(100dvh-64px)] lg:h-[calc(100dvh-76px)] min-h-[520px] flex flex-col overflow-hidden bg-[#F7F8FA] font-sans text-slate-800 select-none animate-in fade-in zoom-in-[0.98] duration-500 ease-out">
        <Suspense
          fallback={
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 font-bold p-8">
              <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-black text-slate-700">
                Loading Intermediate Virtual Labs...
              </span>
            </div>
          }
        >
          <IntermediateLabsRoot
            onBackToLabsLanding={() => navigateHubSection("landing")}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${
        activeExperiment
          ? "min-h-[calc(100dvh-64px)] lg:h-[calc(100dvh-76px)] flex flex-col overflow-y-auto lg:overflow-hidden"
          : currentLab !== null
            ? "h-[calc(100dvh-64px)] lg:h-[calc(100dvh-76px)] min-h-[500px] flex flex-col overflow-hidden"
            : "h-[calc(100dvh-64px)] lg:h-[calc(100dvh-76px)] min-h-[500px] flex flex-col overflow-hidden"
      } bg-[#F5F5F0] font-sans text-slate-800 select-none animate-in fade-in zoom-in-[0.98] duration-500 ease-out`}
    >
      {/* In-Lab Breadcrumb Secondary Navigation ONLY when inside a lab or experiment */}
      {currentLab !== null && currentLabData && (
        <LabSecondaryNavigation
          currentLabTitle={currentLabData.name[lang] || currentLabData.name.en}
          accentColor={currentLabData.accentColor}
          activeExperimentTitle={
            activeExperiment
              ? activeExperiment.title[lang] || activeExperiment.title.en
              : undefined
          }
          totalStars={totalStars}
          totalXp={totalXp}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onBack={handleBack}
          backLabel={activeExperiment ? "Back to Lab" : "Back to 3D Center"}
        />
      )}

      {/* Main View Router */}
      {currentLab === null ? (
        // 1. Full 3D Science Discovery Center Central Hub (Cleanly below the top bar, zero overlap)
        <div className="relative flex-1 min-h-0 w-full overflow-hidden">
          <ScienceCenter3D
            onSelectLab={handleSelectLab}
            onBackToHome={() => navigateHubSection("landing")}
            returnFromLab={returnFromLab}
            onReturnComplete={() => setReturnFromLab(null)}
            lang={lang}
            onSetLang={setLang}
            ageLevel={ageLevel}
            onSetAgeLevel={setAgeLevel}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            totalXp={totalXp}
            totalStars={totalStars}
            onOpenBadges={() => setShowBadgesModal(true)}
            onOpenAdmin={() => setShowAdminModal(true)}
          />
        </div>
      ) : activeExperiment === null && currentLabData ? (
        // 2. Laboratory Overview (Clean, peaceful background with no background animations)
        <div className="relative w-full flex-1 min-h-0 overflow-y-auto bg-[#F5F5F0]">
          <LabOverviewScreen
            lab={currentLabData}
            ageLevel={ageLevel}
            lang={lang}
            completedExpIds={completedIdsSet}
            onSelectExperiment={handleSelectExperiment}
            onBackToCenter={handleBack}
          />
        </div>
      ) : activeExperiment ? (
        // 3. Interactive Experiment Workspace (Clean scrollable mobile / full-height desktop)
        <div className="relative w-full flex-1 min-h-0 bg-[#F5F5F0] flex flex-col">
          <Suspense
            fallback={
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 font-bold p-8">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-black text-slate-700">Loading Experiment Workspace...</span>
              </div>
            }
          >
            <ExperimentWorkspace
              experiment={activeExperiment}
              ageLevel={ageLevel}
              lang={lang}
              onFinishExperiment={(payload) => handleFinishExperiment(activeExperiment, payload)}
              onBack={handleBack}
            />
          </Suspense>
        </div>
      ) : null}

      {/* Dr. Nova Animated AI Mascot Guide (Hidden on mobile inside active experiments so it never overlaps controls) */}
      {currentLab !== null && (
        <div className={activeExperiment ? "hidden md:block" : ""}>
        </div>
      )}

      {/* Reward Completion Celebration Modal */}
      {recentReward && (
        <RewardModal
          badge={recentReward.badge}
          xpEarned={recentReward.xpEarned}
          starsEarned={recentReward.starsEarned}
          score={recentReward.score}
          lang={lang}
          onContinue={() => {
            setRecentReward(null);
            handleBack();
          }}
        />
      )}

      {/* Badges Drawer */}
      {showBadgesModal && (
        <BadgesDrawer
          unlockedBadgeIds={unlockedBadges}
          lang={lang}
          onClose={() => setShowBadgesModal(false)}
        />
      )}

      {/* Admin / Teacher Console Modal */}
      {showAdminModal && (
        <AdminLabsModal lang={lang} onClose={() => setShowAdminModal(false)} />
      )}
    </div>
  );
};

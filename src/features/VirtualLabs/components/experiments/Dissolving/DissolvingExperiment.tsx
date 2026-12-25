import React, { useState, useEffect } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import {
  SoluteType,
  ActivityMode,
  getSaturationLimit,
  getDissolutionSpeedFactor,
} from "./DissolvingEngine";
import { DISSOLVING_THEME } from "./DissolvingTheme";
import { DissolvingScene3D } from "./DissolvingScene3D";
import { DissolvingIntro } from "./DissolvingIntro";
import { DissolvingObservationBoard } from "./DissolvingObservationBoard";
import { DissolvingQuiz } from "./DissolvingQuiz";
import { DissolvingCompletion } from "./DissolvingCompletion";
import {
  Volume2,
  VolumeX,
  HelpCircle,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

interface DissolvingExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

export const DissolvingExperiment: React.FC<DissolvingExperimentProps> = ({
  lang,
  onComplete,
  onStepComplete,
}) => {
  // Stage management: intro -> experiment -> quiz -> completion
  const [stage, setStage] = useState<"intro" | "experiment" | "quiz" | "completion">("intro");

  // Activity mode (salt, sugar, stirring, temperature, saturation)
  const [activity, setActivity] = useState<ActivityMode>("salt");

  // Solute type (salt or sugar)
  const [solute, setSolute] = useState<SoluteType>("salt");

  // Water temperature (°C): 10, 25, 50
  const [temperatureC, setTemperatureC] = useState<number>(25);

  // Stirring status
  const [isStirring, setIsStirring] = useState<boolean>(false);

  // Number of scoops added (each scoop = 5g)
  const [scoopsAdded, setScoopsAdded] = useState<number>(0);

  // Dissolution progress (0 to 100%)
  const [dissolutionProgress, setDissolutionProgress] = useState<number>(0);

  // Microscopic view toggle
  const [isMicroscopic, setIsMicroscopic] = useState<boolean>(false);

  // Audio mute state
  const [isMuted, setIsMuted] = useState(sounds.getMuted());

  // Quiz score
  const [quizScore, setQuizScore] = useState<number>(0);

  // Saturation check
  const saturationLimitGrams = getSaturationLimit(solute, temperatureC);
  const totalGramsAdded = scoopsAdded * 5;
  const isSaturated = totalGramsAdded > saturationLimitGrams;

  // Active step description according to activity
  const activitySteps: Record<
    ActivityMode,
    { title: { en: string; te: string; hi: string }; instruction: { en: string; te: string; hi: string } }
  > = {
    salt: {
      title: { en: "Activity 1: Salt Dissolving & Ions", te: "కార్యకలాపం 1: ఉప్పు కరగడం & అయాన్లు", hi: "गतिविधि 1: नमक का घुलना और आयन" },
      instruction: {
        en: "Scoop table salt into the water beaker, click 'Stir Solution', then toggle 'View Microscopic Particles' to see Na+ and Cl- ions!",
        te: "నీటిలో ఉప్పు వేసి, 'Stir Solution' నొక్కండి. తర్వాత మైక్రోస్కోపిక్ వ్యూ ద్వారా అయాన్లను చూడండి!",
        hi: "बीकर में नमक डालें, 'Stir Solution' दबाएं और फिर Na+ और Cl- आयनों को देखने के लिए माइक्रोस्कोपिक व्यू खोलें!",
      },
    },
    sugar: {
      title: { en: "Activity 2: Sugar Dissolving as Molecules", te: "కార్యకలాపం 2: చక్కెర అణువులు", hi: "गतिविधि 2: चीनी के अणु" },
      instruction: {
        en: "Scoop sugar crystals into the beaker and stir. In microscopic view, notice sugar dissolves as intact whole sucrose molecules (not ions)!",
        te: "చక్కెర వేసి కలపండి. మైక్రోస్కోపిక్ వ్యూలో చక్కెర అయాన్లుగా కాకుండా పూర్తి అణువులుగా కలిసిపోవడాన్ని చూడండి!",
        hi: "बीकर में चीनी डालें और हिलाएं। देखें कि चीनी आयनों में नहीं, बल्कि पूरे अणुओं के रूप में घुलती है!",
      },
    },
    stirring: {
      title: { en: "Activity 3: Stirring Acceleration Challenge", te: "కార్యకలాపం 3: కలపడం వేగ పరీక్ష", hi: "गतिविधि 3: हिलाने से गति का परीक्षण" },
      instruction: {
        en: "Compare Beaker A (unstirred) with Beaker B (stirred). Stirring brings fresh water in contact with crystals to accelerate dissolving 2.5x!",
        te: "బీకర్ A మరియు బీకర్ B లను పోల్చండి. కలపడం వల్ల తాజా నీరు స్పటికాలతో తాకి కరిగే వేగం 2.5 రెట్లు పెరుగుతుంది!",
        hi: "बीकर A और बीकर B की तुलना करें। हिलाने से विलायक तेजी से प्रवाहित होता है और घुलने की गति 2.5 गुना बढ़ जाती है!",
      },
    },
    temperature: {
      title: { en: "Activity 4: Temperature Kinetics Challenge", te: "కార్యకలాపం 4: ఉష్ణోగ్రత ప్రభావం", hi: "गतिविधि 4: तापमान प्रभाव परीक्षण" },
      instruction: {
        en: "Switch temperature from Cold (10°C) to Warm (50°C). Observe how thermal kinetic energy speeds up particle movement!",
        te: "ఉష్ణోగ్రతను 10°C నుండి 50°C కు మార్చండి. వేడి వల్ల కణాలు ఎంత వేగంగా కదులుతాయో పరిశీలించండి!",
        hi: "तापमान 10°C से 50°C तक बदलें। देखें कि गर्मी के कारण कण कितनी तेजी से गति करते हैं!",
      },
    },
    saturation: {
      title: { en: "Activity 5: Saturated Solutions", te: "కార్యకలాపం 5: సంతృప్త ద్రావణాలు", hi: "गतिविधि 5: संतृप्त विलयन" },
      instruction: {
        en: "Add multiple scoops until reaching the saturation limit. When saturated, extra crystals stay undissolved at the bottom!",
        te: "సంతృప్త పరిమితి చేరేవరకు మరిన్ని చెంచాల ద్రావితాన్ని వేయండి. అదనపు స్పటికాలు అడుగున మిగిలిపోవడాన్ని చూడండి!",
        hi: "संतृप्ति सीमा तक पहुँचने के लिए चम्मच से बार-बार विलेय डालें। संतृप्त होने पर अतिरिक्त क्रिस्टल नीचे बिना घुले रह जाते हैं!",
      },
    },
  };

  // Gradual dissolution tick animation
  useEffect(() => {
    if (scoopsAdded === 0) {
      setDissolutionProgress(0);
      return;
    }

    const interval = setInterval(() => {
      setDissolutionProgress((prev) => {
        if (prev >= 100) return 100;
        const speedFactor = getDissolutionSpeedFactor(temperatureC, isStirring);
        const increment = isSaturated ? 0.3 * speedFactor : 1.2 * speedFactor;
        const next = Math.min(100, prev + increment);
        if (next === 100 && onStepComplete) {
          onStepComplete();
        }
        return next;
      });
    }, 150);

    return () => clearInterval(interval);
  }, [scoopsAdded, isStirring, temperatureC, isSaturated]);

  // Handlers
  const handleScoopComplete = () => {
    setScoopsAdded((s) => s + 1);
    setDissolutionProgress(10);
    sounds.playDropperDrop();
  };

  const handleToggleStir = () => {
    setIsStirring((s) => !s);
  };

  const handleToggleMicroscopic = () => {
    setIsMicroscopic((m) => !m);
  };

  const handleSelectActivity = (act: ActivityMode) => {
    setActivity(act);
    if (act === "salt") setSolute("salt");
    if (act === "sugar") setSolute("sugar");
    if (act === "temperature") setTemperatureC(50);
  };

  const handleResetBeaker = () => {
    setScoopsAdded(0);
    setDissolutionProgress(0);
    setIsStirring(false);
    sounds.playPop();
  };

  const handleFullReset = () => {
    setScoopsAdded(0);
    setDissolutionProgress(0);
    setIsStirring(false);
    setIsMicroscopic(false);
    setActivity("salt");
    setSolute("salt");
    setTemperatureC(25);
    setStage("experiment");
  };

  const handleToggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    sounds.setMuted(next);
  };

  // 1. Introduction Screen View
  if (stage === "intro") {
    return <DissolvingIntro lang={lang} onStart={() => setStage("experiment")} />;
  }

  // 2. Knowledge Quiz Modal View
  if (stage === "quiz") {
    return (
      <DissolvingQuiz
        lang={lang}
        onComplete={(finalScore) => {
          setQuizScore(finalScore);
          setStage("completion");
          if (onComplete) onComplete();
        }}
        onClose={() => setStage("experiment")}
      />
    );
  }

  // 3. Completion Celebration View
  if (stage === "completion") {
    return (
      <DissolvingCompletion
        score={quizScore}
        totalQuestions={5}
        xpEarned={100}
        starsEarned={3}
        lang={lang}
        onPlayAgain={handleFullReset}
        onReturnToLab={() => {
          if (onComplete) onComplete();
        }}
      />
    );
  }

  // 4. Main 3D Experiment Workspace View
  return (
    <div className="relative w-full h-auto lg:h-full flex flex-col justify-start lg:justify-between overflow-visible lg:overflow-hidden bg-slate-50/50">
      {/* Main 3D Canvas Area */}
      <div className="relative w-full h-auto lg:flex-1 lg:min-h-0 flex items-center justify-center overflow-hidden">
        <DissolvingScene3D
          activity={activity}
          solute={solute}
          temperatureC={temperatureC}
          isStirring={isStirring}
          dissolutionProgress={dissolutionProgress}
          isSaturated={isSaturated}
          scoopsAdded={scoopsAdded}
          isMicroscopic={isMicroscopic}
          onScoopComplete={handleScoopComplete}
          onToggleStir={handleToggleStir}
          onToggleMicroscopic={handleToggleMicroscopic}
        />
      </div>

      {/* Bottom Observation Board */}
      <div className="shrink-0 mx-2 mb-2">
        <DissolvingObservationBoard
          activity={activity}
          solute={solute}
          temperatureC={temperatureC}
          isStirring={isStirring}
          dissolutionProgress={dissolutionProgress}
          scoopsAdded={scoopsAdded}
          isSaturated={isSaturated}
          lang={lang}
          onSelectActivity={handleSelectActivity}
          onSetTemperature={setTemperatureC}
          onSelectSolute={setSolute}
          onResetBeaker={handleResetBeaker}
        />
      </div>
    </div>
  );
};

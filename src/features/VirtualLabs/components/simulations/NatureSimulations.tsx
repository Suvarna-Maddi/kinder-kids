import React, { useState } from "react";
import { sounds } from "../../utils/soundEffects";
import { LanguageCode } from "../../types";
import { Flower2, Compass } from "lucide-react";

interface SimProps {
  experimentId: string;
  lang: LanguageCode;
  onStepComplete?: () => void;
  onExperimentComplete?: () => void;
}

export const NatureSimulations: React.FC<SimProps> = ({
  experimentId,
  lang,
  onStepComplete,
  onExperimentComplete,
}) => {
  if (experimentId === "nat-butterfly-lifecycle") {
    return <ButterflyLifecycleSimulation lang={lang} onComplete={onExperimentComplete} />;
  }
  if (experimentId === "nat-animal-habitats") {
    return <AnimalHabitatsSimulation lang={lang} onComplete={onExperimentComplete} />;
  }
  return <div className="p-4 text-slate-700">Simulation loading...</div>;
};

// 1. BUTTERFLY METAMORPHOSIS SIMULATION
const ButterflyLifecycleSimulation: React.FC<{ lang: LanguageCode; onComplete?: () => void }> = ({
  lang,
  onComplete,
}) => {
  const [stageIndex, setStageIndex] = useState(0);
  const stages = [
    { title: "Stage 1: Egg on Milkweed Leaf", icon: "🥚", desc: "A tiny pearl egg waiting to hatch" },
    { title: "Stage 2: Munching Caterpillar (Larva)", icon: "🐛", desc: "Eats green leaves to grow 100x" },
    { title: "Stage 3: Protective Chrysalis (Pupa)", icon: "🏺", desc: "Tissues transform inside a jade shell" },
    { title: "Stage 4: Winged Monarch Butterfly", icon: "🦋", desc: "Spreads colorful wings and takes flight!" },
  ];

  const advance = () => {
    sounds.playPop();
    const next = (stageIndex + 1) % stages.length;
    setStageIndex(next);
    if (next === 3 && onComplete) {
      sounds.playSuccess();
      onComplete();
    }
  };

  const curr = stages[stageIndex];

  return (
    <div className="flex flex-col items-center justify-between w-full h-full p-4 sm:p-6 bg-white select-none">
      <div className="text-center">
        <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center justify-center gap-2">
          <Flower2 className="w-5 h-5 text-amber-500" />
          {lang === "te" ? "సీతాకోకచిలుక జీవిత చక్రం" : lang === "hi" ? "तितली का कायांतरण" : "Butterfly Metamorphosis"}
        </h3>
        <p className="text-xs text-slate-500 font-medium mt-0.5">Egg ➔ Caterpillar ➔ Chrysalis ➔ Adult Butterfly</p>
      </div>

      <div className="relative w-72 h-48 bg-white rounded-3xl border border-slate-200 p-4 flex flex-col items-center justify-center shadow-xl">
        <span className="text-6xl animate-bounce">{curr.icon}</span>
        <div className="mt-3 text-center">
          <div className="text-xs font-black text-slate-900">{curr.title}</div>
          <div className="text-[11px] text-slate-500 font-medium">{curr.desc}</div>
        </div>
      </div>

      <button
        onClick={advance}
        className="px-5 py-2.5 rounded-2xl text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md shadow-amber-200 cursor-pointer hover:scale-105"
      >
        Advance Metamorphosis Clock ➔
      </button>
    </div>
  );
};

// 2. ANIMAL HABITAT SIMULATION
const AnimalHabitatsSimulation: React.FC<{ lang: LanguageCode; onComplete?: () => void }> = ({
  lang,
  onComplete,
}) => {
  const [matched, setMatched] = useState<string[]>([]);

  const animals = [
    { id: "bear", name: "Polar Bear", biome: "Arctic Tundra", icon: "🐻‍❄️" },
    { id: "camel", name: "Dromedary Camel", biome: "Desert Dunes", icon: "🐫" },
    { id: "fish", name: "Clownfish", biome: "Coral Reef", icon: "🐠" },
  ];

  const matchAnimal = (id: string) => {
    sounds.playSuccess();
    const next = [...matched, id];
    setMatched(next);
    if (next.length === animals.length && onComplete) {
      onComplete();
    }
  };

  return (
    <div className="flex flex-col items-center justify-between w-full h-full p-4 sm:p-6 bg-white select-none">
      <div className="text-center">
        <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center justify-center gap-2">
          <Compass className="w-5 h-5 text-amber-500" />
          {lang === "te" ? "జంతువుల ఆవాసాలు" : lang === "hi" ? "प्राकृतिक आवास और जानवर" : "World Biome Matching"}
        </h3>
        <p className="text-xs text-slate-500 font-medium mt-0.5">Match creatures to their evolutionary home biomes</p>
      </div>

      <div className="flex flex-col gap-2 w-full max-w-sm">
        {animals.map((a) => {
          const isDone = matched.includes(a.id);
          return (
            <div
              key={a.id}
              className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                isDone
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : "bg-white border-slate-200 text-slate-700 shadow-xs"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{a.icon}</span>
                <div>
                  <div className="text-xs font-black text-slate-900">{a.name}</div>
                  <div className="text-[10px] text-slate-500 font-semibold">Target: {a.biome}</div>
                </div>
              </div>

              {!isDone ? (
                <button
                  onClick={() => matchAnimal(a.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer"
                >
                  Match Biome
                </button>
              ) : (
                <span className="text-xs font-black text-emerald-600">✓ Settled</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

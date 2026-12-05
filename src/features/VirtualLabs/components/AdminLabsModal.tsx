import React, { useState } from "react";
import { LABORATORIES } from "../data/labsData";
import { LanguageCode } from "../types";
import { sounds } from "../utils/soundEffects";
import { X, ShieldCheck, ToggleLeft, ToggleRight } from "lucide-react";

interface AdminLabsModalProps {
  lang: LanguageCode;
  onClose: () => void;
}

export const AdminLabsModal: React.FC<AdminLabsModalProps> = ({ lang, onClose }) => {
  const [activeTab, setActiveTab] = useState<"labs" | "analytics" | "config">("labs");
  const [availability, setAvailability] = useState<Record<string, boolean>>({
    chemistry: true,
    physics: true,
    biology: true,
    space: true,
    environment: true,
    math: true,
    nature: true,
  });

  const toggleLab = (cat: string) => {
    sounds.playPop();
    setAvailability((prev) => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 text-slate-800 max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-base font-black text-slate-900">
                Virtual Labs Teacher & Admin Console
              </h3>
              <p className="text-[11px] text-slate-500">
                Configure experiment curriculum, age tiers, quiz difficulty & student analytics
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sounds.playPop();
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <button
            onClick={() => setActiveTab("labs")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "labs" ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            Laboratory Management
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "analytics" ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            Student Learning Analytics
          </button>
          <button
            onClick={() => setActiveTab("config")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "config" ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            Curriculum Rules & XP
          </button>
        </div>

        {/* Tab 1: Labs & Experiments Management */}
        {activeTab === "labs" && (
          <div className="flex flex-col gap-3 overflow-y-auto pr-1">
            {LABORATORIES.map((lab) => {
              const isEnabled = availability[lab.id] !== false;
              return (
                <div
                  key={lab.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: lab.themeColor }}
                      />
                      <span className="text-xs font-black text-slate-900">
                        {lab.name.en} ({lab.experiments.length} Experiments)
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleLab(lab.id)}
                        className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer"
                      >
                        {isEnabled ? (
                          <>
                            <span className="text-[10px] text-emerald-600 font-bold">ACTIVE</span>
                            <ToggleRight className="w-5 h-5 text-emerald-600" />
                          </>
                        ) : (
                          <>
                            <span className="text-[10px] text-rose-500 font-bold">DISABLED</span>
                            <ToggleLeft className="w-5 h-5 text-rose-500" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {lab.experiments.map((exp) => (
                      <div
                        key={exp.id}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-700 font-medium flex items-center gap-1.5"
                      >
                        <span>{exp.title.en}</span>
                        <span className="text-blue-600 font-bold">+{exp.xpReward}XP</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Analytics Overview */}
        {activeTab === "analytics" && (
          <div className="flex flex-col gap-4 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 flex flex-col">
                <span className="text-[10px] text-blue-700 font-bold">Total Virtual Lab Sessions</span>
                <span className="text-xl font-black text-blue-900">1,482</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col">
                <span className="text-[10px] text-emerald-700 font-bold">Avg Quiz Accuracy</span>
                <span className="text-xl font-black text-emerald-900">92.4%</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col">
                <span className="text-[10px] text-amber-700 font-bold">Science Badges Awarded</span>
                <span className="text-xl font-black text-amber-900">3,610</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex flex-col gap-2">
              <span className="font-black text-slate-900">Top Engaged Topics</span>
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between">
                  <span>Electric Circuit Builder (Physics)</span>
                  <span className="font-bold text-blue-600">98% Completion</span>
                </div>
                <div className="flex justify-between">
                  <span>Volcano Acid-Base Effervescence (Chemistry)</span>
                  <span className="font-bold text-blue-600">96% Completion</span>
                </div>
                <div className="flex justify-between">
                  <span>Day & Night Earth Rotation (Space)</span>
                  <span className="font-bold text-blue-600">94% Completion</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Curriculum Config */}
        {activeTab === "config" && (
          <div className="flex flex-col gap-3 text-xs text-slate-700 overflow-y-auto">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-2">
              <span className="font-black text-slate-900">Default Age Level Distribution</span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Level 1: Ages 3-5 (Large interactive objects, voice guidance)
                <br />
                Level 2: Ages 6-8 (Guided experiments, cause & effect, quizzes)
                <br />
                Level 3: Ages 9-12 (Hypothesis testing, multi-parameter sliders)
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-2">
              <span className="font-black text-slate-900">Gamification Ratios</span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Beginner experiments award 150-180 XP + 3 Stars.
                <br />
                Intermediate experiments award 190-220 XP + 3 Stars.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Volume2,
  VolumeX,
  Award,
  Settings,
  ChevronLeft,
  ChevronDown,
  Star,
  Zap,
  Shield,
  Bell,
  LayoutDashboard,
  FlaskConical,
} from "lucide-react";
import { AgeLevel, LanguageCode, LabCategory } from "../types";
import { LABORATORIES } from "../data/labsData";
import { sounds } from "../utils/soundEffects";
import logo from "@/assets/logo.png";

interface HUDOverlayProps {
  currentLab: LabCategory | null;
  ageLevel: AgeLevel;
  lang: LanguageCode;
  isMuted: boolean;
  totalXp: number;
  totalStars: number;
  onSelectLab: (labId: LabCategory | null) => void;
  onSetAgeLevel: (level: AgeLevel) => void;
  onSetLang: (lang: LanguageCode) => void;
  onToggleMute: () => void;
  onOpenBadges: () => void;
  onOpenAdmin: () => void;
}

export const HUDOverlay: React.FC<HUDOverlayProps> = ({
  currentLab,
  ageLevel,
  lang,
  isMuted,
  totalXp,
  totalStars,
  onSelectLab,
  onSetAgeLevel,
  onSetLang,
  onToggleMute,
  onOpenBadges,
  onOpenAdmin,
}) => {
  const [showAgeMenu, setShowAgeMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const ageLabels: Record<AgeLevel, string> = {
    level1: "Age: 3 - 5",
    level2: "Age: 6 - 8",
    level3: "Age: 9 - 12",
  };

  return (
    <header className="absolute top-0 left-0 right-0 z-40 p-2 sm:p-3 pointer-events-none">
      <div className="w-full max-w-[99vw] mx-auto flex items-center justify-between gap-1.5 sm:gap-2 bg-white/90 backdrop-blur-md px-2.5 sm:px-4 py-1.5 rounded-full border border-white/80 shadow-lg shadow-sky-900/5 pointer-events-auto">
        {/* Left: Back Button + KinderKidsSpace Branding + Navigation Pills */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Back Button */}
          {currentLab ? (
            <button
              onClick={() => {
                sounds.playPop();
                onSelectLab(null);
              }}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-xs"
              title="Back to Discovery Center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <Link
              to="/dashboard"
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-xs"
              title="Return to Dashboard"
            >
              <ChevronLeft className="w-4 h-4" />
            </Link>
          )}

          {/* Logo Branding */}
          <Link to="/dashboard" className="flex items-center gap-1.5 pr-1">
            <img src={logo} alt="KinderKidsSpace" className="w-7 h-7 object-contain" />
            <span className="text-sm font-black text-slate-900 tracking-tight hidden sm:inline">
              KinderKidsSpace<sup className="text-[9px] text-blue-600 font-bold">®</sup>
            </span>
          </Link>

          {/* Dashboard Button */}
          <Link
            to="/dashboard"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 text-xs font-bold transition-all"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-slate-500" />
            <span>Dashboard</span>
          </Link>

          {/* 3D Virtual Labs Active Glowing Pill */}
          <button
            onClick={() => {
              sounds.playPop();
              onSelectLab(null);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-black shadow-md shadow-purple-300 hover:brightness-105 transition-all cursor-pointer"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>3D Virtual Labs</span>
          </button>
        </div>

        {/* Center: Gamification Stats */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* XP Pill */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-100 to-amber-200/80 border border-amber-300 text-amber-950 text-xs font-black shadow-xs">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{totalXp.toLocaleString()} XP</span>
          </div>

          {/* Stars Pill */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-yellow-100 to-yellow-200/80 border border-yellow-300 text-yellow-950 text-xs font-black shadow-xs">
            <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
            <span>{totalStars}</span>
          </div>

          {/* Level Pill */}
          <div className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-50 to-orange-100 border border-amber-300 text-amber-900 text-xs font-black shadow-xs">
            <Shield className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
            <span>Level 4</span>
          </div>
        </div>

        {/* Right: Age, Language, Sound, Notifications, Avatar */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Age Group Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                sounds.playPop();
                setShowAgeMenu(!showAgeMenu);
                setShowLangMenu(false);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer"
            >
              <span>{ageLabels[ageLevel]}</span>
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </button>

            {showAgeMenu && (
              <div className="absolute right-0 top-full mt-1.5 w-32 bg-white rounded-2xl border border-slate-200 shadow-xl p-1 flex flex-col gap-0.5 z-50 animate-in fade-in zoom-in-95">
                {(["level1", "level2", "level3"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => {
                      sounds.playPop();
                      onSetAgeLevel(lvl);
                      setShowAgeMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      ageLevel === lvl ? "bg-blue-600 text-white" : "hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    {ageLabels[lvl]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                sounds.playPop();
                setShowLangMenu(!showLangMenu);
                setShowAgeMenu(false);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer"
            >
              <span className="text-xs">🌐</span>
              <span className="uppercase">{lang}</span>
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </button>

            {showLangMenu && (
              <div className="absolute right-0 top-full mt-1.5 w-28 bg-white rounded-2xl border border-slate-200 shadow-xl p-1 flex flex-col gap-0.5 z-50 animate-in fade-in zoom-in-95">
                {[
                  { code: "en", label: "English" },
                  { code: "te", label: "తెలుగు (TE)" },
                  { code: "hi", label: "हिन्दी (HI)" },
                ].map((item) => (
                  <button
                    key={item.code}
                    onClick={() => {
                      sounds.playPop();
                      onSetLang(item.code as LanguageCode);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      lang === item.code ? "bg-purple-600 text-white" : "hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sound Toggle */}
          <button
            onClick={onToggleMute}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-xs"
            title={isMuted ? "Unmute Audio" : "Mute Audio"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-blue-600" />}
          </button>

          {/* Notification Bell with Badge 1 */}
          <button
            onClick={() => {
              sounds.playPop();
              onOpenBadges();
            }}
            className="relative w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-xs"
            title="Notifications & Badges"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center border-2 border-white shadow-xs">
              1
            </span>
          </button>

          {/* User Kid Profile Avatar */}
          <button
            onClick={() => {
              sounds.playPop();
              onOpenAdmin();
            }}
            className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-300 via-orange-400 to-rose-400 p-0.5 shadow-xs cursor-pointer hover:scale-105 transition-all"
            title="Student Profile & Settings"
          >
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-sm shadow-inner">
              🧒
            </div>
          </button>
        </div>
      </div>

      {/* Lab Overview Quick Sub-bar (Only when inside a laboratory overview or experiment) */}
      {currentLab !== null && (
        <div className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto py-1 scrollbar-none pointer-events-auto mt-1">
          {LABORATORIES.map((lab) => {
            const isActive = currentLab === lab.id;
            return (
              <button
                key={lab.id}
                onClick={() => {
                  sounds.playPop();
                  onSelectLab(lab.id);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 shadow-xs ${
                  isActive
                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200 scale-105"
                    : "bg-white/90 backdrop-blur-md border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: lab.themeColor }}
                />
                {lab.name[lang] || lab.name.en}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};

// components/VirtualLabsLanding.tsx
// Dual-Card Entry Landing Page inside the existing 3D Labs (/virtuallabs) route:
// Card 1: Existing 3D Labs (Continue Learning — preserves all existing 3D experiments)
// Card 2: Intermediate Labs (Class 11 & Class 12 Science Practicals — Physics, Chemistry, Botany, Zoology)

import React from "react";
import { motion } from "framer-motion";
import {
  Atom,
  FlaskConical,
  Microscope,
  GraduationCap,
  ArrowRight,
  Sparkles,
  BookOpenCheck,
  ShieldCheck,
  Compass,
} from "lucide-react";

interface VirtualLabsLandingProps {
  onEnterExisting3DLabs: () => void;
  onEnterIntermediateLabs: () => void;
  existingExperimentCount: number;
  intermediateBoardCount: number;
  intermediateExperimentCount: number;
}

const IntermediateLabIllustration: React.FC = () => (
  <svg
    viewBox="0 0 360 156"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-36 sm:h-40 rounded-2xl"
    aria-hidden="true"
  >
    <rect width="360" height="156" rx="18" fill="url(#interBg)" />
    {/* Subtle scientific grid */}
    <g stroke="#0F766E" strokeOpacity="0.08" strokeWidth="1">
      <line x1="0" y1="39" x2="360" y2="39" />
      <line x1="0" y1="78" x2="360" y2="78" />
      <line x1="0" y1="117" x2="360" y2="117" />
      <line x1="60" y1="0" x2="60" y2="156" />
      <line x1="120" y1="0" x2="120" y2="156" />
      <line x1="180" y1="0" x2="180" y2="156" />
      <line x1="240" y1="0" x2="240" y2="156" />
      <line x1="300" y1="0" x2="300" y2="156" />
    </g>

    {/* Lab Bench Line */}
    <rect x="20" y="126" width="320" height="10" rx="5" fill="#CBD5E1" />

    {/* 1. Titration Burette & Conical Flask (Chemistry) */}
    <rect x="44" y="22" width="4" height="104" rx="2" fill="#475569" />
    <rect x="48" y="34" width="28" height="4" rx="2" fill="#64748B" />
    <rect x="70" y="20" width="8" height="58" rx="3" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
    <rect x="71" y="42" width="6" height="34" fill="#A855F7" fillOpacity="0.45" />
    <path d="M68 88 L80 88 L92 124 L56 124 Z" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2" />
    <path d="M61 108 L87 108 L90 123 L58 123 Z" fill="#F472B6" fillOpacity="0.55" />
    <circle cx="74" cy="83" r="2.2" fill="#9333EA" />

    {/* 2. Optical Prism & Rainbow Ray (Physics) */}
    <line x1="110" y1="90" x2="156" y2="90" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
    <polygon points="174,56 202,124 146,124" fill="#E0F2FE" fillOpacity="0.72" stroke="#2563EB" strokeWidth="2" />
    <line x1="188" y1="90" x2="226" y2="78" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
    <line x1="188" y1="90" x2="228" y2="90" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" />
    <line x1="188" y1="90" x2="226" y2="102" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />

    {/* 3. Compound Microscope (Botany & Zoology) */}
    <rect x="262" y="116" width="54" height="10" rx="4" fill="#1E293B" />
    <path d="M300 116 C316 96, 314 66, 294 52" stroke="#334155" strokeWidth="6" strokeLinecap="round" fill="none" />
    <rect x="272" y="42" width="14" height="36" rx="4" transform="rotate(-14 272 42)" fill="#0F766E" />
    <rect x="266" y="88" width="32" height="5" rx="2.5" fill="#475569" />
    <circle cx="282" cy="84" r="4" fill="#10B981" />

    {/* Floating Equation & DNA Accent Pills */}
    <rect x="130" y="16" width="102" height="22" rx="11" fill="#FFFFFF" fillOpacity="0.92" stroke="#CBD5E1" />
    <text x="181" y="31" textAnchor="middle" fill="#1E293B" fontSize="10" fontWeight="700" fontFamily="monospace">
      1/f = 1/v − 1/u
    </text>

    <defs>
      <linearGradient id="interBg" x1="0" y1="0" x2="360" y2="156" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F0FDF4" />
        <stop offset="0.52" stopColor="#EFF6FF" />
        <stop offset="1" stopColor="#FEFCE8" />
      </linearGradient>
    </defs>
  </svg>
);

const Existing3DLabIllustration: React.FC = () => (
  <svg
    viewBox="0 0 360 156"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-36 sm:h-40 rounded-2xl"
    aria-hidden="true"
  >
    <rect width="360" height="156" rx="18" fill="url(#kidsBg)" />
    {/* Glowing 3D Discovery Dome */}
    <ellipse cx="180" cy="126" rx="118" ry="18" fill="#BAE6FD" fillOpacity="0.7" />
    <path d="M90 124 C90 54, 270 54, 270 124 Z" fill="#FFFFFF" fillOpacity="0.78" stroke="#38BDF8" strokeWidth="2.5" />
    {/* Orbiting Atom Rings */}
    <ellipse cx="180" cy="78" rx="44" ry="16" transform="rotate(-20 180 78)" stroke="#3B82F6" strokeWidth="2" />
    <ellipse cx="180" cy="78" rx="44" ry="16" transform="rotate(20 180 78)" stroke="#8B5CF6" strokeWidth="2" />
    <circle cx="180" cy="78" r="10" fill="#F59E0B" />
    {/* Colorful Test Tubes */}
    <rect x="46" y="72" width="14" height="48" rx="7" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2" />
    <rect x="48" y="92" width="10" height="26" rx="5" fill="#F43F5E" />
    <rect x="68" y="64" width="14" height="56" rx="7" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2" />
    <rect x="70" y="88" width="10" height="30" rx="5" fill="#10B981" />
    {/* Mini Volcano & Bulb on right */}
    <polygon points="296,120 314,78 332,120" fill="#92400E" />
    <circle cx="314" cy="72" r="8" fill="#F97316" />
    <circle cx="308" cy="62" r="4" fill="#FACC15" />
    <circle cx="321" cy="60" r="3.5" fill="#FDE047" />

    <defs>
      <linearGradient id="kidsBg" x1="0" y1="0" x2="360" y2="156" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EFF6FF" />
        <stop offset="0.55" stopColor="#F5F3FF" />
        <stop offset="1" stopColor="#FFFBEB" />
      </linearGradient>
    </defs>
  </svg>
);

export const VirtualLabsLanding: React.FC<VirtualLabsLandingProps> = ({
  onEnterExisting3DLabs,
  onEnterIntermediateLabs,
  existingExperimentCount,
  intermediateBoardCount,
  intermediateExperimentCount,
}) => {
  return (
    <div className="w-full h-full overflow-y-auto bg-gradient-to-b from-[#FAF8F4] via-white to-[#F3F7FB]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Clean Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto mb-7 sm:mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs text-xs font-extrabold text-slate-700 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>KinderKidsSpace Virtual Science Laboratories</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
            Choose Your Science Laboratory
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 font-medium">
            Explore playful 3D discovery labs for young learners or step into board-aligned Class 11 &amp; 12 Intermediate practical laboratories.
          </p>
        </motion.div>

        {/* Two Prominent Responsive Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-7 items-stretch">
          {/* CARD 1: EXISTING 3D LABS */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            whileHover={{ y: -4 }}
            className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all p-5 sm:p-7 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-black">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Foundational Discovery</span>
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {existingExperimentCount}+ Interactive 3D Experiments
                </span>
              </div>

              <Existing3DLabIllustration />

              <div>
                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                  Existing 3D Labs
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Continue exploring the 3D Science Discovery Center with hands-on Chemistry, Physics, Biology, Space, Environment, and Nature experiments.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["Chemistry", "Physics", "Biology", "Space", "Environment", "Nature"].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-bold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={onEnterExisting3DLabs}
              className="w-full py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-sm sm:text-base shadow-md shadow-blue-200/70 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
            >
              <Atom className="w-4 h-4" />
              <span>Continue Learning</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>

          {/* CARD 2: INTERMEDIATE LABS (CLASS 11 & 12) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            whileHover={{ y: -4 }}
            className="bg-white rounded-3xl border-2 border-emerald-200/90 shadow-sm hover:shadow-xl transition-all p-5 sm:p-7 flex flex-col justify-between gap-5 relative overflow-hidden"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Class 11 &amp; Class 12 Practicals</span>
                </span>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  {intermediateBoardCount} Boards • {intermediateExperimentCount} Master Practicals
                </span>
              </div>

              <IntermediateLabIllustration />

              <div>
                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                  Intermediate Labs
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Prepare for Class 11 &amp; 12 board practical examinations across Physics, Chemistry, Botany, and Zoology with structured theory, simulations, observation tables, calculators, and viva practice.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-bold">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-100">
                  <Atom className="w-3.5 h-3.5 shrink-0" />
                  <span>Physics</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
                  <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                  <span>Chemistry</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-green-50 text-green-800 border border-green-100">
                  <Microscope className="w-3.5 h-3.5 shrink-0" />
                  <span>Botany</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-pink-50 text-pink-800 border border-pink-100">
                  <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Zoology</span>
                </div>
              </div>
            </div>

            <button
              onClick={onEnterIntermediateLabs}
              className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm sm:text-base shadow-md shadow-emerald-200/70 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Explore Intermediate Labs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* Clean Reassurance Strip */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Reusable NCERT-Aligned Master Experiment Library
          </span>
          <span>•</span>
          <span>Board-Specific Curriculum Mapping (CBSE, ISC, TGBIE, BIEAP &amp; State Boards)</span>
          <span>•</span>
          <span>Progress Saved Automatically</span>
        </div>
      </div>
    </div>
  );
};

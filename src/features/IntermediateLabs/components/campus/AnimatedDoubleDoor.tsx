import React, { useRef, useState } from "react";
import gsap from "gsap";
import { sounds } from "../../../VirtualLabs/utils/soundEffects";

export interface AnimatedDoubleDoorProps {
  theme: "discovery" | "intermediate";
  enterLabel: string;
  onEnter: () => void;
}

export const AnimatedDoubleDoor: React.FC<AnimatedDoubleDoorProps> = ({
  theme,
  enterLabel,
  onEnter,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const interiorRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const [isOpening, setIsOpening] = useState(false);

  const isDiscovery = theme === "discovery";

  const handleMouseEnter = () => {
    if (isOpening) return;
    gsap.to(leftDoorRef.current, { rotateY: -12, duration: 0.35, ease: "power2.out", force3D: true });
    gsap.to(rightDoorRef.current, { rotateY: 12, duration: 0.35, ease: "power2.out", force3D: true });
  };

  const handleMouseLeave = () => {
    if (isOpening) return;
    gsap.to(leftDoorRef.current, { rotateY: 0, duration: 0.35, ease: "power2.out", force3D: true });
    gsap.to(rightDoorRef.current, { rotateY: 0, duration: 0.35, ease: "power2.out", force3D: true });
  };

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);

    try {
      sounds.playDoorSlide?.();
    } catch {
      // Ignore audio errors
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onEnter();
      },
    });

    // Fast, crisp 3D double-door swing + walk-in zoom with zero stall
    tl.to(
      leftDoorRef.current,
      { rotateY: -98, duration: 0.36, ease: "power2.out", force3D: true },
      0
    )
      .to(
        rightDoorRef.current,
        { rotateY: 98, duration: 0.36, ease: "power2.out", force3D: true },
        0
      )
      .to(
        interiorRef.current,
        { scale: 1.18, duration: 0.36, ease: "power2.out", force3D: true },
        0
      );
  };

  const buttonStyle = isDiscovery
    ? "bg-gradient-to-r from-[#1D4E9E] via-[#2563EB] to-[#1D4E9E] border-amber-200/80 shadow-[0_6px_18px_rgba(29,78,158,0.5)]"
    : "bg-gradient-to-r from-[#1E7E3E] via-[#16A34A] to-[#1E7E3E] border-amber-200/80 shadow-[0_6px_18px_rgba(30,126,62,0.5)]";

  const portalBg = isDiscovery
    ? "bg-gradient-to-b from-sky-100 via-white to-blue-100"
    : "bg-gradient-to-b from-emerald-100 via-white to-teal-100";

  const renderDoorPanel = (
    side: "left" | "right",
    ref: React.RefObject<HTMLDivElement | null>
  ) => {
    const isLeft = side === "left";
    return (
      <div
        ref={ref}
        style={{
          transformOrigin: isLeft ? "left center" : "right center",
          transformStyle: "preserve-3d",
          backfaceVisibility: "hidden",
        }}
        className={`relative w-1/2 h-full overflow-hidden will-change-transform ${
          isLeft
            ? "border-r-2 border-[#4A240B] shadow-[inset_-8px_0_16px_rgba(0,0,0,0.38)]"
            : "border-l border-[#4A240B] shadow-[inset_8px_0_16px_rgba(0,0,0,0.38)]"
        }`}
      >
        {/* Rich Layered Wood Surface */}
        <div
          className="absolute inset-0"
          style={{
            background: isLeft
              ? "linear-gradient(170deg, #CC7E3B 0%, #AC6023 48%, #844313 100%)"
              : "linear-gradient(190deg, #CC7E3B 0%, #AC6023 48%, #844313 100%)",
          }}
        />
        {/* Vertical Wood Grain */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent, transparent 8px, rgba(45,20,5,0.28) 8px, rgba(45,20,5,0.28) 9px)",
          }}
        />
        {/* Specular Wood Sheen */}
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            background: isLeft
              ? "linear-gradient(125deg, rgba(255,235,200,0.38) 0%, transparent 45%, rgba(0,0,0,0.18) 100%)"
              : "linear-gradient(235deg, rgba(255,235,200,0.38) 0%, transparent 45%, rgba(0,0,0,0.18) 100%)",
          }}
        />
        {/* Gold Outer Trim */}
        <div className="absolute inset-2 rounded-sm border border-amber-300/55 pointer-events-none" />

        {/* Upper & Lower Carved Wooden Panels */}
        <div className="absolute inset-x-3.5 top-3.5 h-[52%] rounded-md border-2 border-[#6E3610]/80 bg-black/5 shadow-[inset_0_3px_10px_rgba(0,0,0,0.35),0_1px_0_rgba(255,220,170,0.3)] pointer-events-none" />
        <div className="absolute inset-x-3.5 bottom-3.5 h-[30%] rounded-md border-2 border-[#6E3610]/80 bg-black/5 shadow-[inset_0_3px_10px_rgba(0,0,0,0.35),0_1px_0_rgba(255,220,170,0.3)] pointer-events-none" />

        {/* Brass Hinges */}
        <div className={`absolute top-8 w-2 h-6 rounded-sm bg-gradient-to-b from-amber-200 via-amber-400 to-amber-700 shadow ${isLeft ? "left-0.5" : "right-0.5"}`} />
        <div className={`absolute bottom-10 w-2 h-6 rounded-sm bg-gradient-to-b from-amber-200 via-amber-400 to-amber-700 shadow ${isLeft ? "left-0.5" : "right-0.5"}`} />

        {/* 3D Brass Door Handle + Backplate */}
        <div className={`absolute top-1/2 -translate-y-1/2 ${isLeft ? "right-2" : "left-2"}`}>
          <div className="w-3.5 h-16 rounded-full bg-gradient-to-b from-[#6E3610] to-[#4A240B] p-0.5 shadow-inner flex items-center justify-center">
            <div className="w-2 h-13 rounded-full bg-gradient-to-b from-amber-100 via-amber-400 to-amber-700 shadow-md border border-amber-100/70" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      onClick={handleOpen}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen();
        }
      }}
      aria-label={enterLabel}
      className={`relative w-full h-[240px] sm:h-[265px] overflow-hidden cursor-pointer select-none group/door focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${portalBg} shadow-[inset_0_4px_16px_rgba(0,0,0,0.2)]`}
      style={{ perspective: "1400px" }}
    >
      {/* Rich Interior Lab Room Preview revealed as doors swing open */}
      <div
        ref={interiorRef}
        className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden will-change-transform"
        style={{
          background: isDiscovery
            ? "radial-gradient(circle at 50% 42%, #ffffff 0%, #e0f2fe 48%, #c7d2fe 100%)"
            : "radial-gradient(circle at 50% 42%, #ffffff 0%, #d1fae5 48%, #99f6e4 100%)",
        }}
      >
        {/* Perspective room floor */}
        <div
          className="absolute bottom-0 inset-x-0 h-1/3 opacity-60"
          style={{
            background: isDiscovery
              ? "linear-gradient(180deg, rgba(148,163,184,0.12) 0%, rgba(148,163,184,0.32) 100%)"
              : "linear-gradient(180deg, rgba(16,185,129,0.10) 0%, rgba(13,148,136,0.28) 100%)",
          }}
        />
        {/* Miniature colorful lab doors / bays inside the room */}
        <div className="relative z-10 flex items-end justify-center gap-2 mb-3">
          {(isDiscovery
            ? ["#a855f7", "#06b6d4", "#22c55e", "#6366f1", "#f59e0b"]
            : ["#0284c7", "#7c3aed", "#16a34a", "#0d9488"]
          ).map((col, idx) => (
            <div
              key={idx}
              className="w-7 h-12 rounded-t-full border-2 border-white/80 shadow-sm opacity-90"
              style={{ backgroundColor: col }}
            />
          ))}
        </div>
        <span
          className={`relative z-10 text-[11px] font-black tracking-wide uppercase px-3 py-1 rounded-full bg-white/85 shadow-sm ${
            isDiscovery ? "text-blue-800" : "text-emerald-800"
          }`}
        >
          {isDiscovery ? "Entering 3D Labs..." : "Entering Practicals..."}
        </span>
      </div>

      {/* 3D Double Wooden Doors */}
      <div className="absolute inset-0 flex" style={{ transformStyle: "preserve-3d" }}>
        {renderDoorPanel("left", leftDoorRef)}
        {renderDoorPanel("right", rightDoorRef)}
      </div>

      {/* Pill CTA Button (hidden while doors are opening) */}
      {!isOpening && (
        <div className="pointer-events-none absolute bottom-4 inset-x-0 flex justify-center">
          <span
            className={`px-5 py-2 rounded-full text-xs sm:text-sm font-display font-bold text-white border transition-all duration-300 group-hover/door:scale-105 ${buttonStyle}`}
          >
            {enterLabel} →
          </span>
        </div>
      )}
    </div>
  );
};

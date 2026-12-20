import React, { useState } from "react";
import { Compass, Triangle, CheckCircle2 } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface AnglesTrianglesExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

export const AnglesTrianglesExperiment: React.FC<AnglesTrianglesExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const [tab, setTab] = useState<"angles" | "triangles">("angles");
  const [angleDeg, setAngleDeg] = useState<number>(60);

  // Triangle side lengths (cm)
  const [sideA, setSideA] = useState<number>(6);
  const [sideB, setSideB] = useState<number>(6);
  const [sideC, setSideC] = useState<number>(6);

  // Angle classification
  const angleType =
    angleDeg === 0 || angleDeg === 360
      ? "Full / Zero Angle"
      : angleDeg < 90
      ? "Acute Angle (< 90°)"
      : angleDeg === 90
      ? "Right Angle (= 90°)"
      : angleDeg < 180
      ? "Obtuse Angle (90°–180°)"
      : angleDeg === 180
      ? "Straight Angle (= 180°)"
      : "Reflex Angle (180°–360°)";

  // Triangle Inequality check + Law of Cosines interior angles
  const isValidTri = sideA + sideB > sideC && sideA + sideC > sideB && sideB + sideC > sideA;
  const calcAngle = (opp: number, adj1: number, adj2: number) => {
    const cosVal = Math.max(-1, Math.min(1, (adj1 * adj1 + adj2 * adj2 - opp * opp) / (2 * adj1 * adj2)));
    return (Math.acos(cosVal) * 180) / Math.PI;
  };
  const angA = isValidTri ? calcAngle(sideA, sideB, sideC) : 0;
  const angB = isValidTri ? calcAngle(sideB, sideA, sideC) : 0;
  const angC = isValidTri ? calcAngle(sideC, sideA, sideB) : 0;
  const triType = !isValidTri
    ? "Invalid Triangle (sum of any 2 sides must exceed the 3rd)"
    : sideA === sideB && sideB === sideC
    ? "Equilateral Triangle (All 3 sides & angles equal)"
    : sideA === sideB || sideB === sideC || sideA === sideC
    ? "Isosceles Triangle (2 equal sides & 2 equal angles)"
    : "Scalene Triangle (All 3 sides different)";

  // SVG coordinates for Angle Explorer
  const rad = (angleDeg * Math.PI) / 180;
  const cx = 180;
  const cy = 175;
  const r = 120;
  const endX = cx + Math.cos(-rad) * r;
  const endY = cy + Math.sin(-rad) * r;
  const largeArc = angleDeg > 180 ? 1 : 0;

  // SVG coordinates for Triangle Explorer (base = sideC along bottom)
  const scale = 22;
  const bx = 60;
  const by = 240;
  const cxTri = bx + sideC * scale;
  const cyTri = by;
  const axTri = bx + sideB * scale * Math.cos((angA * Math.PI) / 180);
  const ayTri = by - sideB * scale * Math.sin((angA * Math.PI) / 180);

  return (
    <div className="w-full h-full flex flex-col bg-[#fdfbf7] text-slate-900 overflow-hidden select-none">
      {/* TOP MODE SWITCHER */}
      <div className="shrink-0 px-4 py-2 bg-white border-b border-amber-200/70 flex items-center gap-2">
        <button
          onClick={() => setTab("angles")}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
            tab === "angles" ? "bg-amber-500 text-slate-950" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Compass className="w-3.5 h-3.5" /> 1. 360° Angle &amp; Protractor
        </button>
        <button
          onClick={() => {
            setTab("triangles");
            onStepComplete?.();
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
            tab === "triangles" ? "bg-amber-500 text-slate-950" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Triangle className="w-3.5 h-3.5" /> 2. Triangle Explorer (180° Proof)
        </button>
      </div>

      {/* MAIN TWO-COLUMN BODY */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT VISUALIZATION */}
        <div className="flex-1 min-h-[300px] flex items-center justify-center p-4">
          {tab === "angles" ? (
            <svg viewBox="0 0 360 350" className="w-full max-w-[380px] h-auto bg-white rounded-3xl border border-amber-200 shadow-sm">
              {/* Protractor outer circle & degree ticks */}
              <circle cx={cx} cy={cy} r={r} fill="#fdfbf7" stroke="#cbd5e1" strokeWidth="2" />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((d) => {
                const a = (-d * Math.PI) / 180;
                const x1 = cx + Math.cos(a) * (r - 8);
                const y1 = cy + Math.sin(a) * (r - 8);
                const x2 = cx + Math.cos(a) * r;
                const y2 = cy + Math.sin(a) * r;
                const tx = cx + Math.cos(a) * (r + 18);
                const ty = cy + Math.sin(a) * (r + 18);
                return (
                  <g key={d}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth="2" />
                    <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="700" fill="#475569">
                      {d}°
                    </text>
                  </g>
                );
              })}

              {/* Shaded Angle Sector */}
              {angleDeg > 0 && angleDeg < 360 && (
                <path
                  d={`M ${cx} ${cy} L ${cx + r} ${cy} A ${r} ${r} 0 ${largeArc} 0 ${endX} ${endY} Z`}
                  fill="rgba(245, 158, 11, 0.28)"
                  stroke="#ea580c"
                  strokeWidth="2.5"
                />
              )}
              {angleDeg === 360 && <circle cx={cx} cy={cy} r={r} fill="rgba(245, 158, 11, 0.28)" />}

              {/* Base Ray (0°) & Rotating Ray */}
              <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={endX} y2={endY} stroke="#ea580c" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx={cx} cy={cy} r="6" fill="#0f172a" />
            </svg>
          ) : (
            <svg viewBox="0 0 360 300" className="w-full max-w-[400px] h-auto bg-white rounded-3xl border border-amber-200 shadow-sm">
              {isValidTri ? (
                <>
                  <polygon
                    points={`${bx},${by} ${cxTri},${cyTri} ${axTri},${ayTri}`}
                    fill="rgba(14, 165, 233, 0.22)"
                    stroke="#0284c7"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  <text x={bx - 12} y={by + 18} fontSize="12" fontWeight="800" fill="#0f172a">
                    ∠A = {angA.toFixed(1)}°
                  </text>
                  <text x={cxTri - 28} y={cyTri + 18} fontSize="12" fontWeight="800" fill="#0f172a">
                    ∠B = {angB.toFixed(1)}°
                  </text>
                  <text x={axTri} y={Math.max(22, ayTri - 12)} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">
                    ∠C = {angC.toFixed(1)}°
                  </text>
                </>
              ) : (
                <text x="180" y="150" textAnchor="middle" fontSize="13" fontWeight="800" fill="#dc2626">
                  Adjust sides so any 2 sides &gt; 3rd side!
                </text>
              )}
            </svg>
          )}
        </div>

        {/* RIGHT CONTROLS & MATH PANEL */}
        <aside className="w-full lg:w-80 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-amber-200/70 p-4 overflow-y-auto space-y-4">
          {tab === "angles" ? (
            <>
              <div className="p-3.5 rounded-2xl bg-[#fdfbf7] border border-amber-200 space-y-2">
                <div className="text-2xl font-black text-amber-600 font-mono">{angleDeg}°</div>
                <div className="text-sm font-black text-slate-900">{angleType}</div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={angleDeg}
                  onChange={(e) => setAngleDeg(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-black uppercase text-slate-500">Quick Angle Presets</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { deg: 45, name: "45° Acute" },
                    { deg: 90, name: "90° Right" },
                    { deg: 135, name: "135° Obtuse" },
                    { deg: 180, name: "180° Straight" },
                    { deg: 270, name: "270° Reflex" },
                    { deg: 360, name: "360° Full" },
                  ].map((p) => (
                    <button
                      key={p.deg}
                      onClick={() => {
                        setAngleDeg(p.deg);
                        sounds.playClick?.();
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-1.5">
                <div className="text-xs font-black text-sky-900">{triType}</div>
                {isValidTri && (
                  <div className="text-xs font-mono font-black text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {angA.toFixed(1)}° + {angB.toFixed(1)}° + {angC.toFixed(1)}° = 180.0° ✓
                  </div>
                )}
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  { label: "Side a", val: sideA, set: setSideA },
                  { label: "Side b", val: sideB, set: setSideB },
                  { label: "Side c (Base)", val: sideC, set: setSideC },
                ].map((s) => (
                  <label key={s.label} className="block space-y-1">
                    <div className="flex justify-between font-extrabold">
                      <span>{s.label}</span>
                      <span className="font-mono">{s.val} cm</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={10}
                      step={1}
                      value={s.val}
                      onChange={(e) => {
                        s.set(Number(e.target.value));
                        onComplete?.();
                      }}
                      className="w-full accent-sky-600"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => {
                    setSideA(6); setSideB(6); setSideC(6); sounds.playPop?.();
                  }}
                  className="py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-bold cursor-pointer"
                >
                  Equilateral
                </button>
                <button
                  onClick={() => {
                    setSideA(7); setSideB(7); setSideC(5); sounds.playPop?.();
                  }}
                  className="py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-bold cursor-pointer"
                >
                  Isosceles
                </button>
                <button
                  onClick={() => {
                    setSideA(5); setSideB(7); setSideC(9); sounds.playPop?.();
                  }}
                  className="py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-bold cursor-pointer"
                >
                  Scalene
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

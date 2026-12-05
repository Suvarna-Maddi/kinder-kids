// experiments/VernierCallipers/ScaleVisualizer.tsx
// High-precision magnified SVG visualizer for Main Scale & Sliding Vernier Scale.
// Synced 1:1 with the scientific measurement engine; supports 10, 20, or 50 VSD,
// positive/negative zero error inspection, and strict hint-hiding in Independent Practice Mode.

import React, { useState } from "react";
import { Eye, EyeOff, ZoomIn, ZoomOut, Sparkles, Crosshair } from "lucide-react";
import {
  VernierInstrumentConfig,
  VernierReadingBreakdown,
  formatCm,
  formatSignedCm,
} from "./vernierEngine";

interface ScaleVisualizerProps {
  config: VernierInstrumentConfig;
  reading: VernierReadingBreakdown;
  showHints: boolean;
  isIndependentMode: boolean;
  onToggleHints?: () => void;
}

export const ScaleVisualizer: React.FC<ScaleVisualizerProps> = ({
  config,
  reading,
  showHints,
  isIndependentMode,
  onToggleHints,
}) => {
  const [zoomFactor, setZoomFactor] = useState<number>(1.25);

  const N = config.vernierDivisions;
  const msdMm = config.msdMm;
  const vsdMm = reading.vsdMm;

  // Vernier total physical span in mm = N * vsdMm = (N - 1) * msdMm
  const vernierTotalMm = N * vsdMm;

  // Center the zoomed window around the active Vernier scale
  const viewWidthPx = 760;
  const viewHeightPx = 186;
  const basePxPerMm = N >= 50 ? 11.5 : N >= 20 ? 22 : 34;
  const pxPerMm = basePxPerMm * zoomFactor;

  const visibleSpanMm = viewWidthPx / pxPerMm;
  const vernierStartMm = reading.observedMm;
  const vernierCenterMm = vernierStartMm + vernierTotalMm / 2;
  const windowMinMm = Math.max(-5, vernierCenterMm - visibleSpanMm / 2);
  const windowMaxMm = windowMinMm + visibleSpanMm;

  const mmToX = (mm: number) => (mm - windowMinMm) * pxPerMm;

  // Main scale ticks visible in window
  const minTick = Math.floor(windowMinMm / msdMm) - 1;
  const maxTick = Math.ceil(windowMaxMm / msdMm) + 1;

  const mainTicks: number[] = [];
  for (let i = minTick; i <= maxTick; i++) {
    if (i >= -3 && i <= config.maxRangeMm + 15) {
      mainTicks.push(i);
    }
  }

  const vernierZeroX = mmToX(vernierStartMm);
  const msrX = mmToX(reading.msrMm);
  const alignedX = mmToX(reading.alignedMainScaleMm);

  // In independent mode, NEVER reveal automatic measurement highlights or final readout
  const effectiveShowHints = showHints && !isIndependentMode;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-sky-400" />
          <span className="text-xs sm:text-sm font-black tracking-tight">
            Magnified Vernier Scale Reader (Parallax-Free View)
          </span>
          <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] font-bold text-sky-300">
            LC = {reading.leastCountCm} cm ({reading.leastCountMm} mm)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {!isIndependentMode && onToggleHints && (
            <button
              type="button"
              onClick={onToggleHints}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                effectiveShowHints
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {effectiveShowHints ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{effectiveShowHints ? "Hints On" : "Hints Off"}</span>
            </button>
          )}

          {isIndependentMode && (
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-bold">
              Independent Mode — Read Directly!
            </span>
          )}

          <button
            type="button"
            onClick={() => setZoomFactor((z) => Math.max(0.85, Number((z - 0.2).toFixed(2))))}
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            title="Zoom out scale"
            aria-label="Zoom out scale"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono font-bold text-slate-300 w-9 text-center">
            {Math.round(zoomFactor * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomFactor((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))))}
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            title="Zoom in scale"
            aria-label="Zoom in scale"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Magnified SVG Instrument Scale */}
      <div className="bg-slate-100/90 p-2 sm:p-3 overflow-x-auto">
        <svg
          viewBox={`0 0 ${viewWidthPx} ${viewHeightPx}`}
          className="w-full min-w-[540px] h-auto rounded-xl border border-slate-300 shadow-inner bg-slate-200"
          role="img"
          aria-label="Magnified Vernier Callipers main scale and vernier scale reading"
        >
          <defs>
            <linearGradient id="msSteel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="55%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
            <linearGradient id="vsSteel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="50%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>

          {/* MAIN SCALE BAR (Top Half: y = 14..94) */}
          <rect x="0" y="14" width={viewWidthPx} height="80" fill="url(#msSteel)" />
          <line x1="0" y1="94" x2={viewWidthPx} y2="94" stroke="#64748b" strokeWidth="1.5" />

          {/* Main Scale Label */}
          <text x="12" y="30" fontSize="10" fontWeight="800" fill="#475569" fontFamily="system-ui, sans-serif">
            MAIN SCALE (cm / mm)
          </text>

          {/* Main Scale Graduations */}
          {mainTicks.map((tick) => {
            const mm = tick * msdMm;
            const x = mmToX(mm);
            const isZero = tick === 0;
            const isCm = tick % 10 === 0;
            const isHalfCm = tick % 5 === 0 && !isCm;
            const tickLen = isCm ? 38 : isHalfCm ? 27 : 18;
            const isMsrTick = effectiveShowHints && Math.abs(mm - reading.msrMm) < 1e-4;
            const isAlignedTick =
              effectiveShowHints && Math.abs(mm - reading.alignedMainScaleMm) < 1e-4;

            return (
              <g key={`ms-${tick}`}>
                <line
                  x1={x}
                  y1={94}
                  x2={x}
                  y2={94 - tickLen}
                  stroke={
                    isAlignedTick
                      ? "#059669"
                      : isMsrTick
                      ? "#2563eb"
                      : isZero
                      ? "#0f172a"
                      : tick < 0
                      ? "#94a3b8"
                      : "#1e293b"
                  }
                  strokeWidth={isAlignedTick || isMsrTick ? 2.6 : isCm ? 1.9 : 1.25}
                />
                {isCm && tick >= 0 && (
                  <text
                    x={x}
                    y={48}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="800"
                    fill={isMsrTick ? "#1d4ed8" : "#0f172a"}
                    fontFamily="ui-monospace, monospace"
                  >
                    {tick / 10}
                  </text>
                )}
              </g>
            );
          })}

          {/* SLIDING VERNIER SCALE PLATE (Bottom Half: y = 95..164) */}
          <rect
            x={mmToX(vernierStartMm) - 18}
            y="95"
            width={vernierTotalMm * pxPerMm + 36}
            height="68"
            rx="6"
            fill="url(#vsSteel)"
            stroke="#475569"
            strokeWidth="1.5"
          />

          {/* Vernier Graduations (0..N) */}
          {Array.from({ length: N + 1 }, (_, i) => {
            const tickMm = vernierStartMm + i * vsdMm;
            const x = mmToX(tickMm);
            const isZero = i === 0;
            const isMajor = N <= 10 ? i % 5 === 0 : N <= 20 ? i % 5 === 0 : i % 10 === 0;
            const isSubLabel = N <= 10 ? true : N <= 20 ? i % 2 === 0 : i % 5 === 0;
            const tickLen = isZero || isMajor ? 32 : 20;
            const isCoinciding = effectiveShowHints && i === reading.coincidingDiv;

            return (
              <g key={`vs-${i}`}>
                <line
                  x1={x}
                  y1={95}
                  x2={x}
                  y2={95 + tickLen}
                  stroke={
                    isCoinciding
                      ? "#059669"
                      : isZero
                      ? "#0284c7"
                      : "#0f172a"
                  }
                  strokeWidth={isCoinciding ? 2.8 : isZero ? 2.4 : isMajor ? 1.7 : 1.15}
                />
                {isSubLabel && (
                  <text
                    x={x}
                    y={144}
                    textAnchor="middle"
                    fontSize={N >= 50 ? "9" : N >= 20 ? "10" : "11"}
                    fontWeight={isCoinciding || isZero ? "900" : "700"}
                    fill={isCoinciding ? "#047857" : isZero ? "#0369a1" : "#334155"}
                    fontFamily="ui-monospace, monospace"
                  >
                    {i}
                  </text>
                )}
              </g>
            );
          })}

          {/* Vernier Scale Plate Caption */}
          <text
            x={mmToX(vernierStartMm + vernierTotalMm / 2)}
            y={158}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="#475569"
            fontFamily="system-ui, sans-serif"
          >
            VERNIER SCALE ({N} DIVISIONS)
          </text>

          {/* GUIDED VISUAL OVERLAYS (Strictly Hidden in Independent Practice Mode) */}
          {effectiveShowHints && (
            <g>
              {/* MSR Marker Badge */}
              <line
                x1={msrX}
                y1={14}
                x2={msrX}
                y2={94}
                stroke="#2563eb"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <rect x={msrX - 30} y={1} width="60" height="16" rx="4" fill="#2563eb" />
              <text
                x={msrX}
                y={12}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="800"
                fill="#ffffff"
                fontFamily="system-ui, sans-serif"
              >
                MSR
              </text>

              {/* Vernier Zero Pointer Triangle */}
              <polygon
                points={`${vernierZeroX},95 ${vernierZeroX - 5},103 ${vernierZeroX + 5},103`}
                fill="#0284c7"
              />

              {/* Exact Coinciding Division Alignment Laser */}
              <line
                x1={alignedX}
                y1={16}
                x2={alignedX}
                y2={166}
                stroke="#10b981"
                strokeWidth="2.2"
                strokeDasharray="5 3"
              />
              <circle cx={alignedX} cy={94.5} r="5.5" fill="#10b981" fillOpacity="0.28" stroke="#059669" strokeWidth="2" />
              <rect x={alignedX - 42} y={167} width="84" height="17" rx="4" fill="#059669" />
              <text
                x={alignedX}
                y={179}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="800"
                fill="#ffffff"
                fontFamily="system-ui, sans-serif"
              >
                Aligns: Div #{reading.coincidingDiv}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Live Formula Breakdown Footer (Only shown when hints are ON & not Independent Mode) */}
      {effectiveShowHints ? (
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
          <div className="p-2 rounded-xl bg-blue-50 border border-blue-200/80">
            <div className="text-[10px] font-bold uppercase text-blue-600">MSR</div>
            <div className="text-sm font-black font-mono text-blue-900">
              {formatCm(reading.msrCm, reading.leastCountCm)} cm
            </div>
          </div>
          <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200/80">
            <div className="text-[10px] font-bold uppercase text-emerald-700">
              VSR ({reading.coincidingDiv} × LC)
            </div>
            <div className="text-sm font-black font-mono text-emerald-900">
              {formatCm(reading.vsrCm, reading.leastCountCm)} cm
            </div>
          </div>
          <div className="p-2 rounded-xl bg-slate-100 border border-slate-200">
            <div className="text-[10px] font-bold uppercase text-slate-600">Observed</div>
            <div className="text-sm font-black font-mono text-slate-900">
              {formatCm(reading.observedCm, reading.leastCountCm)} cm
            </div>
          </div>
          <div className="p-2 rounded-xl bg-amber-50 border border-amber-200/80">
            <div className="text-[10px] font-bold uppercase text-amber-700">Zero Corr.</div>
            <div className="text-sm font-black font-mono text-amber-900">
              {formatSignedCm(reading.zeroCorrectionCm, reading.leastCountCm)} cm
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 p-2 rounded-xl bg-indigo-600 text-white shadow-2xs">
            <div className="text-[10px] font-bold uppercase text-indigo-100">Corrected</div>
            <div className="text-sm font-black font-mono">
              {formatCm(reading.correctedCm, reading.leastCountCm)} cm
            </div>
          </div>
        </div>
      ) : (
        <div className="px-4 py-2.5 bg-amber-50/70 border-t border-amber-200/70 flex items-center gap-2 text-xs text-amber-900">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Manual Reading Active:</strong> Identify the Main Scale graduation immediately to the left of Vernier zero (<strong>MSR</strong>) and find the single Vernier mark aligned straight beneath a Main Scale mark (<strong>n</strong>).
          </span>
        </div>
      )}
    </div>
  );
};

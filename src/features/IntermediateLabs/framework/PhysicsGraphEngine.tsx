// framework/PhysicsGraphEngine.tsx
// Reusable, publication-grade SVG scientific graph plotter for NCERT Class 11 Physics Practicals.
// Supports straight-line best-fit (OLS regression), smooth physical curves, slope/x-intercept/y-intercept,
// R² goodness of fit, and optional target-value interpolation markers (e.g., Second's Pendulum T²=4).

import React, { useMemo } from "react";
import { TrendingUp, Info } from "lucide-react";

export interface GraphPoint {
  x: number;
  y: number;
  label?: string;
}

export interface LinearRegressionResult {
  slope: number;
  yIntercept: number;
  xIntercept: number | null;
  rSquared: number;
}

export interface PhysicsGraphSpec {
  id: string;
  title: string;
  xLabel: string;
  xUnit: string;
  yLabel: string;
  yUnit: string;
  mode: "linear" | "curve";
  points: GraphPoint[];
  includeOrigin?: boolean;
  highlightX?: { value: number; label: string };
  highlightY?: { value: number; label: string };
  interpretation?: (reg: LinearRegressionResult | null, pts: GraphPoint[]) => string;
}

export function computeLinearRegression(points: GraphPoint[]): LinearRegressionResult | null {
  if (points.length < 2) return null;
  const n = points.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
    sumXY += p.x * p.y;
    sumXX += p.x * p.x;
  }
  const denom = n * sumXX - sumX * sumX;
  if (Math.abs(denom) < 1e-12) return null;

  const slope = (n * sumXY - sumX * sumY) / denom;
  const yIntercept = (sumY - slope * sumX) / n;
  const xIntercept = Math.abs(slope) > 1e-12 ? -yIntercept / slope : null;

  const meanY = sumY / n;
  let ssTot = 0;
  let ssRes = 0;
  for (const p of points) {
    const pred = slope * p.x + yIntercept;
    ssTot += Math.pow(p.y - meanY, 2);
    ssRes += Math.pow(p.y - pred, 2);
  }
  const rSquared = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 1;

  return { slope, yIntercept, xIntercept, rSquared };
}

function niceNumber(val: number): string {
  if (Math.abs(val) < 1e-9) return "0";
  if (Math.abs(val) >= 1000 || Math.abs(val) < 0.01) return val.toExponential(2);
  if (Math.abs(val) >= 100) return val.toFixed(1);
  if (Math.abs(val) >= 10) return val.toFixed(2);
  return val.toFixed(3);
}

export const PhysicsGraphCard: React.FC<{ spec: PhysicsGraphSpec }> = ({ spec }) => {
  const sortedPts = useMemo(
    () => [...spec.points].sort((a, b) => a.x - b.x),
    [spec.points]
  );

  const reg = useMemo(
    () => (spec.mode === "linear" ? computeLinearRegression(sortedPts) : null),
    [spec.mode, sortedPts]
  );

  const W = 560;
  const H = 310;
  const padL = 68;
  const padR = 26;
  const padT = 24;
  const padB = 52;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  if (sortedPts.length < 2) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center space-y-2">
        <div className="flex items-center justify-center gap-2 text-sm font-black text-slate-800">
          <TrendingUp className="w-4 h-4 text-blue-600" />
          <span>{spec.title}</span>
        </div>
        <p className="text-xs text-slate-500">
          Record at least <strong>2 observations</strong> in the Virtual Laboratory to plot this NCERT graph dynamically.
        </p>
      </div>
    );
  }

  // Domain bounds
  let minX = Math.min(...sortedPts.map((p) => p.x));
  let maxX = Math.max(...sortedPts.map((p) => p.x));
  let minY = Math.min(...sortedPts.map((p) => p.y));
  let maxY = Math.max(...sortedPts.map((p) => p.y));

  if (spec.includeOrigin) {
    minX = Math.min(0, minX);
    minY = Math.min(0, minY);
  }
  if (reg && reg.xIntercept !== null && reg.xIntercept < 0 && Math.abs(reg.xIntercept) < (maxX - minX) * 1.5) {
    minX = Math.min(minX, reg.xIntercept * 1.15);
  }
  if (spec.highlightX) {
    minX = Math.min(minX, spec.highlightX.value);
    maxX = Math.max(maxX, spec.highlightX.value);
  }
  if (spec.highlightY) {
    minY = Math.min(minY, spec.highlightY.value);
    maxY = Math.max(maxY, spec.highlightY.value);
  }

  const spanX = Math.max(1e-6, maxX - minX);
  const spanY = Math.max(1e-6, maxY - minY);
  minX -= spanX * 0.08;
  maxX += spanX * 0.1;
  minY -= spanY * 0.08;
  maxY += spanY * 0.12;

  const toSvgX = (x: number) => padL + ((x - minX) / (maxX - minX)) * plotW;
  const toSvgY = (y: number) => padT + plotH - ((y - minY) / (maxY - minY)) * plotH;

  const xTicks = Array.from({ length: 6 }, (_, i) => minX + (i / 5) * (maxX - minX));
  const yTicks = Array.from({ length: 6 }, (_, i) => minY + (i / 5) * (maxY - minY));

  // Best-fit line endpoints
  let lineEl: React.ReactNode = null;
  if (spec.mode === "linear" && reg) {
    const x1 = minX;
    const y1 = reg.slope * x1 + reg.yIntercept;
    const x2 = maxX;
    const y2 = reg.slope * x2 + reg.yIntercept;
    lineEl = (
      <line
        x1={toSvgX(x1)}
        y1={toSvgY(y1)}
        x2={toSvgX(x2)}
        y2={toSvgY(y2)}
        stroke="#2563eb"
        strokeWidth="2.4"
        clipPath={`url(#clip-${spec.id})`}
      />
    );
  } else {
    const pathD = sortedPts
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${toSvgX(p.x).toFixed(1)} ${toSvgY(p.y).toFixed(1)}`)
      .join(" ");
    lineEl = (
      <path
        d={pathD}
        fill="none"
        stroke="#0284c7"
        strokeWidth="2.4"
        strokeLinejoin="round"
        clipPath={`url(#clip-${spec.id})`}
      />
    );
  }

  const zeroX = minX <= 0 && maxX >= 0 ? toSvgX(0) : null;
  const zeroY = minY <= 0 && maxY >= 0 ? toSvgY(0) : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-black text-slate-900">{spec.title}</h3>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-[10px] font-black text-blue-700">
          {spec.mode === "linear" ? "Linear Best-Fit (OLS)" : "Smooth Curve"} • {sortedPts.length} pts
        </span>
      </div>

      <div className="p-3 bg-white overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full min-w-[440px] h-auto"
          role="img"
          aria-label={spec.title}
        >
          <defs>
            <clipPath id={`clip-${spec.id}`}>
              <rect x={padL} y={padT} width={plotW} height={plotH} />
            </clipPath>
          </defs>

          {/* Scientific Graph Paper Background */}
          <rect x={padL} y={padT} width={plotW} height={plotH} fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />

          {/* Gridlines */}
          {xTicks.map((t, i) => (
            <g key={`xg-${i}`}>
              <line x1={toSvgX(t)} y1={padT} x2={toSvgX(t)} y2={padT + plotH} stroke="#e2e8f0" strokeWidth="1" />
              <text x={toSvgX(t)} y={padT + plotH + 16} textAnchor="middle" fontSize="10" fill="#475569" fontFamily="ui-monospace, monospace">
                {niceNumber(t)}
              </text>
            </g>
          ))}
          {yTicks.map((t, i) => (
            <g key={`yg-${i}`}>
              <line x1={padL} y1={toSvgY(t)} x2={padL + plotW} y2={toSvgY(t)} stroke="#e2e8f0" strokeWidth="1" />
              <text x={padL - 8} y={toSvgY(t) + 3.5} textAnchor="end" fontSize="10" fill="#475569" fontFamily="ui-monospace, monospace">
                {niceNumber(t)}
              </text>
            </g>
          ))}

          {/* Origin Axes if visible inside domain */}
          {zeroX !== null && (
            <line x1={zeroX} y1={padT} x2={zeroX} y2={padT + plotH} stroke="#475569" strokeWidth="1.4" strokeDasharray="3 3" />
          )}
          {zeroY !== null && (
            <line x1={padL} y1={zeroY} x2={padL + plotW} y2={zeroY} stroke="#475569" strokeWidth="1.4" strokeDasharray="3 3" />
          )}

          {/* Best-fit Line or Curve */}
          {lineEl}

          {/* Optional Target Highlight Marker (e.g., Second's Pendulum T²=4 s²) */}
          {spec.highlightY && reg && Math.abs(reg.slope) > 1e-9 && (
            (() => {
              const targetX = (spec.highlightY.value - reg.yIntercept) / reg.slope;
              if (targetX < minX || targetX > maxX) return null;
              const sx = toSvgX(targetX);
              const sy = toSvgY(spec.highlightY.value);
              return (
                <g>
                  <line x1={padL} y1={sy} x2={sx} y2={sy} stroke="#10b981" strokeWidth="1.6" strokeDasharray="5 3" />
                  <line x1={sx} y1={sy} x2={sx} y2={padT + plotH} stroke="#10b981" strokeWidth="1.6" strokeDasharray="5 3" />
                  <circle cx={sx} cy={sy} r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                  <text x={sx + 6} y={sy - 6} fontSize="10" fontWeight="800" fill="#047857">
                    {spec.highlightY.label}: {niceNumber(targetX)} {spec.xUnit}
                  </text>
                </g>
              );
            })()
          )}

          {/* Data Points */}
          {sortedPts.map((p, idx) => (
            <g key={`pt-${idx}`}>
              <circle
                cx={toSvgX(p.x)}
                cy={toSvgY(p.y)}
                r="4.5"
                fill="#1d4ed8"
                stroke="#ffffff"
                strokeWidth="1.8"
              />
            </g>
          ))}

          {/* Axis Labels */}
          <text
            x={padL + plotW / 2}
            y={H - 10}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            fill="#0f172a"
            fontFamily="system-ui, sans-serif"
          >
            {spec.xLabel} ({spec.xUnit}) →
          </text>
          <text
            x={16}
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            fill="#0f172a"
            fontFamily="system-ui, sans-serif"
            transform={`rotate(-90 16 ${padT + plotH / 2})`}
          >
            {spec.yLabel} ({spec.yUnit}) →
          </text>
        </svg>
      </div>

      {/* Regression Stats & Scientific Interpretation */}
      <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 space-y-2">
        {reg && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-xs">
            <div className="p-2 rounded-xl bg-white border border-slate-200">
              <div className="font-sans text-[10px] font-bold text-slate-400 uppercase">Slope (Δy/Δx)</div>
              <div className="font-black text-blue-700">{niceNumber(reg.slope)}</div>
            </div>
            <div className="p-2 rounded-xl bg-white border border-slate-200">
              <div className="font-sans text-[10px] font-bold text-slate-400 uppercase">Y-Intercept</div>
              <div className="font-black text-slate-800">{niceNumber(reg.yIntercept)}</div>
            </div>
            <div className="p-2 rounded-xl bg-white border border-slate-200">
              <div className="font-sans text-[10px] font-bold text-slate-400 uppercase">X-Intercept</div>
              <div className="font-black text-indigo-700">
                {reg.xIntercept !== null ? niceNumber(reg.xIntercept) : "—"}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-white border border-slate-200">
              <div className="font-sans text-[10px] font-bold text-slate-400 uppercase">Linearity R²</div>
              <div className="font-black text-emerald-700">{reg.rSquared.toFixed(4)}</div>
            </div>
          </div>
        )}
        {spec.interpretation && (
          <div className="flex items-start gap-2 text-xs text-slate-700">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>{spec.interpretation(reg, sortedPts)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

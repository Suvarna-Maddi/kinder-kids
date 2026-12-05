// experiments/physics12/components/AnalogMeterGauge.tsx
// Crisp laboratory moving-needle SVG dial for Galvanometer (-30..0..+30),
// Ammeter, Milliammeter, Microammeter, and Voltmeter readings.

import React from "react";

interface AnalogMeterGaugeProps {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  centerZero?: boolean;
  highlightNull?: boolean;
}

export const AnalogMeterGauge: React.FC<AnalogMeterGaugeProps> = ({
  label,
  unit,
  value,
  min,
  max,
  centerZero = false,
  highlightNull = false,
}) => {
  const clamped = Math.max(min, Math.min(max, value));
  const frac = (clamped - min) / Math.max(1e-6, max - min);
  // Sweep from -65 deg (left) to +65 deg (right)
  const angleDeg = -65 + frac * 130;
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  const cx = 100;
  const cy = 96;
  const needleLen = 68;
  const nx = cx + needleLen * Math.cos(angleRad);
  const ny = cy + needleLen * Math.sin(angleRad);

  return (
    <div
      className={`p-2.5 rounded-xl border text-center transition-colors ${
        highlightNull
          ? "bg-emerald-50 border-emerald-400"
          : "bg-slate-50 border-slate-200"
      }`}
    >
      <svg viewBox="0 0 200 116" className="w-full max-w-[180px] mx-auto h-auto">
        <path
          d="M 26 92 A 76 76 0 0 1 174 92"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {centerZero && (
          <line x1="100" y1="15" x2="100" y2="30" stroke="#059669" strokeWidth="3" />
        )}
        {Array.from({ length: 11 }, (_, i) => {
          const a = ((-65 + i * 13 - 90) * Math.PI) / 180;
          const x1 = cx + 68 * Math.cos(a);
          const y1 = cy + 68 * Math.sin(a);
          const x2 = cx + 78 * Math.cos(a);
          const y2 = cy + 78 * Math.sin(a);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#475569" strokeWidth={i % 5 === 0 ? 2 : 1.1} />;
        })}
        <text x="24" y="108" fontSize="9" fontWeight="800" fill="#64748b">{min}</text>
        {centerZero && (
          <text x="100" y="42" textAnchor="middle" fontSize="10" fontWeight="900" fill="#047857">0</text>
        )}
        <text x="176" y="108" textAnchor="end" fontSize="9" fontWeight="800" fill="#64748b">{max}</text>
        {/* Moving Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke={highlightNull ? "#059669" : "#dc2626"}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="5.5" fill="#1e293b" />
      </svg>
      <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">{label}</div>
      <div className="text-sm font-mono font-black text-slate-900">
        {value.toFixed(Math.abs(max - min) <= 5 ? 2 : 1)} {unit}
      </div>
    </div>
  );
};

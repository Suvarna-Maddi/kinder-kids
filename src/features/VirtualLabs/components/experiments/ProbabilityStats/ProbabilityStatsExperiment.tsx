import React, { useState } from "react";
import { Dices, Coins, Disc, RotateCcw } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface ProbabilityStatsExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type TrialTool = "die" | "coin" | "spinner";

const TOOL_OUTCOMES: Record<TrialTool, { label: string; color: string }[]> = {
  coin: [
    { label: "Heads", color: "#f59e0b" },
    { label: "Tails", color: "#0284c7" },
  ],
  die: [
    { label: "1", color: "#ef4444" },
    { label: "2", color: "#f97316" },
    { label: "3", color: "#eab308" },
    { label: "4", color: "#22c55e" },
    { label: "5", color: "#0284c7" },
    { label: "6", color: "#7c3aed" },
  ],
  spinner: [
    { label: "Red", color: "#ef4444" },
    { label: "Blue", color: "#0284c7" },
    { label: "Green", color: "#16a34a" },
    { label: "Yellow", color: "#eab308" },
  ],
};

export const ProbabilityStatsExperiment: React.FC<ProbabilityStatsExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const [tool, setTool] = useState<TrialTool>("die");
  const [counts, setCounts] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const [lastResult, setLastResult] = useState<string>("Click a button below to run trials!");

  const outcomes = TOOL_OUTCOMES[tool];
  const totalTrials = counts.reduce((a, b) => a + b, 0);
  const theoreticalPct = (100 / outcomes.length).toFixed(1);

  const handleSwitchTool = (next: TrialTool) => {
    setTool(next);
    setCounts(new Array(TOOL_OUTCOMES[next].length).fill(0));
    setLastResult("Ready to run trials!");
    sounds.playClick?.();
  };

  const runTrials = (n: number) => {
    const nextCounts = [...counts];
    let lastIdx = 0;
    for (let i = 0; i < n; i++) {
      lastIdx = Math.floor(Math.random() * outcomes.length);
      nextCounts[lastIdx]++;
    }
    setCounts(nextCounts);
    setLastResult(
      n === 1 ? `Result: ${outcomes[lastIdx].label}` : `Completed ${n} trials! Last: ${outcomes[lastIdx].label}`
    );
    sounds.playPop?.();
    onStepComplete?.();
    if (totalTrials + n >= 100) onComplete?.();
  };

  const evenCount = tool === "die" ? counts[1] + counts[3] + counts[5] : 0;
  const maxCount = Math.max(1, ...counts);

  return (
    <div className="w-full h-full flex flex-col bg-[#fdfbf7] text-slate-900 overflow-hidden select-none">
      {/* TOP TOOL SWITCHER */}
      <div className="shrink-0 px-4 py-2 bg-white border-b border-amber-200/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "die", label: "6-Sided Die", icon: Dices },
              { id: "coin", label: "Coin Toss", icon: Coins },
              { id: "spinner", label: "4-Color Spinner", icon: Disc },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => handleSwitchTool(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                  tool === t.id ? "bg-amber-500 text-slate-950" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => handleSwitchTool(tool)}
          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Data
        </button>
      </div>

      {/* MAIN TWO-COLUMN AREA */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden p-4 gap-4">
        {/* LEFT: Dynamic Bar Chart + Action Controls */}
        <div className="flex-1 bg-white rounded-2xl border border-amber-200/80 p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-black uppercase text-slate-500">
                Experimental Frequency Bar Chart
              </div>
              <div className="text-sm font-black text-slate-900">{lastResult}</div>
            </div>
            <div className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
              Total Trials: {totalTrials}
            </div>
          </div>

          {/* Live Dynamic Bar Chart */}
          <div className="flex-1 min-h-[180px] flex items-end justify-around gap-3 pt-6 pb-2 border-b border-slate-200">
            {outcomes.map((o, i) => {
              const cnt = counts[i] || 0;
              const pct = totalTrials > 0 ? ((cnt / totalTrials) * 100).toFixed(1) : "0.0";
              const barH = totalTrials > 0 ? Math.max(8, (cnt / maxCount) * 100) : 4;
              return (
                <div key={o.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-mono font-black text-slate-700">
                    {cnt} ({pct}%)
                  </span>
                  <div
                    className="w-full max-w-[54px] rounded-t-xl transition-all duration-300"
                    style={{ height: `${barH}%`, backgroundColor: o.color }}
                  />
                  <span className="text-xs font-black text-slate-800">{o.label}</span>
                </div>
              );
            })}
          </div>

          {/* Trial Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => runTrials(1)}
              className="flex-1 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold cursor-pointer"
            >
              Run 1 Trial
            </button>
            <button
              onClick={() => runTrials(10)}
              className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold cursor-pointer"
            >
              Run 10 Trials
            </button>
            <button
              onClick={() => runTrials(100)}
              className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
            >
              Run 100 Trials ⚡
            </button>
          </div>
        </div>

        {/* RIGHT: Frequency Table & Theoretical vs Experimental Comparison */}
        <aside className="w-full lg:w-80 shrink-0 bg-white rounded-2xl border border-amber-200/80 p-4 overflow-y-auto space-y-3">
          <div className="text-xs font-black uppercase tracking-wider text-slate-500">
            Theoretical vs. Experimental Probability
          </div>

          <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs space-y-1">
            <div>
              <strong>Theoretical P(each):</strong> 1/{outcomes.length} = <strong>{theoreticalPct}%</strong>
            </div>
            {tool === "die" && (
              <div>
                <strong>P(Even Number 2, 4, 6):</strong> Theoretical <strong>50.0%</strong> · Experimental{" "}
                <strong>{totalTrials > 0 ? ((evenCount / totalTrials) * 100).toFixed(1) : "0.0"}%</strong>
              </div>
            )}
          </div>

          <table className="w-full text-xs text-left border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-100 font-extrabold">
              <tr>
                <th className="px-2.5 py-1.5">Outcome</th>
                <th className="px-2.5 py-1.5">Count</th>
                <th className="px-2.5 py-1.5">Exp %</th>
                <th className="px-2.5 py-1.5">Theory %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {outcomes.map((o, i) => (
                <tr key={o.label}>
                  <td className="px-2.5 py-1.5 font-sans font-bold">{o.label}</td>
                  <td className="px-2.5 py-1.5">{counts[i]}</td>
                  <td className="px-2.5 py-1.5 font-bold">
                    {totalTrials > 0 ? ((counts[i] / totalTrials) * 100).toFixed(1) : "0.0"}%
                  </td>
                  <td className="px-2.5 py-1.5 text-slate-500">{theoreticalPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="text-[11px] text-slate-600 leading-relaxed">
            <strong>Law of Large Numbers:</strong> Click <strong>Run 100 Trials</strong> several times and watch the experimental percentages get closer and closer to the theoretical probability!
          </p>
        </aside>
      </div>
    </div>
  );
};

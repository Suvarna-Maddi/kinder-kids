import React, { useEffect, useRef, useState } from "react";
import { Plus, Trash2, RotateCcw, ZoomIn, ZoomOut, Eye, EyeOff, AlertCircle } from "lucide-react";
import { evaluateExpression, findRootsInRange, validateExpression } from "./mathEvaluator";
import { sounds } from "../../../utils/soundEffects";

interface GraphFunction {
  id: string;
  expr: string;
  color: string;
  visible: boolean;
}

interface GraphPlotterPanelProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

const PALETTE = ["#ea580c", "#2563eb", "#16a34a", "#7c3aed", "#e11d48", "#0891b2"];

const PRESETS = [
  { label: "Linear", expr: "2x + 3" },
  { label: "Quadratic", expr: "x^2" },
  { label: "Cubic", expr: "x^3 - 3x" },
  { label: "sin(x)", expr: "sin(x)" },
  { label: "cos(x)", expr: "cos(x)" },
  { label: "tan(x)", expr: "tan(x)" },
];

export const GraphPlotterPanel: React.FC<GraphPlotterPanelProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [functions, setFunctions] = useState<GraphFunction[]>([
    { id: "fn-1", expr: "2x + 3", color: "#ea580c", visible: true },
    { id: "fn-2", expr: "x^2", color: "#2563eb", visible: true },
  ]);
  const [inputExpr, setInputExpr] = useState<string>("sin(x)");
  const [inputError, setInputError] = useState<string | null>(null);

  // Viewport: center (cx, cy) in math coords, scale = pixels per math unit
  const [view, setView] = useState({ cx: 0, cy: 0, scale: 42 });
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);

  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origCx: number; origCy: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origCx: 0,
    origCy: 0,
  });

  const handleAddFunction = (exprOverride?: string) => {
    const raw = (exprOverride ?? inputExpr).trim();
    const check = validateExpression(raw);
    if (!check.valid) {
      setInputError(check.error || "Invalid equation");
      return;
    }
    setInputError(null);
    const nextColor = PALETTE[functions.length % PALETTE.length];
    setFunctions((prev) => [
      ...prev,
      { id: `fn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, expr: raw, color: nextColor, visible: true },
    ]);
    if (!exprOverride) setInputExpr("");
    sounds.playPop?.();
    onStepComplete?.();
    if (functions.length >= 2) onComplete?.();
  };

  const handleResetView = () => {
    setView({ cx: 0, cy: 0, scale: 42 });
    sounds.playPop?.();
  };

  const handleResetAll = () => {
    setFunctions([{ id: "fn-1", expr: "2x + 3", color: "#ea580c", visible: true }]);
    setView({ cx: 0, cy: 0, scale: 42 });
    setInputError(null);
    sounds.playPop?.();
  };

  // Render high-DPI 2D mathematical graph
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const draw = () => {
      const rect = wrap.getBoundingClientRect();
      const width = Math.max(280, Math.floor(rect.width));
      const height = Math.max(240, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);

      // Background
      ctx.fillStyle = "#fdfbf7";
      ctx.fillRect(0, 0, width, height);

      const { cx, cy, scale } = view;
      const toScreenX = (mx: number) => width / 2 + (mx - cx) * scale;
      const toScreenY = (my: number) => height / 2 - (my - cy) * scale;
      const toMathX = (sx: number) => cx + (sx - width / 2) / scale;

      const xMin = toMathX(0);
      const xMax = toMathX(width);
      const yMin = cy - height / 2 / scale;
      const yMax = cy + height / 2 / scale;

      // Dynamic grid step (1, 2, 5, 10, 0.5, etc.)
      const rawStep = 65 / scale;
      const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
      const norm = rawStep / mag;
      const step = norm < 1.5 ? mag : norm < 3.5 ? 2 * mag : norm < 7.5 ? 5 * mag : 10 * mag;

      // Minor & Major Grid Lines
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const firstX = Math.floor(xMin / step) * step;
      for (let gx = firstX; gx <= xMax; gx += step) {
        const sx = toScreenX(gx);
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, height);
      }
      const firstY = Math.floor(yMin / step) * step;
      for (let gy = firstY; gy <= yMax; gy += step) {
        const sy = toScreenY(gy);
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
      }
      ctx.stroke();

      // Main X & Y Axes
      const originX = toScreenX(0);
      const originY = toScreenY(0);

      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (originY >= 0 && originY <= height) {
        ctx.moveTo(0, originY);
        ctx.lineTo(width, originY);
      }
      if (originX >= 0 && originX <= width) {
        ctx.moveTo(originX, 0);
        ctx.lineTo(originX, height);
      }
      ctx.stroke();

      // Axis Tick Labels
      ctx.fillStyle = "#475569";
      ctx.font = "bold 11px ui-monospace, SFMono-Regular, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const labelY = Math.min(Math.max(originY + 6, 6), height - 18);
      for (let gx = firstX; gx <= xMax; gx += step) {
        if (Math.abs(gx) < 1e-9) continue;
        const sx = toScreenX(gx);
        if (sx > 18 && sx < width - 18) {
          ctx.fillText(Number(gx.toFixed(2)).toString(), sx, labelY);
        }
      }

      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      const labelX = Math.min(Math.max(originX - 6, 32), width - 6);
      for (let gy = firstY; gy <= yMax; gy += step) {
        if (Math.abs(gy) < 1e-9) continue;
        const sy = toScreenY(gy);
        if (sy > 14 && sy < height - 14) {
          ctx.fillText(Number(gy.toFixed(2)).toString(), labelX, sy);
        }
      }

      // Axis Arrows / Names
      ctx.fillStyle = "#dc2626";
      ctx.font = "900 12px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("+X", width - 8, Math.min(Math.max(originY - 14, 14), height - 14));
      ctx.fillStyle = "#16a34a";
      ctx.textAlign = "left";
      ctx.fillText("+Y", Math.min(Math.max(originX + 8, 8), width - 28), 14);

      // Plot each visible function with discontinuity / asymptote detection
      const samples = Math.min(width * 2, 1200);
      functions.forEach((fn) => {
        if (!fn.visible) return;
        ctx.strokeStyle = fn.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();

        let penDown = false;
        let prevSy = 0;

        for (let i = 0; i <= samples; i++) {
          const sx = (i / samples) * width;
          const mx = toMathX(sx);
          const { value } = evaluateExpression(fn.expr, mx);

          if (value === null || !Number.isFinite(value)) {
            penDown = false;
            continue;
          }

          const sy = toScreenY(value);
          // Break path across vertical asymptotes (e.g. tan(x), 1/x)
          if (penDown && Math.abs(sy - prevSy) > height * 0.75) {
            penDown = false;
          }

          if (sy < -height * 2 || sy > height * 3) {
            penDown = false;
            continue;
          }

          if (!penDown) {
            ctx.moveTo(sx, sy);
            penDown = true;
          } else {
            ctx.lineTo(sx, sy);
          }
          prevSy = sy;
        }
        ctx.stroke();
      });

      // Hover Crosshair + Curve Point Snaps
      if (hoverPos) {
        const sx = toScreenX(hoverPos.x);
        const sy = toScreenY(hoverPos.y);

        ctx.save();
        ctx.strokeStyle = "rgba(15, 23, 42, 0.25)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, height);
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
        ctx.stroke();
        ctx.restore();

        // Highlight f(hoverX) on each visible curve
        functions.forEach((fn) => {
          if (!fn.visible) return;
          const { value } = evaluateExpression(fn.expr, hoverPos.x);
          if (value !== null && Number.isFinite(value)) {
            const csy = toScreenY(value);
            if (csy >= 0 && csy <= height) {
              ctx.fillStyle = fn.color;
              ctx.beginPath();
              ctx.arc(sx, csy, 4.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
          }
        });
      }
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [functions, view, hoverPos]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origCx: view.cx,
      origCy: view.cy,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (dragRef.current.active) {
      const dx = (e.clientX - dragRef.current.startX) / view.scale;
      const dy = (e.clientY - dragRef.current.startY) / view.scale;
      setView((v) => ({
        ...v,
        cx: dragRef.current.origCx - dx,
        cy: dragRef.current.origCy + dy,
      }));
    }

    const mx = view.cx + (sx - rect.width / 2) / view.scale;
    const my = view.cy - (sy - rect.height / 2) / view.scale;
    setHoverPos({ x: mx, y: my });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    setView((v) => ({
      ...v,
      scale: Math.min(220, Math.max(12, v.scale * factor)),
    }));
  };

  // Compute mathematical properties for the first visible function
  const primaryFn = functions.find((f) => f.visible);
  const yIntercept = primaryFn ? evaluateExpression(primaryFn.expr, 0).value : null;
  const roots = primaryFn ? findRootsInRange(primaryFn.expr, view.cx - 8, view.cx + 8) : [];

  return (
    <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
      {/* LEFT: Interactive 2D Graph Canvas */}
      <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col bg-[#fdfbf7] overflow-hidden">
        <div ref={wrapRef} className="flex-1 min-h-[260px] relative overflow-hidden">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              dragRef.current.active = false;
              setHoverPos(null);
            }}
            onWheel={handleWheel}
            className="w-full h-full cursor-crosshair touch-none"
          />
          {/* Zoom & Reset Controls */}
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 backdrop-blur-xs border border-amber-200 rounded-xl p-1 shadow-xs">
            <button
              onClick={() => setView((v) => ({ ...v, scale: Math.min(220, v.scale * 1.25) }))}
              className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-700 cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView((v) => ({ ...v, scale: Math.max(12, v.scale * 0.8) }))}
              className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-700 cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetView}
              className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-700 cursor-pointer"
              title="Reset View"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Coordinate & Curve Readout Bar */}
        <div className="shrink-0 px-4 py-2 bg-white border-t border-amber-200/70 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="font-mono text-slate-700">
            {hoverPos
              ? `Cursor: (${hoverPos.x.toFixed(2)}, ${hoverPos.y.toFixed(2)})`
              : "Hover over graph to inspect coordinates · Drag to pan · Scroll to zoom"}
          </span>
          {hoverPos && primaryFn && (
            <span className="font-mono font-black" style={{ color: primaryFn.color }}>
              f({hoverPos.x.toFixed(2)}) ={" "}
              {(() => {
                const v = evaluateExpression(primaryFn.expr, hoverPos.x).value;
                return v !== null ? v.toFixed(2) : "undefined";
              })()}
            </span>
          )}
        </div>
      </div>

      {/* RIGHT: Equation Input, Presets, Active Curves & Properties */}
      <aside className="w-full lg:w-80 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-amber-200/70 p-4 overflow-y-auto space-y-3.5">
        <div>
          <h3 className="text-sm font-black text-slate-900">2D Graph Plotter</h3>
          <p className="text-[11px] text-slate-500">
            Enter linear, quadratic, cubic, or trig equations (e.g. <code>2x + 3</code>, <code>x^2</code>, <code>sin(x)</code>).
          </p>
        </div>

        {/* Equation Input */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <div className="flex-1 flex items-center bg-[#fdfbf7] border border-amber-300 rounded-xl px-2.5 py-1.5">
              <span className="text-xs font-mono font-black text-amber-700 mr-1.5">y =</span>
              <input
                type="text"
                value={inputExpr}
                onChange={(e) => {
                  setInputExpr(e.target.value);
                  setInputError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddFunction();
                }}
                placeholder="2x + 3, x^2, sin(x)..."
                className="w-full bg-transparent text-xs font-mono font-bold text-slate-900 focus:outline-none"
              />
            </div>
            <button
              onClick={() => handleAddFunction()}
              className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Plot
            </button>
          </div>
          {inputError && (
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{inputError}</span>
            </div>
          )}
        </div>

        {/* Quick Presets */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-black uppercase text-slate-500">Quick Functions</span>
          <div className="grid grid-cols-3 gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.expr}
                onClick={() => handleAddFunction(p.expr)}
                className="px-2 py-1.5 rounded-xl bg-[#fdfbf7] hover:bg-amber-50 border border-amber-200 text-[11px] font-bold text-slate-800 cursor-pointer text-center"
              >
                <div className="font-mono font-black text-amber-800">{p.expr}</div>
                <div className="text-[9px] text-slate-500">{p.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Active Plotted Functions */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase text-slate-500">
              Plotted Equations ({functions.length})
            </span>
            <button
              onClick={handleResetAll}
              className="text-[10px] font-bold text-slate-500 hover:text-rose-600 flex items-center gap-0.5 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {functions.map((fn) => (
              <div
                key={fn.id}
                className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs font-mono font-bold"
              >
                <span className="flex items-center gap-2 truncate">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: fn.color }} />
                  <span className={fn.visible ? "text-slate-900" : "text-slate-400 line-through"}>
                    y = {fn.expr}
                  </span>
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() =>
                      setFunctions((prev) =>
                        prev.map((f) => (f.id === fn.id ? { ...f, visible: !f.visible } : f))
                      )
                    }
                    className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                    title={fn.visible ? "Hide" : "Show"}
                  >
                    {fn.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => setFunctions((prev) => prev.filter((f) => f.id !== fn.id))}
                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mathematical Analysis for Primary Curve */}
        {primaryFn && (
          <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-1 text-xs">
            <div className="font-black text-sky-900">
              Properties of <span className="font-mono">y = {primaryFn.expr}</span>
            </div>
            <div className="text-[11px] text-sky-800">
              <strong>y-intercept (x = 0):</strong>{" "}
              <span className="font-mono">
                {yIntercept !== null ? `(0, ${yIntercept.toFixed(2)})` : "Undefined"}
              </span>
            </div>
            <div className="text-[11px] text-sky-800">
              <strong>Roots in view (y = 0):</strong>{" "}
              <span className="font-mono">
                {roots.length > 0 ? roots.map((r) => `x = ${r}`).join(", ") : "None in range"}
              </span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

/**
 * UKG Mathematics — Chapter 9: Time and Calendar
 * Interactive Analogue Clock (1–12 o'clock), Daily Routine, 7 Days, 12 Months & Real Monthly Calendar
 * with 4 strictly separated sections + pre-game gate + per-game persistence.
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  Compass,
  Sparkles,
  Gamepad2,
  Trophy,
  CheckCircle2,
  RotateCcw,
  Play,
  Sun,
  Moon,
  Sunset,
  CloudSun,
} from "lucide-react";
import { playClick, playSuccess, playError, playPop } from "@/lib/sounds";
import { speakNursery } from "../nursery3d/nurseryVoiceScripts";
import { LkgMyStarsPanel } from "../lkg3d/LkgMyStarsPanel";
import {
  getCompletedGameIdsForChapter,
  recordGameCompletion,
  calculateChapterStars,
} from "../mathProgress";
import type { ChapterDefinition } from "../types";

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";
type DiscoverTab = "parts" | "routine" | "clock" | "days" | "months" | "calendar";

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS_OF_YEAR = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Accurate Interactive Analogue Clock (Minute hand points to 12 for o'clock; Hour hand points to `hour`) */
const InteractiveAnalogueClock: React.FC<{
  hour: number; // 1 to 12
  onSelectHour?: (h: number) => void;
}> = ({ hour, onSelectHour }) => {
  const hourAngle = ((hour % 12) * 30 - 90) * (Math.PI / 180);
  const hx = 100 + Math.cos(hourAngle) * 44;
  const hy = 100 + Math.sin(hourAngle) * 44;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="0 0 200 200" className="w-52 h-52 sm:w-60 sm:h-60 drop-shadow-sm select-none">
        <circle cx="100" cy="100" r="94" fill="#fff7ed" stroke="#f97316" strokeWidth="8" />
        <circle cx="100" cy="100" r="84" fill="#ffffff" stroke="#fed7aa" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => {
          const n = i + 1;
          const ang = (n * 30 - 90) * (Math.PI / 180);
          const nx = 100 + Math.cos(ang) * 68;
          const ny = 100 + Math.sin(ang) * 68;
          return (
            <g
              key={n}
              onClick={() => onSelectHour && onSelectHour(n)}
              className={onSelectHour ? "cursor-pointer" : ""}
            >
              <circle
                cx={nx}
                cy={ny}
                r="13"
                fill={hour === n ? "#f97316" : "transparent"}
              />
              <text
                x={nx}
                y={ny + 5}
                textAnchor="middle"
                fontSize="14"
                fontWeight="900"
                fill={hour === n ? "#ffffff" : "#0f172a"}
              >
                {n}
              </text>
            </g>
          );
        })}
        {/* Long Minute Hand pointing strictly to 12 (o'clock) */}
        <line x1="100" y1="100" x2="100" y2="36" stroke="#2563eb" strokeWidth="4.5" strokeLinecap="round" />
        {/* Short Thick Hour Hand */}
        <line x1="100" y1="100" x2={hx} y2={hy} stroke="#ea580c" strokeWidth="7.5" strokeLinecap="round" />
        <circle cx="100" cy="100" r="6" fill="#0f172a" />
      </svg>

      <div className="px-4 py-1.5 rounded-full bg-orange-100 border border-orange-300 font-black text-orange-950 text-base">
        {hour}:00 • {hour} o&apos;clock
      </div>
    </div>
  );
};

/** Real Aligned Monthly Calendar (January — starts on Thursday, 31 days) */
const SimpleMonthCalendar: React.FC<{
  selectedDate: number;
  onSelectDate?: (d: number) => void;
}> = ({ selectedDate, onSelectDate }) => {
  const offset = 4; // Starts on Thursday
  const daysInMonth = 31;
  return (
    <div className="bg-orange-50/70 rounded-2xl border border-orange-200 p-3 max-w-md mx-auto">
      <p className="text-center font-black text-orange-900 mb-2">January</p>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-black text-orange-700 mb-1">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: offset }, (_, i) => (
          <div key={`e-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const d = i + 1;
          const active = d === selectedDate;
          return (
            <button
              key={d}
              onClick={() => onSelectDate && onSelectDate(d)}
              className={`py-1.5 rounded-lg text-xs font-black transition ${
                active
                  ? "bg-orange-600 text-white shadow scale-105"
                  : "bg-white text-slate-800 hover:bg-orange-100 border border-orange-100"
              }`}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const PLAYTIME_GAMES = [
  { id: "ukg9-g1-clock", title: "1. Clock Time Adventure", objective: "Set the analogue clock to 7 o'clock!", howTo: "Tap number 7 on the clock face so the short hour hand points to 7!" },
  { id: "ukg9-g2-routine", title: "2. Daily Routine Puzzle", objective: "Arrange the daily routine in order from Morning to Night!", howTo: "Tap Wake Up, then Go to School, then Play, then Sleep!" },
  { id: "ukg9-g3-sun", title: "3. Wake Up the Sun", objective: "Which activity happens in the MORNING?", howTo: "Choose the morning activity!" },
  { id: "ukg9-g4-days-train", title: "4. Day of the Week Train", objective: "Couple the train carriages in order: Monday → Thursday!", howTo: "Tap Monday, Tuesday, Wednesday, then Thursday!" },
  { id: "ukg9-g5-missing-day", title: "5. Missing Day Mystery", objective: "Find the missing day: Wednesday, ___, Friday!", howTo: "Tap the day that comes between Wednesday and Friday!" },
  { id: "ukg9-g6-months", title: "6. Month Balloon Pop", objective: "Pop the balloon showing the 8th month: August!", howTo: "Find August and pop it!" },
  { id: "ukg9-g7-calendar", title: "7. Calendar Detective", objective: "Find and tap Date 15 on the January calendar!", howTo: "Look at the calendar and tap 15!" },
  { id: "ukg9-g8-yesterday", title: "8. Yesterday & Tomorrow", objective: "If Today is Wednesday, what day is TOMORROW?", howTo: "Tap the day that comes right after Wednesday!" },
  { id: "ukg9-g9-daynight", title: "9. Day & Night Sorting", objective: "When do we see stars in the sky and go to sleep?", howTo: "Choose Morning, Afternoon, Evening, or Night!" },
  { id: "ukg9-g10-story", title: "10. Time & Calendar Story", objective: "School starts at 9 o'clock! Set the clock to 9 o'clock.", howTo: "Tap number 9 on the clock!" },
] as const;

export const UkgCh9TimeCalendarPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("clock");
  const [discHour, setDiscHour] = useState(3);
  const [discDate, setDiscDate] = useState(12);
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state
  const [plIdx, setPlIdx] = useState(0);
  const [plHour, setPlHour] = useState(1);
  const [plOrder, setPlOrder] = useState<string[]>([]);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");

  // Playtime state
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [gHour, setGHour] = useState(12);
  const [gOrder, setGOrder] = useState<string[]>([]);
  const [gDate, setGDate] = useState(1);

  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const savedChapterRef = useRef(false);

  const activeGame = PLAYTIME_GAMES[activeGameIdx];

  const markGameComplete = useCallback(
    (gameId: string) => {
      setCompletedGames((prev) => new Set(prev).add(gameId));
      const total = Math.max(1, correctCount + incorrectCount + 1);
      const pct = Math.round(((correctCount + 1) / total) * 100);
      recordGameCompletion({
        classId: "ukg",
        chapterId: chapter.id,
        gameId,
        scorePct: pct,
        correctAnswers: correctCount + 1,
        incorrectAnswers: incorrectCount,
        totalGamesInChapter: PLAYTIME_GAMES.length,
      });
      playPop();
    },
    [chapter.id, correctCount, incorrectCount]
  );

  useEffect(() => {
    if (section === "playtime") {
      setGameStarted(false);
      setGameFeedback("");
      setGHour(12);
      setGOrder([]);
      setGDate(1);
      speakNursery(`${activeGame.title.replace(/^\d+\.\s*/, "")}. ${activeGame.objective}`);
    }
  }, [section, activeGameIdx]);

  useEffect(() => {
    if (section === "my_stars" && !savedChapterRef.current && (completedGames.size > 0 || plCompleted.size > 0)) {
      savedChapterRef.current = true;
      const total = Math.max(1, correctCount + incorrectCount);
      onCompleteChapter(Math.round((correctCount / total) * 100));
    }
  }, [section, completedGames.size, plCompleted.size, correctCount, incorrectCount, onCompleteChapter]);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => { playClick(); onBack(); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-orange-200 text-orange-800 font-semibold shadow-sm hover:bg-orange-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-orange-600">UKG Mathematics • Chapter 9</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Time and Calendar</h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
          {completedGames.size}/10 Games Completed
        </span>
      </div>

      {/* 4-Section Nav */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {(
          [
            { id: "discover", label: "Discover", icon: <Compass className="w-4 h-4" /> },
            { id: "play_learn", label: "Play & Learn", icon: <Sparkles className="w-4 h-4" /> },
            { id: "playtime", label: "Playtime", icon: <Gamepad2 className="w-4 h-4" /> },
            { id: "my_stars", label: "My Stars", icon: <Trophy className="w-4 h-4" /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => { playClick(); setSection(tab.id); }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl font-bold text-sm transition border-2 ${
              section === tab.id ? "bg-orange-600 text-white border-orange-600 shadow-md" : "bg-white text-slate-700 border-slate-200 hover:border-orange-300"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── SECTION A: DISCOVER ─────────────────────────────────────────── */}
      {section === "discover" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-orange-100 shadow-sm p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "parts", label: "1. Parts of Day" },
                { id: "routine", label: "2. Daily Routine" },
                { id: "clock", label: "3. O'Clock (1–12)" },
                { id: "days", label: "4. 7 Days" },
                { id: "months", label: "5. 12 Months" },
                { id: "calendar", label: "6. Calendar" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => { playClick(); setDiscoverTab(t.id); setDiscoverExplored(true); }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  discoverTab === t.id ? "bg-orange-600 text-white shadow" : "bg-orange-50 text-orange-800 hover:bg-orange-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {discoverTab === "parts" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { name: "Morning", desc: "Sun rises • Wake up & breakfast", icon: <Sun className="w-7 h-7 text-amber-500" /> },
                { name: "Afternoon", desc: "Sun is high • Lunch & study", icon: <CloudSun className="w-7 h-7 text-sky-500" /> },
                { name: "Evening", desc: "Sun sets • Playtime & snacks", icon: <Sunset className="w-7 h-7 text-orange-500" /> },
                { name: "Night", desc: "Moon & stars • Dinner & sleep", icon: <Moon className="w-7 h-7 text-indigo-600" /> },
              ].map((p) => (
                <button
                  key={p.name}
                  onClick={() => speakNursery(`${p.name}. ${p.desc}.`)}
                  className="p-4 rounded-2xl bg-orange-50 hover:bg-orange-100 border border-orange-200 flex flex-col items-center text-center gap-2"
                >
                  {p.icon}
                  <p className="font-black text-slate-900">{p.name}</p>
                  <p className="text-xs font-medium text-slate-600">{p.desc}</p>
                </button>
              ))}
            </div>
          )}

          {discoverTab === "routine" && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {[
                { step: "1. Wake Up", time: "7:00 AM" },
                { step: "2. Go to School", time: "9:00 AM" },
                { step: "3. Eat Lunch", time: "1:00 PM" },
                { step: "4. Playtime", time: "5:00 PM" },
                { step: "5. Sleep", time: "9:00 PM" },
              ].map((r) => (
                <button
                  key={r.step}
                  onClick={() => speakNursery(`${r.step} at ${r.time}.`)}
                  className="p-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-center"
                >
                  <p className="font-black text-sm text-slate-900">{r.step}</p>
                  <p className="text-xs font-bold text-orange-700 mt-1">{r.time}</p>
                </button>
              ))}
            </div>
          )}

          {discoverTab === "clock" && (
            <div className="flex flex-col items-center gap-3">
              <p className="text-sm font-bold text-slate-700 text-center">
                Tap any number 1–12 on the clock! The <span className="text-orange-600">short hand</span> shows the hour and the <span className="text-blue-600">long hand</span> points to 12 for o&apos;clock.
              </p>
              <InteractiveAnalogueClock
                hour={discHour}
                onSelectHour={(h) => {
                  playClick();
                  setDiscHour(h);
                  speakNursery(`${h} o'clock!`);
                }}
              />
            </div>
          )}

          {discoverTab === "days" && (
            <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
              {DAYS_OF_WEEK.map((d, i) => (
                <button
                  key={d}
                  onClick={() => { playClick(); speakNursery(`Day ${i + 1}: ${d}.`); }}
                  className="p-3 rounded-2xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-center"
                >
                  <p className="text-[11px] font-bold text-orange-600">Day {i + 1}</p>
                  <p className="font-black text-sm text-slate-900">{d}</p>
                </button>
              ))}
            </div>
          )}

          {discoverTab === "months" && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {MONTHS_OF_YEAR.map((m, i) => (
                <button
                  key={m}
                  onClick={() => { playClick(); speakNursery(`Month ${i + 1}: ${m}.`); }}
                  className="p-3 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-center"
                >
                  <p className="text-[11px] font-bold text-sky-600">{i + 1}</p>
                  <p className="font-black text-sm text-slate-900">{m}</p>
                </button>
              ))}
            </div>
          )}

          {discoverTab === "calendar" && (
            <div className="space-y-3">
              <SimpleMonthCalendar
                selectedDate={discDate}
                onSelectDate={(d) => {
                  playClick();
                  setDiscDate(d);
                  speakNursery(`January ${d}. Yesterday was ${Math.max(1, d - 1)}. Tomorrow is ${Math.min(31, d + 1)}.`);
                }}
              />
              <p className="text-center font-extrabold text-sm text-orange-900">
                Yesterday: Jan {Math.max(1, discDate - 1)} • Today: Jan {discDate} • Tomorrow: Jan {Math.min(31, discDate + 1)}
              </p>
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-orange-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {["1. Set Clock (4:00)", "2. Routine Order", "3. Days Train", "4. Month Calendar", "5. Yesterday/Tomorrow"].map((label, i) => (
              <button
                key={label}
                onClick={() => { playClick(); setPlIdx(i); setPlHour(1); setPlOrder([]); setPlFeedback(""); }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-orange-600 text-white shadow" : "bg-slate-100 text-slate-700"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {label}
              </button>
            ))}
          </div>

          {plFeedback && <div className="text-center font-bold text-sm text-orange-900 bg-orange-50 py-2 px-4 rounded-xl">{plFeedback}</div>}

          {plIdx === 0 && (
            <div className="flex flex-col items-center gap-3">
              <p className="font-extrabold text-base">Tap number 4 on the clock to show 4 o&apos;clock!</p>
              <InteractiveAnalogueClock
                hour={plHour}
                onSelectHour={(h) => {
                  setPlHour(h);
                  if (h === 4) {
                    playSuccess();
                    setCorrectCount((c) => c + 1);
                    setPlCompleted((p) => new Set(p).add(0));
                    setPlFeedback("Great job! The clock shows 4 o'clock!");
                  } else {
                    playError();
                    setIncorrectCount((c) => c + 1);
                    setPlFeedback(`That is ${h} o'clock. Tap 4!`);
                  }
                }}
              />
            </div>
          )}

          {(plIdx === 1 || plIdx === 2) && (() => {
            const list = plIdx === 1 ? ["Sleep", "Wake Up", "School"] : ["Wednesday", "Monday", "Tuesday"];
            const sorted = plIdx === 1 ? ["Wake Up", "School", "Sleep"] : ["Monday", "Tuesday", "Wednesday"];
            return (
              <div className="space-y-3 text-center">
                <p className="font-extrabold text-base">Tap in the correct order! ({plOrder.join(" → ") || "..."})</p>
                <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
                  {list.map((it) => (
                    <button
                      key={it}
                      disabled={plOrder.includes(it)}
                      onClick={() => {
                        const exp = sorted[plOrder.length];
                        if (it === exp) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          const next = [...plOrder, it];
                          setPlOrder(next);
                          if (next.length === 3) {
                            setPlCompleted((p) => new Set(p).add(plIdx));
                            setPlFeedback(`Perfect order: ${sorted.join(" → ")}!`);
                          }
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setPlFeedback(`Tap ${exp} next!`);
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-slate-100 hover:bg-orange-100 font-black disabled:opacity-40"
                    >
                      {it}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {(plIdx === 3 || plIdx === 4) && (() => {
            const prompt = plIdx === 3 ? "Which month comes right AFTER March?" : "If Today is Friday, what day was YESTERDAY?";
            const opts = plIdx === 3 ? ["February", "April", "May"] : ["Thursday", "Saturday", "Sunday"];
            const ans = plIdx === 3 ? "April" : "Thursday";
            return (
              <div className="space-y-3 text-center">
                <p className="font-extrabold text-base">{prompt}</p>
                <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
                  {opts.map((o) => (
                    <button
                      key={o}
                      onClick={() => {
                        if (o === ans) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setPlCompleted((p) => new Set(p).add(plIdx));
                          setPlFeedback(`Correct! ${ans}!`);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setPlFeedback("Try again!");
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-slate-100 hover:bg-orange-100 font-black"
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES) ─────────────────────── */}
      {section === "playtime" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-orange-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PLAYTIME_GAMES.map((g, i) => (
              <button
                key={g.id}
                onClick={() => { playClick(); setActiveGameIdx(i); }}
                className={`p-2 rounded-xl text-left text-xs font-bold border transition flex items-center gap-1.5 ${
                  i === activeGameIdx ? "bg-orange-600 text-white border-orange-600 shadow" : completedGames.has(g.id) ? "bg-emerald-50 text-emerald-800 border-emerald-300" : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {completedGames.has(g.id) && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />}
                <span className="truncate">{g.title}</span>
              </button>
            ))}
          </div>

          {!gameStarted ? (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 text-center space-y-4">
              <p className="text-xs font-black uppercase tracking-wider text-amber-700">How to Play</p>
              <h2 className="text-2xl font-black text-slate-900">{activeGame.title}</h2>
              <p className="text-base font-bold text-slate-800 max-w-xl mx-auto">{activeGame.objective}</p>
              <p className="text-sm font-medium text-slate-600 max-w-xl mx-auto">{activeGame.howTo}</p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button onClick={() => speakNursery(`${activeGame.objective} ${activeGame.howTo}`)} className="px-4 py-2.5 rounded-2xl bg-white border border-amber-300 text-amber-900 font-bold text-sm inline-flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" /> Hear Instructions
                </button>
                <button onClick={() => { playClick(); setGameStarted(true); }} className="px-7 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md">
                  <Play className="w-4 h-4 fill-white" /> Start Game
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 bg-amber-50 rounded-2xl p-3 border border-amber-200">
                <div>
                  <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">{activeGame.title}</h2>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700">{activeGame.objective}</p>
                </div>
                <button onClick={() => { setGameFeedback(""); setGHour(12); setGOrder([]); setGDate(1); }} className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              {gameFeedback && <div className="text-center font-bold text-sm text-orange-900 bg-orange-50 py-2 px-4 rounded-xl">{gameFeedback}</div>}

              {/* G1 (7 o'clock) & G10 (9 o'clock) */}
              {(activeGameIdx === 0 || activeGameIdx === 9) && (() => {
                const targetH = activeGameIdx === 0 ? 7 : 9;
                return (
                  <div className="flex justify-center">
                    <InteractiveAnalogueClock
                      hour={gHour}
                      onSelectHour={(h) => {
                        setGHour(h);
                        if (h === targetH) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback(`Clock set to ${targetH} o'clock!`);
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`That is ${h} o'clock. Tap ${targetH}!`);
                        }
                      }}
                    />
                  </div>
                );
              })()}

              {/* G2 (Routine Order) & G4 (Days Train) */}
              {(activeGameIdx === 1 || activeGameIdx === 3) && (() => {
                const items = activeGameIdx === 1 ? ["Play", "Wake Up", "Sleep", "School"] : ["Wednesday", "Monday", "Thursday", "Tuesday"];
                const sorted = activeGameIdx === 1 ? ["Wake Up", "School", "Play", "Sleep"] : ["Monday", "Tuesday", "Wednesday", "Thursday"];
                return (
                  <div className="space-y-3 text-center">
                    <p className="font-bold text-sm text-orange-900">{gOrder.join(" → ") || "Tap in order..."}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {items.map((it) => (
                        <button
                          key={it}
                          disabled={gOrder.includes(it)}
                          onClick={() => {
                            const exp = sorted[gOrder.length];
                            if (it === exp) {
                              playSuccess();
                              setCorrectCount((c) => c + 1);
                              const next = [...gOrder, it];
                              setGOrder(next);
                              if (next.length === 4) {
                                setGameFeedback("Perfect sequence!");
                                markGameComplete(activeGame.id);
                              }
                            } else {
                              playError();
                              setIncorrectCount((c) => c + 1);
                              setGameFeedback(`Tap ${exp} next!`);
                            }
                          }}
                          className="py-3.5 rounded-2xl bg-slate-100 hover:bg-orange-100 font-black disabled:opacity-40"
                        >
                          {it}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* G7: Calendar Detective (Tap 15) */}
              {activeGameIdx === 6 && (
                <SimpleMonthCalendar
                  selectedDate={gDate}
                  onSelectDate={(d) => {
                    setGDate(d);
                    if (d === 15) {
                      playSuccess();
                      setCorrectCount((c) => c + 1);
                      setGameFeedback("Found January 15 on the calendar!");
                      markGameComplete(activeGame.id);
                    } else {
                      playError();
                      setIncorrectCount((c) => c + 1);
                      setGameFeedback(`That is January ${d}. Find 15!`);
                    }
                  }}
                />
              )}

              {/* G3, G5, G6, G8, G9 */}
              {(activeGameIdx === 2 || activeGameIdx === 4 || activeGameIdx === 5 || activeGameIdx === 7 || activeGameIdx === 8) && (() => {
                const map: Record<number, { opts: string[]; ans: string }> = {
                  2: { opts: ["Brush Teeth & Breakfast", "Watch Stars", "Go to Bed"], ans: "Brush Teeth & Breakfast" },
                  4: { opts: ["Tuesday", "Thursday", "Saturday"], ans: "Thursday" },
                  5: { opts: ["June", "August", "October", "December"], ans: "August" },
                  7: { opts: ["Tuesday", "Thursday", "Friday"], ans: "Thursday" },
                  8: { opts: ["Morning", "Afternoon", "Evening", "Night"], ans: "Night" },
                };
                const cfg = map[activeGameIdx];
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
                    {cfg.opts.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === cfg.ans) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            setGameFeedback(`Correct! ${opt}!`);
                            markGameComplete(activeGame.id);
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback("Try again!");
                          }
                        }}
                        className="py-4 px-3 rounded-2xl bg-slate-100 hover:bg-orange-100 font-black text-base"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION D: MY STARS ─────────────────────────────────────────── */}
      {section === "my_stars" && (() => {
        const totalAtt = Math.max(1, correctCount + incorrectCount);
        const sessionAccuracy = correctCount > 0 ? Math.round((correctCount / totalAtt) * 100) : 0;
        const sessionStars = calculateChapterStars(sessionAccuracy, completedGames.size > 0, 0);
        return (
          <LkgMyStarsPanel
            chapterId={chapter.id}
            chapterTitle="Time and Calendar"
            badgeTitle="Time Master!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-orange-600 hover:bg-orange-700"
            onReplay={() => { setSection("discover"); setDiscoverTab("clock"); }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};

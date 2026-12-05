import React, { useState } from "react";
import { Volume2, Sparkles, X } from "lucide-react";
import { LanguageCode } from "../types";
import { narrator } from "../utils/voiceNarrator";
import { sounds } from "../utils/soundEffects";

interface MascotGuideProps {
  message: string;
  lang: LanguageCode;
  onDismiss?: () => void;
}

export const MascotGuide: React.FC<MascotGuideProps> = ({ message, lang, onDismiss }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMinimized, setIsMinimized] = useState(true);

  const speakGuide = () => {
    sounds.playPop();
    setIsSpeaking(true);
    narrator.speak(message, lang, () => setIsSpeaking(false));
  };

  if (isMinimized) {
    return (
      <button
        onClick={() => {
          sounds.playPop();
          setIsMinimized(false);
        }}
        className="fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 border-2 border-white shadow-xl shadow-blue-200 flex items-center justify-center text-xl cursor-pointer hover:scale-110 active:scale-95 transition-all animate-bounce"
        title="Dr. Nova - Science Guide"
      >
        🤖
      </button>
    );
  }

  return (
    <aside aria-label="Dr. Nova Mascot Guide" className="fixed bottom-5 right-5 z-30 flex items-end gap-2.5 max-w-sm pointer-events-auto">
      {/* Speech Bubble */}
      <div className="relative bg-white/95 backdrop-blur-md p-3.5 rounded-3xl rounded-br-none border border-sky-200 shadow-xl shadow-sky-100/60 text-slate-800 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-blue-600">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Dr. Nova (AI Guide)</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={speakGuide}
              className={`p-1 rounded-md hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-all cursor-pointer ${
                isSpeaking ? "text-blue-600 animate-pulse" : ""
              }`}
              title="Hear Dr. Nova speak"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsMinimized(true)}
              className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
              title="Minimize guide"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-700 font-medium">{message}</p>
      </div>

      {/* Mascot Avatar Icon */}
      <div className="w-13 h-13 rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-600 p-0.5 shadow-xl shadow-blue-200 flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all">
        <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-2xl shadow-inner">
          🤖
        </div>
      </div>
    </aside>
  );
};

// Multilingual Speech Synthesis for Virtual Labs
import { LanguageCode } from "../types";

class VoiceNarrator {
  private isEnabled: boolean = true;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  public speak(text: string, lang: LanguageCode = "en", onEnd?: () => void) {
    if (!this.isEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
      if (onEnd) onEnd();
      return;
    }

    this.stop();

    const utterance = new SpeechSynthesisUtterance(text);
    this.currentUtterance = utterance;

    // Configure language
    if (lang === "te") {
      utterance.lang = "te-IN";
    } else if (lang === "hi") {
      utterance.lang = "hi-IN";
    } else {
      utterance.lang = "en-US";
    }

    utterance.rate = 0.9; // Friendly, clear speed for children
    utterance.pitch = 1.15; // Slightly cheerful pitch

    // Choose friendly voice if available
    const voices = window.speechSynthesis.getVoices();
    const targetLangPrefix = lang === "te" ? "te" : lang === "hi" ? "hi" : "en";
    const matchingVoice = voices.find((v) => v.lang.toLowerCase().startsWith(targetLangPrefix));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onend = () => {
      this.currentUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.warn("Speech synthesis notice:", e);
      this.currentUtterance = null;
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  }

  public stop() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    this.currentUtterance = null;
  }
}

export const narrator = new VoiceNarrator();

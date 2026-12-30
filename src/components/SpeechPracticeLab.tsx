import React, { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { Scenario, PlannerConfig } from "../types";
import {
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  Award,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Headphones,
  Sliders,
  ChevronRight,
  Info,
} from "lucide-react";

interface SpeechPracticeLabProps {
  scenario: Scenario;
  themeIndex: number;
  config?: PlannerConfig;
}

// Levenshtein-based similarity score calculation
function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.trim().toLowerCase().replace(/[^a-z0-9 ]/g, "");
  const s2 = str2.trim().toLowerCase().replace(/[^a-z0-9 ]/g, "");

  if (s1 === s2) return 100;
  if (s1.length === 0 || s2.length === 0) return 0;

  const track = Array(s2.length + 1)
    .fill(null)
    .map(() => Array(s1.length + 1).fill(null));

  for (let i = 0; i <= s1.length; i += 1) track[0][i] = i;
  for (let j = 0; j <= s2.length; j += 1) track[j][0] = j;

  for (let j = 1; j <= s2.length; j += 1) {
    for (let i = 1; i <= s1.length; i += 1) {
      const indicator = s1[i - 1] === s2[j - 1] ? 0 : 1;
      track[j][i] = Math.min(
        track[j][i - 1] + 1, // deletion
        track[j - 1][i] + 1, // insertion
        track[j - 1][i - 1] + indicator // substitution
      );
    }
  }

  const distance = track[s2.length][s1.length];
  const maxLen = Math.max(s1.length, s2.length);
  const similarity = Math.max(0, Math.round(((maxLen - distance) / maxLen) * 100));
  return similarity;
}

export const SpeechPracticeLab: React.FC<SpeechPracticeLabProps> = ({
  scenario,
  themeIndex,
  config,
}) => {
  const vocabWords = scenario.vocabulario.split(", ").map((w) => w.trim());
  const themeName = scenario.temas[themeIndex];

  // Target items: vocab words + 3 communicative phrases tailored to the unit
  const targetPhrases = [
    ...vocabWords.map((w) => ({ text: w, type: "Vocabulary Word" })),
    { text: `Good morning, my name is student`, type: "Communicative Greeting" },
    { text: `I live in Panama`, type: "Contextual Sentence" },
    { text: `This is my favorite ${themeName.toLowerCase()}`, type: "Scenario Expression" },
  ];

  const [selectedTargetIdx, setSelectedTargetIdx] = useState<number>(0);
  const currentTarget = targetPhrases[selectedTargetIdx] || targetPhrases[0];

  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>("");
  const [score, setScore] = useState<number | null>(null);
  const [micSupported, setMicSupported] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.8);
  const [feedbackTip, setFeedbackTip] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicSupported(false);
    }
  }, []);

  const playChime = (freq = 523.25) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.7);
    } catch {}
  };

  const speakModel = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = playbackSpeed;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicSupported(false);
      return;
    }

    setTranscript("");
    setScore(null);
    setFeedbackTip(null);
    setIsListening(true);

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event: any) => {
        const spokenText = event.results[0][0].transcript;
        setTranscript(spokenText);
        evaluateSpeech(spokenText, currentTarget.text);
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed") {
          setFeedbackTip("Permiso de micrófono denegado. Asegúrate de permitir el acceso al micrófono en el navegador.");
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const evaluateSpeech = (spoken: string, target: string) => {
    const sim = calculateSimilarity(spoken, target);
    setScore(sim);

    if (sim >= 80) {
      playChime(659.25);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      setFeedbackTip("¡Magnífica pronunciación! Sonó claro, natural y bien articulado.");
    } else if (sim >= 50) {
      playChime(440);
      setFeedbackTip("¡Buen intento! Escucha la pronunciación modelo a 0.8x y fíjate en las consonantes finales.");
    } else {
      setFeedbackTip("Sigue practicando. Para los hispanohablantes es clave proyectar la voz y alargar las vocales tensas.");
    }
  };

  return (
    <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6 text-slate-800 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-[#004080] dark:text-sky-400 border border-blue-200 dark:border-blue-800">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Laboratorio de Pronunciación Interactiva & Reconocimiento de Voz
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Evaluación acústica en tiempo real para desarrollar fluidez y confianza en estudiantes hispanohablantes
            </p>
          </div>
        </div>

        {/* Playback Speed Switcher */}
        <div className="flex items-center gap-2 text-xs bg-slate-100 dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
          <Sliders className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-500 dark:text-slate-400 text-[11px] font-medium">Velocidad:</span>
          {[0.7, 0.85, 1.0].map((spd) => (
            <button
              key={spd}
              onClick={() => setPlaybackSpeed(spd)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                playbackSpeed === spd
                  ? "bg-[#004080] text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>

      {/* Target Item Selector Carousel */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
          Selecciona una palabra o frase de la unidad para practicar:
        </span>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {targetPhrases.map((phrase, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSelectedTargetIdx(idx);
                setTranscript("");
                setScore(null);
                setFeedbackTip(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border shrink-0 cursor-pointer ${
                selectedTargetIdx === idx
                  ? "bg-[#004080] text-white border-[#004080] shadow-xs"
                  : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
              }`}
            >
              <span>{phrase.text}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Pronunciation Arena */}
      <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-6 text-center">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-[#004080] dark:text-sky-300 border border-blue-200 dark:border-blue-800">
            {currentTarget.type}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight pt-2">
            "{currentTarget.text}"
          </h2>
        </div>

        {/* Listen Model Button */}
        <div className="flex justify-center items-center gap-3">
          <button
            onClick={() => speakModel(currentTarget.text)}
            className="px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-[#004080] dark:text-sky-300 border border-blue-200 dark:border-sky-500/40 text-xs font-bold transition-all flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Escuchar Modelo Nativo ({playbackSpeed}x)</span>
          </button>
        </div>

        {/* Interactive Microphone Button */}
        <div className="pt-2 flex flex-col items-center justify-center space-y-3">
          <button
            onClick={isListening ? stopListening : startListening}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-md ${
              isListening
                ? "bg-rose-600 text-white animate-pulse ring-8 ring-rose-300 dark:ring-rose-900/50"
                : "bg-[#004080] hover:bg-[#003366] text-white hover:scale-105"
            }`}
            title={isListening ? "Detener grabación" : "Presiona para hablar"}
          >
            {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>

          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {isListening
              ? "🎙️ Escuchando... ¡Habla ahora en inglés!"
              : "Toca el micrófono y pronuncia la frase en voz alta"}
          </span>
        </div>

        {/* Speech Evaluation Results */}
        {(transcript || score !== null) && (
          <div className="max-w-md mx-auto p-4 rounded-2xl bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <span className="text-[11px] font-bold text-slate-500">Lo que el sistema escuchó:</span>
              {score !== null && (
                <span
                  className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                    score >= 80
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : score >= 50
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                  }`}
                >
                  {score}% Coincidencia
                </span>
              )}
            </div>

            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
              "{transcript || "(silencio o no detectado)"}"
            </p>

            {feedbackTip && (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                {feedbackTip}
              </p>
            )}
          </div>
        )}

        {!micSupported && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2 justify-center">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Tu navegador no soporta Web Speech Recognition directamente. Puedes seguir usando el audio nativo de modelo.
            </span>
          </div>
        )}
      </div>

      {/* Articulatory Guidance for Panamanian EFL Learners */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
        <div className="flex items-center gap-2 text-[#004080] dark:text-sky-300 font-bold">
          <Info className="w-4 h-4" />
          <span>Consejo Pedagógico para el Docente:</span>
        </div>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
          Los estudiantes hispanohablantes tienden a pronunciar el inglés con una presión vocálica más corta y tensa. Pídeles que proyecten las vocales largas (/i:/ en <em>sheep</em>, /u:/ en <em>food</em>) y que exageren la expulsión de aire en consonantes oclusivas como /p/, /t/, /k/ para ganar inteligibilidad en el examen oral.
        </p>
      </div>
    </div>
  );
};

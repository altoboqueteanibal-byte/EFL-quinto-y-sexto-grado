import React, { useState } from "react";
import confetti from "canvas-confetti";
import { Scenario, PlannerConfig } from "../types";
import {
  Languages,
  CheckCircle,
  XCircle,
  AlertTriangle,
  HelpCircle,
  Volume2,
  Sparkles,
  RotateCcw,
  ArrowRight,
  ShieldAlert,
  BookOpen,
} from "lucide-react";

interface SpanishBridgeLabProps {
  scenario: Scenario;
  themeIndex: number;
  config?: PlannerConfig;
}

interface SyntaxChallenge {
  id: string;
  spanish: string;
  targetEnglish: string[];
  wordsScrambled: string[];
  explanation: string;
  category: "Adjective Order" | "Pro-Drop (Dummy It)" | "Questions (Auxiliary)" | "Prepositions (In/On/At)";
}

interface CognateItem {
  word: string;
  type: "true_cognate" | "false_friend";
  englishMeaning: string;
  spanishTranslation: string;
  trapWarning?: string;
  exampleSentence: string;
}

const SYNTAX_CHALLENGES: SyntaxChallenge[] = [
  {
    id: "adj_order_1",
    spanish: "Ella tiene un vestido rojo.",
    targetEnglish: ["She", "has", "a", "red", "dress"],
    wordsScrambled: ["red", "She", "dress", "has", "a"],
    explanation: "¡Regla de Oro en Inglés! Los adjetivos se colocan ANTES del sustantivo ('red dress', nunca 'dress red').",
    category: "Adjective Order",
  },
  {
    id: "pro_drop_1",
    spanish: "Está lloviendo hoy en Boquete.",
    targetEnglish: ["It", "is", "raining", "today"],
    wordsScrambled: ["raining", "is", "today", "It"],
    explanation: "En español el sujeto puede omitirse ('Está lloviendo'). En inglés es obligatorio usar el pronombre impersonal 'It' ('It is raining').",
    category: "Pro-Drop (Dummy It)",
  },
  {
    id: "prep_en_1",
    spanish: "Mi libro está sobre la mesa.",
    targetEnglish: ["My", "book", "is", "on", "the", "table"],
    wordsScrambled: ["on", "My", "the", "table", "is", "book"],
    explanation: "En español usamos 'en' para todo. En inglés distinguimos superficie: 'ON the table', espacio cerrado: 'IN the box', punto específico: 'AT school'.",
    category: "Prepositions (In/On/At)",
  },
  {
    id: "aux_do_1",
    spanish: "¿Te gusta el café de Boquete?",
    targetEnglish: ["Do", "you", "like", "coffee"],
    wordsScrambled: ["like", "you", "coffee", "Do"],
    explanation: "Para preguntas en presente simple, el inglés SIEMPRE requiere el auxiliar 'Do' o 'Does' al inicio, que no existe en español.",
    category: "Questions (Auxiliary)",
  },
  {
    id: "adj_order_2",
    spanish: "Vivimos en una casa grande.",
    targetEnglish: ["We", "live", "in", "a", "big", "house"],
    wordsScrambled: ["house", "We", "a", "in", "big", "live"],
    explanation: "El adjetivo 'big' debe ir antes de 'house' ('a big house').",
    category: "Adjective Order",
  },
];

const COGNATE_ITEMS: CognateItem[] = [
  {
    word: "Actually",
    type: "false_friend",
    englishMeaning: "In reality / In fact",
    spanishTranslation: "En realidad / De hecho",
    trapWarning: "¡CUIDADO! NO significa 'Actualmente'. Para decir 'Actualmente' en inglés se dice 'Currently' o 'Nowadays'.",
    exampleSentence: "Actually, I have never visited the Panama Canal locks.",
  },
  {
    word: "Family",
    type: "true_cognate",
    englishMeaning: "Group of parents and children",
    spanishTranslation: "Familia",
    exampleSentence: "My family loves celebrating Panamanian folklore festivals.",
  },
  {
    word: "Embarrassed",
    type: "false_friend",
    englishMeaning: "Feeling shy, ashamed, or awkward",
    spanishTranslation: "Avergonzado / Con pena",
    trapWarning: "¡TRAMPA TÍPICA! NO significa 'Embarazada' (embarazada es 'Pregnant'). Decir 'I am embarrassed' significa 'Tengo vergüenza/pena'.",
    exampleSentence: "Carlos was embarrassed when he forgot his notebook.",
  },
  {
    word: "Community",
    type: "true_cognate",
    englishMeaning: "A group of people living in the same place",
    spanishTranslation: "Comunidad",
    exampleSentence: "Our community in Chiriquí protects the national parks.",
  },
  {
    word: "Library",
    type: "false_friend",
    englishMeaning: "A building containing collections of books to read",
    spanishTranslation: "Biblioteca",
    trapWarning: "¡ATENCIÓN! 'Library' es la Biblioteca escolar. Una tienda donde se compran libros y útiles se llama 'Bookstore' o 'Stationery'.",
    exampleSentence: "We borrow bilingual storybooks from the school library.",
  },
  {
    word: "Animal",
    type: "true_cognate",
    englishMeaning: "A living organism that feeds on organic matter",
    spanishTranslation: "Animal",
    exampleSentence: "The golden frog is a symbolic animal in Panama.",
  },
  {
    word: "Sensible",
    type: "false_friend",
    englishMeaning: "Practical, reasonable, having good judgment",
    spanishTranslation: "Sensato / Prudente / Juicioso",
    trapWarning: "¡CUIDADO! 'Sensible' significa 'Sensato/Razonable'. Si quieres decir que alguien es sensible emocionalmente se dice 'Sensitive'.",
    exampleSentence: "It is sensible to carry an umbrella during rainy season in Panama.",
  },
];

const INITIAL_S_WORDS = [
  { english: "School", spanish: "Escuela", tip: "Inicia con un silbido de serpiente: /ssss/, nunca con /e/" },
  { english: "Student", spanish: "Estudiante", tip: "Di 'ssss-tudent'. Sella los dientes antes de comenzar." },
  { english: "Spain", spanish: "España", tip: "Evita la 'E' fantasma. Haz /ssss-pein/." },
  { english: "Special", spanish: "Especial", tip: "Silbido continuo: /ssss-pesh-ul/." },
  { english: "Spider", spanish: "Araña / Spider", tip: "Comienza con la fricativa pura /s/." },
  { english: "Star", spanish: "Estrella", tip: "El sonido /s/ no lleva apoyo vocálico en inglés." },
];

export const SpanishBridgeLab: React.FC<SpanishBridgeLabProps> = ({
  scenario,
  themeIndex,
  config,
}) => {
  const [activeTab, setActiveTab] = useState<"syntax" | "cognates" | "initial_s">("syntax");

  // Syntax Scrambler State
  const [currentChallengeIdx, setCurrentChallengeIdx] = useState(0);
  const challenge = SYNTAX_CHALLENGES[currentChallengeIdx];
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [availableWords, setAvailableWords] = useState<string[]>(challenge.wordsScrambled);
  const [syntaxFeedback, setSyntaxFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [syntaxScore, setSyntaxScore] = useState(0);

  // Cognates Radar State
  const [selectedCognateIdx, setSelectedCognateIdx] = useState(0);
  const [cognateAnswer, setCognateAnswer] = useState<"true_cognate" | "false_friend" | null>(null);
  const [cognateFeedback, setCognateFeedback] = useState<boolean | null>(null);

  const speakText = (text: string, rate = 0.8) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = rate;
      window.speechSynthesis.speak(utterance);
    }
  };

  const playChime = (freq = 587.33) => {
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
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {}
  };

  const handleAddWord = (word: string, index: number) => {
    setSelectedWords([...selectedWords, word]);
    const updated = [...availableWords];
    updated.splice(index, 1);
    setAvailableWords(updated);
    setSyntaxFeedback(null);
  };

  const handleRemoveWord = (word: string, index: number) => {
    const updatedSelected = [...selectedWords];
    updatedSelected.splice(index, 1);
    setSelectedWords(updatedSelected);
    setAvailableWords([...availableWords, word]);
    setSyntaxFeedback(null);
  };

  const handleCheckSyntax = () => {
    const isMatch =
      selectedWords.length === challenge.targetEnglish.length &&
      selectedWords.every((w, i) => w.toLowerCase() === challenge.targetEnglish[i].toLowerCase());

    if (isMatch) {
      setSyntaxFeedback("correct");
      setSyntaxScore((prev) => prev + 10);
      playChime(659.25);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } else {
      setSyntaxFeedback("incorrect");
    }
  };

  const handleNextChallenge = () => {
    const nextIdx = (currentChallengeIdx + 1) % SYNTAX_CHALLENGES.length;
    setCurrentChallengeIdx(nextIdx);
    setSelectedWords([]);
    setAvailableWords(SYNTAX_CHALLENGES[nextIdx].wordsScrambled);
    setSyntaxFeedback(null);
  };

  const handleResetChallenge = () => {
    setSelectedWords([]);
    setAvailableWords(challenge.wordsScrambled);
    setSyntaxFeedback(null);
  };

  const handleCognateGuess = (guess: "true_cognate" | "false_friend") => {
    setCognateAnswer(guess);
    const item = COGNATE_ITEMS[selectedCognateIdx];
    const isCorrect = guess === item.type;
    setCognateFeedback(isCorrect);
    if (isCorrect) {
      playChime(659.25);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
    }
  };

  return (
    <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6 text-slate-800 dark:text-slate-100">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Laboratorio de Transferencia L1 Español → Inglés
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Estrategias de Lingüística Aplicada para superar interferencias fonéticas, sintácticas y falsos cognados en Panamá
              </p>
            </div>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab("syntax")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === "syntax"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Sintaxis & Orden de Palabras
          </button>
          <button
            onClick={() => setActiveTab("cognates")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === "cognates"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Radar de Cognados & Trampas
          </button>
          <button
            onClick={() => setActiveTab("initial_s")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === "initial_s"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Regla "Anti-E" (/s/ Inicial)
          </button>
        </div>
      </div>

      {/* Tab 1: Syntax Scrambler */}
      {activeTab === "syntax" && (
        <div className="space-y-5">
          <div className="flex items-center justify-between bg-blue-50 dark:bg-[#004080]/20 border border-blue-200 dark:border-sky-500/30 p-3.5 rounded-2xl text-xs">
            <div>
              <span className="font-bold text-[#004080] dark:text-sky-300 block">
                Reto Sintáctico #{currentChallengeIdx + 1} de {SYNTAX_CHALLENGES.length}
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                Categoría: <strong>{challenge.category}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-700">
                Puntos: {syntaxScore} pts
              </span>
            </div>
          </div>

          {/* Spanish Source Sentence */}
          <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
              Oración en Español (L1 de tus estudiantes):
            </span>
            <p className="text-base font-black text-slate-900 dark:text-white">
              "{challenge.spanish}"
            </p>
            <p className="text-xs text-slate-500 italic">
              Construye la oración correcta en inglés seleccionando las fichas en el orden adecuado.
            </p>
          </div>

          {/* Dropzone Area for Selected Words */}
          <div className="p-4 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1329] min-h-[70px] flex items-center flex-wrap gap-2">
            {selectedWords.length === 0 ? (
              <span className="text-xs text-slate-400 italic">
                Haz clic en las palabras de abajo para armar la oración aquí...
              </span>
            ) : (
              selectedWords.map((word, idx) => (
                <button
                  key={idx}
                  onClick={() => handleRemoveWord(word, idx)}
                  className="px-3.5 py-2 rounded-xl bg-[#004080] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs hover:bg-rose-600 transition-colors cursor-pointer group"
                  title="Clic para remover"
                >
                  <span>{word}</span>
                  <span className="text-[10px] opacity-70 group-hover:opacity-100">✕</span>
                </button>
              ))
            )}
          </div>

          {/* Available Word Chips */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
              Fichas Disponibles (Toca para agregar):
            </span>
            <div className="flex flex-wrap gap-2">
              {availableWords.map((word, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAddWord(word, idx)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-xs font-bold transition-all shadow-xs cursor-pointer hover:-translate-y-0.5"
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          {/* Action & Feedback Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCheckSyntax}
                disabled={selectedWords.length === 0}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all disabled:opacity-40 shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Verificar Orden</span>
              </button>

              <button
                onClick={handleResetChallenge}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all border border-slate-300 dark:border-slate-700 cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar</span>
              </button>
            </div>

            <button
              onClick={handleNextChallenge}
              className="px-4 py-2 rounded-xl bg-[#004080] hover:bg-[#003366] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <span>Siguiente Reto</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Feedback Display */}
          {syntaxFeedback === "correct" && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 rounded-2xl text-emerald-900 dark:text-emerald-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>¡Excelente! Orden Sintáctico Correcto</span>
                </div>
                <button
                  onClick={() => speakText(challenge.targetEnglish.join(" "), 0.8)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900 hover:bg-emerald-200 text-emerald-800 dark:text-emerald-200 font-bold flex items-center gap-1 text-[11px]"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Escuchar Frase</span>
                </button>
              </div>
              <p className="font-medium text-slate-700 dark:text-slate-300">
                💡 <strong>Nota Pedagógica:</strong> {challenge.explanation}
              </p>
            </div>
          )}

          {syntaxFeedback === "incorrect" && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 rounded-2xl text-rose-900 dark:text-rose-200 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                <span>Revisa la estructura. Recuerda que el inglés tiene reglas de orden distintas al español.</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                {challenge.explanation}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: False Friends & Cognates Radar */}
      {activeTab === "cognates" && (
        <div className="space-y-5">
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3.5 rounded-2xl text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                <strong>Los falsos cognados</strong> son la causa del 60% de los errores semánticos en hispanohablantes. Entrena a tus alumnos a identificarlos.
              </span>
            </div>
            <span className="text-[11px] font-bold">
              Palabra {selectedCognateIdx + 1} de {COGNATE_ITEMS.length}
            </span>
          </div>

          {/* Current Word Spotlight Card */}
          <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Palabra a Analizar:
            </span>
            <div className="flex items-center justify-center gap-3">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white">
                "{COGNATE_ITEMS[selectedCognateIdx].word}"
              </h2>
              <button
                onClick={() => speakText(COGNATE_ITEMS[selectedCognateIdx].word, 0.8)}
                className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950 text-[#004080] dark:text-sky-400 hover:bg-blue-200 transition-colors"
                title="Escuchar"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              ¿Esta palabra significa lo que parece en español, o es una trampa falsa?
            </p>

            {/* Voting Buttons */}
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => handleCognateGuess("true_cognate")}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer flex items-center gap-2 ${
                  cognateAnswer === "true_cognate"
                    ? "bg-emerald-600 text-white ring-2 ring-emerald-400"
                    : "bg-white dark:bg-[#0b1329] border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-500"
                }`}
              >
                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Cognado Real (Amigo)</span>
              </button>

              <button
                onClick={() => handleCognateGuess("false_friend")}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer flex items-center gap-2 ${
                  cognateAnswer === "false_friend"
                    ? "bg-rose-600 text-white ring-2 ring-rose-400"
                    : "bg-white dark:bg-[#0b1329] border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-rose-500"
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>Falso Amigo (¡Trampa!)</span>
              </button>
            </div>
          </div>

          {/* Feedback & Pedagogical Breakdown */}
          {cognateAnswer && (
            <div
              className={`p-5 rounded-2xl border space-y-3 text-xs ${
                cognateFeedback
                  ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200"
                  : "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-black text-sm">
                  {cognateFeedback ? "¡Correcto!" : "¡Ojo con este término!"}
                </span>
                <span className="px-2 py-0.5 rounded font-bold uppercase text-[10px] bg-black/10">
                  {COGNATE_ITEMS[selectedCognateIdx].type === "false_friend"
                    ? "⚠️ Falso Amigo"
                    : "✓ Cognado Real"}
                </span>
              </div>

              <div className="space-y-1.5 text-slate-800 dark:text-slate-200">
                <p>
                  <strong>Significado Real en Inglés:</strong> {COGNATE_ITEMS[selectedCognateIdx].englishMeaning}
                </p>
                <p>
                  <strong>Traducción Real al Español:</strong> "{COGNATE_ITEMS[selectedCognateIdx].spanishTranslation}"
                </p>
                {COGNATE_ITEMS[selectedCognateIdx].trapWarning && (
                  <p className="font-semibold text-rose-700 dark:text-rose-300">
                    {COGNATE_ITEMS[selectedCognateIdx].trapWarning}
                  </p>
                )}
                <p className="italic pt-1 text-slate-600 dark:text-slate-400">
                  Ejemplo contextual: "{COGNATE_ITEMS[selectedCognateIdx].exampleSentence}"
                </p>
              </div>

              <div className="pt-2 border-t border-black/10 flex justify-end">
                <button
                  onClick={() => {
                    setSelectedCognateIdx((prev) => (prev + 1) % COGNATE_ITEMS.length);
                    setCognateAnswer(null);
                    setCognateFeedback(null);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-[#004080] hover:bg-[#003366] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1"
                >
                  <span>Siguiente Término</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Initial "S" Consonant Cluster Gym (Anti-E Rule) */}
      {activeTab === "initial_s" && (
        <div className="space-y-5">
          <div className="bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 p-4 rounded-2xl text-xs text-sky-900 dark:text-sky-200 space-y-2">
            <h4 className="font-bold text-sm text-[#004080] dark:text-sky-300">
              ¿Por qué los estudiantes panameños dicen "E-school" o "E-student"?
            </h4>
            <p className="leading-relaxed text-slate-700 dark:text-slate-300">
              En la fonología del idioma español, <strong>ninguna palabra nativa comienza con /s/ seguido de una consonante</strong> (siempre llevan la vocal 'e' de apoyo: <em>escuela, estrella, España</em>). Al aprender inglés, el cerebro hispanohablante inserta automáticamente una vocal epentética /e/. Enseñar este principio fonético explícitamente transforma la pronunciación en pocos minutos.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INITIAL_S_WORDS.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-[#004080] dark:hover:border-sky-500 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 line-through">
                    No decir: E-{item.english.toLowerCase()}
                  </span>
                  <button
                    onClick={() => speakText(item.english, 0.75)}
                    className="p-1.5 rounded-lg bg-blue-100 hover:bg-blue-200 dark:bg-blue-950 dark:hover:bg-blue-900 text-[#004080] dark:text-sky-400 transition-colors"
                    title="Escuchar audio correcto"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <h4 className="text-xl font-black text-slate-900 dark:text-white">
                    {item.english}
                  </h4>
                  <p className="text-xs text-slate-500">Significado: {item.spanish}</p>
                </div>

                <div className="p-2.5 rounded-xl bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                  <strong className="text-[#004080] dark:text-sky-300">Truco de Salón:</strong> {item.tip}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

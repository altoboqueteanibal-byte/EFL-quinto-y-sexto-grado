import React, { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { Scenario, PlannerConfig, GRADE_LABELS, GRADE_CEFR_MAP } from "../types";
import {
  Volume2,
  RotateCw,
  Layers,
  Sparkles,
  MessageSquare,
  Ticket,
  FileText,
  Award,
  Printer,
  Brain,
  Timer,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  HelpCircle,
  Music,
  Smile,
  Zap,
  VolumeX,
  Compass,
  Languages,
  Mic,
  Image as ImageIcon,
} from "lucide-react";
import { buildScenarioFlashcards } from "../data/flashcardsData";
import { SpanishBridgeLab } from "./SpanishBridgeLab";
import { SpeechPracticeLab } from "./SpeechPracticeLab";
import { ClassroomSpinWheel } from "./ClassroomSpinWheel";

interface InteractiveToolkitProps {
  config?: PlannerConfig;
  scenario: Scenario;
  themeIndex: number;
}

// Minimal pairs data for Panamanian EFL phonetic contrast
interface MinimalPair {
  word1: string;
  word2: string;
  sound1: string;
  sound2: string;
  tipEs: string;
  tipEn: string;
}

const DEFAULT_MINIMAL_PAIRS: MinimalPair[] = [
  {
    word1: "ship",
    word2: "sheep",
    sound1: "/ɪ/ (short i)",
    sound2: "/i:/ (long ee)",
    tipEs: "Para /ɪ/, la boca está relajada como un suspiro. Para /i:/, sonríe ampliamente con tensión.",
    tipEn: "For /ɪ/, relax your jaw and mouth. For /i:/, spread your lips wide in a tense smile.",
  },
  {
    word1: "berry",
    word2: "very",
    sound1: "/b/ (bilabial)",
    sound2: "/v/ (labiodental)",
    tipEs: "Para /b/, junta ambos labios firmemente. Para /v/, apoya los dientes superiores suavemente en el labio inferior.",
    tipEn: "For /b/, close both lips together. For /v/, rest your top teeth on your lower lip with voice vibration.",
  },
  {
    word1: "tree",
    word2: "three",
    sound1: "/t/ (alveolar)",
    sound2: "/θ/ (interdental)",
    tipEs: "Para /t/, la lengua toca el paladar detrás de los dientes. Para /θ/, saca la punta de la lengua entre los dientes.",
    tipEn: "For /t/, tap the ridge behind your teeth. For /θ/, poke the tip of your tongue slightly between your teeth.",
  },
  {
    word1: "chair",
    word2: "share",
    sound1: "/tʃ/ (stop + fricative)",
    sound2: "/ʃ/ (continuous)",
    tipEs: "Para /tʃ/ (como 'che'), el aire se detiene y explota. Para /ʃ/ (como 'shhh'), el aire fluye sin detenerse.",
    tipEn: "For /tʃ/, stop and release air sharply. For /ʃ/, blow a smooth stream of air like 'shhh'.",
  },
];

// 6 Brain break activities contextualized for Panama
interface BrainBreakActivity {
  id: string;
  title: string;
  icon: string;
  neuroReason: string;
  instruction: string;
  durationSec: number;
  category: "Energizer" | "Calming" | "Midline Crossing";
}

const BRAIN_BREAK_ACTIVITIES: BrainBreakActivity[] = [
  {
    id: "titi",
    title: "El Mono Tití Jungle Reach",
    icon: "🐒",
    neuroReason: "Bilateral stretching stimulates dopamine and boosts oxygenation to the prefrontal cortex.",
    instruction: "Stand up tall! Reach high to the sky with your right arm to pick a banana, then your left arm. Now sway like a monkey swinging through the rainforest trees. Reach, swing, and smile! 3-2-1!",
    durationSec: 60,
    category: "Energizer",
  },
  {
    id: "canal",
    title: "Panama Canal Tugboat Pull",
    icon: "🚢",
    neuroReason: "Cross-lateral rowing motions cross the physical midline, integrating both brain hemispheres.",
    instruction: "Put one foot forward. Pull imaginary heavy tow ropes toward your chest with rhythmic deep breaths: PULL and inhale, RELEASE and exhale. Shift your weight and keep the ships moving smoothly!",
    durationSec: 60,
    category: "Midline Crossing",
  },
  {
    id: "rainstorm",
    title: "Tropical Rainforest Rainstorm",
    icon: "🌧️",
    neuroReason: "Graduated auditory & tactile rhythm regulates nervous arousal and sensory attention.",
    instruction: "Rub your palms together (gentle wind). Gently tap 1 finger on your palm (first raindrops). Tap all 4 fingers (heavy tropical downpour). Pat your knees (thunder!). Now slow down to quiet drizzle. Shhh...",
    durationSec: 60,
    category: "Calming",
  },
  {
    id: "sloth",
    title: "Sloth Slow-Mo Box Breathing",
    icon: "🦥",
    neuroReason: "Activates the parasympathetic vagus nerve, rapidly lowering the affective filter and stress.",
    instruction: "Breathe like a relaxed sloth in Boquete: Inhale deeply for 4 seconds... HOLD gently for 4 seconds... Exhale smoothly for 4 seconds... HOLD empty for 4 seconds. Repeat twice.",
    durationSec: 60,
    category: "Calming",
  },
  {
    id: "simon",
    title: "Simon Says: Panamanian Action Drill",
    icon: "🇵🇦",
    neuroReason: "Fast-paced TPR commands activate motor cortex and reinforce listening comprehension.",
    instruction: "Listen carefully! Simon says touch your elbow! Simon says wave to the Panama Canal! Simon says jump two times! Freeze! Only move if Simon says!",
    durationSec: 60,
    category: "Energizer",
  },
  {
    id: "pollera",
    title: "Pollera Dance Infinity 8s",
    icon: "🌺",
    neuroReason: "Continuous horizontal infinity figure-8s facilitate bilateral neural integration and focus.",
    instruction: "Hold imaginary pollera skirt ruffles in both hands. Draw smooth horizontal figure-8 infinity loops in the air from left to right across your center. Follow your hands with your eyes.",
    durationSec: 60,
    category: "Midline Crossing",
  },
];

// Classroom Chants
interface ClassroomChant {
  title: string;
  type: string;
  lyrics: string[];
  gestures: string;
}

const CLASSROOM_CHANTS: ClassroomChant[] = [
  {
    title: "Morning English Welcome Chant",
    type: "Greeting & Energizer",
    lyrics: [
      "Good morning, good morning, to you and to me!",
      "We are ready for English, as happy as can be!",
      "Clap your hands (clap-clap-clap)!",
      "Stomp your feet (stomp-stomp-stomp)!",
      "Let's learn together, take a seat!",
    ],
    gestures: "Clap hands three times, stomp feet three times, sit down smiling.",
  },
  {
    title: "Panama Weather Check Chant",
    type: "Daily Routine",
    lyrics: [
      "Look out the window, what do you see?",
      "Is it sunny or rainy in Panama today?",
      "The sun is shining bright (bright, bright, bright)!",
      "Or the rain is falling down (splash, splash, splash)!",
      "Today is a wonderful English day!",
    ],
    gestures: "Put hand over eyes like binoculars, make sun circle in the air, or wiggle fingers down for rain.",
  },
  {
    title: "Waterfall Attention-Getter",
    type: "Call & Response (Transition)",
    lyrics: [
      "Teacher: Waterfall, waterfall!",
      "Students: Shhhhh... shhhhh... quiet, please!",
      "Teacher: 1, 2, 3, eyes on me!",
      "Students: 1, 2, eyes on you!",
    ],
    gestures: "Wiggle fingers downward from head to chest while making the gentle shhh sound.",
  },
  {
    title: "Clean-Up & Materials Song",
    type: "Classroom Management",
    lyrics: [
      "Clean up, clean up, everybody everywhere!",
      "Clean up, clean up, show how much we care!",
      "Pencils in the box, papers in a pile,",
      "We can help our classroom with a big, bright smile!",
    ],
    gestures: "Pick up materials rhythmically and place neatly on desk.",
  },
  {
    title: "Goodbye & High-Five Chant",
    type: "Exit Routine",
    lyrics: [
      "See you later, alligator! (Chomp, chomp!)",
      "In a while, crocodile! (Smile, smile!)",
      "Thank you, teacher, thank you, friends!",
      "Our English adventure never ends! Goodbye!",
    ],
    gestures: "Clap hands like alligator jaws, wave both hands goodbye to classmate.",
  },
];

export const InteractiveToolkit: React.FC<InteractiveToolkitProps> = ({
  config,
  scenario,
  themeIndex,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    | "spanish_bridge"
    | "speech_lab"
    | "spin_wheel"
    | "flashcards"
    | "brain_breaks"
    | "passports"
    | "phonics"
    | "chants"
    | "worksheet"
    | "rubric"
    | "scripts"
    | "tickets"
  >("spanish_bridge");

  const [flippedCard, setFlippedCard] = useState<number | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<number>(0.85);

  // Rubric Evaluator State
  const [studentName, setStudentName] = useState<string>("María Rodríguez");
  const [rubricScores, setRubricScores] = useState({
    vocabulary: 5,
    pronunciation: 4,
    grammar: 4,
    interaction: 5,
  });

  // Brain Break Timer State
  const [selectedActivity, setSelectedActivity] = useState<BrainBreakActivity>(BRAIN_BREAK_ACTIVITIES[0]);
  const [timerSeconds, setTimerSeconds] = useState<number>(60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const timerRef = useRef<any>(null);

  // Phonics Game State
  const [phonicsQuizIndex, setPhonicsQuizIndex] = useState<number>(0);
  const [phonicsSelectedWord, setPhonicsSelectedWord] = useState<string | null>(null);
  const [phonicsFeedback, setPhonicsFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [phonicsScore, setPhonicsScore] = useState<number>(0);

  // Mission Passport State (5 lessons)
  const [stampedMissions, setStampedMissions] = useState<Record<number, boolean>>({
    1: true,
    2: false,
    3: false,
    4: false,
    5: false,
  });

  const themeName = scenario.temas[themeIndex] || scenario.temas[0] || scenario.nombre;
  const vocabFlashcards = buildScenarioFlashcards(scenario, themeName);
  const vocabWords = vocabFlashcards.map((card) => card.palabra || card.word);
  const gradeLabel = config ? GRADE_LABELS[config.gradeLevel] : "Primary EFL";
  const cefr = config ? GRADE_CEFR_MAP[config.gradeLevel] : "A1";

  useEffect(() => {
    setFlippedCard(null);
  }, [scenario.id]);

  // Play Web Audio API Chime Sound
  const playChimeSound = (freq = 659.25) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.3);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch {
      // Audio context might be restricted before user gesture
    }
  };

  // Timer Effect
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsTimerRunning(false);
            playChimeSound(880);
            confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isTimerRunning]);

  const handleStartTimer = () => {
    if (timerSeconds === 0) setTimerSeconds(selectedActivity.durationSec);
    setIsTimerRunning(true);
    playChimeSound(523.25);
  };

  const handlePauseTimer = () => {
    setIsTimerRunning(false);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(selectedActivity.durationSec);
  };

  const handleSelectActivity = (act: BrainBreakActivity) => {
    setSelectedActivity(act);
    setIsTimerRunning(false);
    setTimerSeconds(act.durationSec);
  };

  // Text-to-Speech function
  const speakText = (text: string, rate = audioSpeed) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = rate;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Phonics Quiz Handler
  const handlePhonicsChoice = (chosenWord: string, correctWord: string) => {
    setPhonicsSelectedWord(chosenWord);
    if (chosenWord.toLowerCase() === correctWord.toLowerCase()) {
      setPhonicsFeedback("correct");
      setPhonicsScore((prev) => prev + 1);
      playChimeSound(784);
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
    } else {
      setPhonicsFeedback("incorrect");
    }
  };

  // Mission Stamp Handler
  const toggleMissionStamp = (missionNum: number) => {
    setStampedMissions((prev) => {
      const nextState = !prev[missionNum];
      if (nextState) {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        playChimeSound(880);
      }
      return { ...prev, [missionNum]: nextState };
    });
  };

  // Calculate Panamanian MEDUCA Grade (1.0 to 5.0 scale)
  const totalPoints =
    rubricScores.vocabulary +
    rubricScores.pronunciation +
    rubricScores.grammar +
    rubricScores.interaction;
  const meducaGrade = (1.0 + (totalPoints / 20) * 4.0).toFixed(1);

  const getGradeCategory = (gradeNum: number) => {
    if (gradeNum >= 4.5)
      return { label: "5.0 - EXCELENTE", color: "bg-emerald-900/80 text-emerald-300 border-emerald-500/50" };
    if (gradeNum >= 4.0)
      return { label: `${gradeNum} - BUENO`, color: "bg-cyan-900/80 text-cyan-300 border-cyan-500/50" };
    if (gradeNum >= 3.0)
      return { label: `${gradeNum} - REGULAR / SATISFECHO`, color: "bg-amber-900/80 text-amber-300 border-amber-500/50" };
    return { label: `${gradeNum} - NECESITA APOYO`, color: "bg-rose-900/80 text-rose-300 border-rose-500/50" };
  };

  const isPreschool = config.gradeLevel === "pre-k" || config.gradeLevel === "kinder";
  const isEarlyPrimary = config.gradeLevel === "1st" || config.gradeLevel === "2nd";
  const missionV1 = vocabWords[0] || themeName;
  const missionV2 = vocabWords[1] || "friend";

  const missionsList = isPreschool
    ? [
        {
          num: 1,
          title: "Misión 1: Oído Mágico (Song & Point)",
          focus: "Listening & TPR Gesture Recognition",
          badge: "🎧 Ear Scout Badge",
          canDo: `Point or jump when hearing 2 words from "${themeName}".`,
          evidence: "Teacher observation during song / picture pointing",
        },
        {
          num: 2,
          title: "Misión 2: Paseo de Imágenes (Picture Walk)",
          focus: "Visual Story Comprehension",
          badge: "📖 Story Explorer Badge",
          canDo: `Point to ${missionV1} or ${missionV2} on the big story picture.`,
          evidence: "Pointing & smiling response in story circle",
        },
        {
          num: 3,
          title: "Misión 3: Eco Alegre (Happy Echo)",
          focus: "Oral Imitation (1–2 Words + Gesture)",
          badge: "🗣️ Speaking Star Badge",
          canDo: `Say 1–2 words from "${themeName}" with a puppet or buddy.`,
          evidence: "Playful oral echo with gesture",
        },
        {
          num: 4,
          title: "Misión 4: Pequeño Artista (Draw & Show)",
          focus: "Pre-Literacy Drawing & Fine-Motor Expression",
          badge: "🎨 Art Creator Badge",
          canDo: `Draw or color "${themeName}" and name your picture aloud (no writing test).`,
          evidence: "Completed drawing or sticker mat",
        },
        {
          num: 5,
          title: "Misión 5: Amigo Ayudante (Helper Circle)",
          focus: "Gestural Mediation & Sharing",
          badge: "🌟 Panama Helper Badge",
          canDo: `Show your "${scenario.proyecto.split("-")[0]}" art with a friendly gesture.`,
          evidence: "Participation in the sharing circle",
        },
      ]
    : isEarlyPrimary
    ? [
        {
          num: 1,
          title: "Misión 1: Escucha Estelar (Audio Radar)",
          focus: "Listening & Picture-Word Matching",
          badge: "🎧 Ear Scout Badge",
          canDo: `Circle or point to 3 words heard about "${themeName}".`,
          evidence: "Visual listening sheet",
        },
        {
          num: 2,
          title: "Misión 2: Detective de Palabras (Word Finder)",
          focus: "Illustrated Mini-Story Recognition",
          badge: "📖 Reading Pioneer Badge",
          canDo: `Match 2 picture clues with words from "${scenario.nombre}".`,
          evidence: "Circled target words in mini-story",
        },
        {
          num: 3,
          title: "Misión 3: Dúo Dinámico (Mini-Dialogue)",
          focus: "Guided Speaking (2 Short Turns)",
          badge: "🗣️ Speaking Champion Badge",
          canDo: `Practice 2 short turns with a buddy using picture cards.`,
          evidence: "Partner oral check",
        },
        {
          num: 4,
          title: "Misión 4: Banco de Palabras (Label & Frame)",
          focus: "Picture Labeling & Short Sentence Frames",
          badge: "✍️ Word Builder Badge",
          canDo: `Label 2 drawings and finish 1–2 short frames using the Word Bank.`,
          evidence: "Labeled drawing / mini-card",
        },
        {
          num: 5,
          title: "Misión 5: Proyecto en Equipo (Show & Tell)",
          focus: "Visual Mediation & Project Sharing",
          badge: "🌟 Panama Ambassador Badge",
          canDo: `Show "${scenario.proyecto.split("-")[0]}" pointing to key words.`,
          evidence: "Collaborative display & oral sharing",
        },
      ]
    : [
        {
          num: 1,
          title: "Misión 1: Escucha Estelar (Audio Radar)",
          focus: "Listening Comprehension & Vocabulary Recognition",
          badge: "🎧 Ear Scout Badge",
          canDo: `Identify 3 key vocabulary words from audio track about "${themeName}".`,
          evidence: "Completed listening bingo / visual match",
        },
        {
          num: 2,
          title: "Misión 2: Explorador Lector (Word Detective)",
          focus: "Reading & Text Clue Searching",
          badge: "📖 Reading Pioneer Badge",
          canDo: `Locate 2 specific facts in the short text about "${scenario.nombre}".`,
          evidence: "Circled target words & answered 1 comprehension clue",
        },
        {
          num: 3,
          title: "Misión 3: Campeón del Diálogo (Dialogue Star)",
          focus: "Speaking Fluency & Interactive Role-Play",
          badge: "🗣️ Speaking Champion Badge",
          canDo: `Execute 3 conversational turns with a classmate using: "${scenario.gramatica.split("(")[0]}".`,
          evidence: "Successful pair performance in front of teacher or peer",
        },
        {
          num: 4,
          title: "Misión 4: Mago de la Escritura (Writing Wizard)",
          focus: "Organized Writing & Sentence Building",
          badge: "✍️ Author Quill Badge",
          canDo: `Write ${config.gradeLevel === "3rd" || config.gradeLevel === "4th" ? "2–3 guided sentences" : "3–5 structured sentences"} applying target vocabulary and grammar.`,
          evidence: "Written entry in student portfolio or worksheet",
        },
        {
          num: 5,
          title: "Misión 5: Maestro del Proyecto 21st Century",
          focus: "Culminating Project Mediation & Presentation",
          badge: "🌟 Panama Ambassador Badge",
          canDo: `Present group project (${scenario.proyecto.split("-")[0]}) using visual & English mediation cues.`,
          evidence: "Final rubric score ≥ 3.0 and collaborative product display",
        },
      ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Navigation Sub-Tabs Bar */}
      <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-2xl p-2 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shadow-xs transition-colors">
        <div className="flex items-center gap-1.5 min-w-max">
          <button
            onClick={() => setActiveSubTab("spanish_bridge")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "spanish_bridge"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Languages className="w-3.5 h-3.5 text-indigo-400" />
            <span>Puente L1 Español</span>
          </button>

          <button
            onClick={() => setActiveSubTab("speech_lab")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "speech_lab"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Mic className="w-3.5 h-3.5 text-sky-400" />
            <span>Laboratorio de Voz</span>
          </button>

          <button
            onClick={() => setActiveSubTab("spin_wheel")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "spin_wheel"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>Rueda de Participación</span>
          </button>

          <button
            onClick={() => setActiveSubTab("flashcards")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "flashcards"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Flashcards ({vocabWords.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("brain_breaks")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "brain_breaks"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Brain className="w-3.5 h-3.5 text-amber-400" />
            <span>Brain Breaks (Neurociencia)</span>
          </button>

          <button
            onClick={() => setActiveSubTab("passports")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "passports"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Pasaporte de Misiones</span>
          </button>

          <button
            onClick={() => setActiveSubTab("phonics")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "phonics"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Fonética & Pares Mínimos</span>
          </button>

          <button
            onClick={() => setActiveSubTab("chants")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "chants"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Rutinas & Rimas</span>
          </button>

          <button
            onClick={() => setActiveSubTab("worksheet")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "worksheet"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Ficha de Trabajo</span>
          </button>

          <button
            onClick={() => setActiveSubTab("rubric")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "rubric"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Rúbrica MEDUCA 1.0-5.0</span>
          </button>

          <button
            onClick={() => setActiveSubTab("scripts")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "scripts"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Role-Play Diálogos</span>
          </button>

          <button
            onClick={() => setActiveSubTab("tickets")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === "tickets"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Exit Tickets</span>
          </button>
        </div>

        <span className="text-xs text-[#004080] dark:text-sky-300 font-bold px-3 py-1 rounded-full bg-blue-50 dark:bg-[#004080]/30 border border-blue-200 dark:border-sky-500/30 hidden xl:inline shrink-0">
          "{themeName}" • {cefr}
        </span>
      </div>

      {/* Sub-Tab: Spanish L1 Transfer & Bridge Lab */}
      {activeSubTab === "spanish_bridge" && (
        <SpanishBridgeLab scenario={scenario} themeIndex={themeIndex} config={config} />
      )}

      {/* Sub-Tab: Speech Recognition & Pronunciation Lab */}
      {activeSubTab === "speech_lab" && (
        <SpeechPracticeLab scenario={scenario} themeIndex={themeIndex} config={config} />
      )}

      {/* Sub-Tab: Classroom Participation Spin Wheel */}
      {activeSubTab === "spin_wheel" && (
        <ClassroomSpinWheel scenario={scenario} themeIndex={themeIndex} config={config} />
      )}

      {/* Sub-Tab 1: Flashcards */}
      {activeSubTab === "flashcards" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
            <span>Click any card to flip and reveal translation, definition, and example. Click speaker icon for audio.</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-[11px]">Audio Speed:</span>
              <button
                onClick={() => setAudioSpeed(1.0)}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  audioSpeed === 1.0 ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400"
                }`}
              >
                1.0x Normal
              </button>
              <button
                onClick={() => setAudioSpeed(0.75)}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  audioSpeed === 0.75 ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400"
                }`}
              >
                0.75x Slow (EFL)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vocabFlashcards.map((card, idx) => {
              const isFlipped = flippedCard === idx;
              const word = card.palabra || card.word;
              return (
                <div
                  key={card.id || `${scenario.id}-${word}-${idx}`}
                  onClick={() => setFlippedCard(isFlipped ? null : idx)}
                  className="group relative min-h-[13.5rem] rounded-3xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 p-5 flex flex-col justify-between cursor-pointer transition-all shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-1"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-cyan-400 border border-slate-700">
                        Card #{idx + 1}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700/80">
                        {card.category}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (card.audio) {
                          new Audio(card.audio).play().catch(() => speakText(word));
                        } else {
                          speakText(word);
                        }
                      }}
                      className="p-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-900 transition-colors flex items-center gap-1 text-[10px] shrink-0"
                      title="Audio Pronunciation"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{audioSpeed}x</span>
                    </button>
                  </div>

                  {!isFlipped ? (
                    <div className="text-center py-3 flex flex-col items-center gap-2">
                      {card.foto ? (
                        <img
                          src={card.foto}
                          alt={word}
                          className="w-16 h-12 object-cover rounded-xl border border-slate-700"
                        />
                      ) : (
                        <div
                          className="w-12 h-10 rounded-xl bg-slate-800/80 border border-dashed border-slate-700 flex items-center justify-center text-slate-500"
                          title="Sin foto del escenario (placeholder)"
                        >
                          <ImageIcon className="w-4 h-4" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-xl font-black capitalize bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                          {word}
                        </h3>
                        {card.partOfSpeech && (
                          <span className="text-[10px] text-slate-400 font-semibold italic">
                            ({card.partOfSpeech})
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">Tap card to see translation & example</p>
                    </div>
                  ) : (
                    <div className="text-center py-2 space-y-1.5">
                      {card.translation && (
                        <p className="text-sm font-black text-amber-300 capitalize">
                          {card.translation}
                        </p>
                      )}
                      <p className="text-xs text-cyan-200/95 font-medium leading-snug">
                        {card.definition}
                      </p>
                      <p className="text-[11px] text-slate-300 italic leading-snug pt-0.5">
                        "{card.exampleSentence}"
                      </p>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-800/80">
                    <span>{card.escenario || scenario.id} Vocabulary</span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <RotateCw className="w-3 h-3 text-cyan-400" />
                      {isFlipped ? "Show Word" : "Flip Card"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Brain Breaks Station (Educational Neuroscience) */}
      {activeSubTab === "brain_breaks" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-slate-100">
                  Interactive Brain Break & Sensory Reset Station
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Educational Neuroscience Protocol: 60-second classroom movement at minute 20 to reset working memory & lower the affective filter
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-semibold">
              Stage 3 Cognitive Reset
            </span>
          </div>

          {/* Interactive Countdown Timer Banner */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-emerald-500/40 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
            <div className="flex items-center gap-5 text-center md:text-left">
              <div className="w-20 h-20 rounded-full bg-emerald-950/80 border-2 border-emerald-400/50 flex flex-col items-center justify-center text-emerald-300 shadow-lg shadow-emerald-500/20">
                <span className="text-2xl font-black font-mono">{timerSeconds}</span>
                <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-400">Sec</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">{selectedActivity.icon}</span>
                  <h4 className="text-base font-extrabold text-slate-100">{selectedActivity.title}</h4>
                </div>
                <p className="text-xs text-emerald-300 font-semibold mt-1">
                  Category: {selectedActivity.category} • 🧠 {selectedActivity.neuroReason}
                </p>
                <p className="text-xs text-slate-300 italic mt-1 max-w-xl">
                  "{selectedActivity.instruction}"
                </p>
              </div>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center gap-2 shrink-0">
              {!isTimerRunning ? (
                <button
                  onClick={handleStartTimer}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start 60s Break</span>
                </button>
              ) : (
                <button
                  onClick={handlePauseTimer}
                  className="px-5 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-amber-600/25 active:scale-95"
                >
                  <Pause className="w-4 h-4 fill-white" />
                  <span>Pause</span>
                </button>
              )}

              <button
                onClick={handleResetTimer}
                className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Reset Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => speakText(selectedActivity.instruction, 0.9)}
                className="p-2.5 rounded-2xl bg-cyan-950 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-900 transition-colors"
                title="Read aloud instructions"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Activity Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {BRAIN_BREAK_ACTIVITIES.map((act) => {
              const isSelected = selectedActivity.id === act.id;
              return (
                <div
                  key={act.id}
                  onClick={() => handleSelectActivity(act)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? "bg-emerald-950/40 border-emerald-500/80 shadow-lg shadow-emerald-500/10"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-2xl">{act.icon}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      act.category === "Energizer"
                        ? "bg-amber-950 text-amber-300 border border-amber-500/30"
                        : act.category === "Calming"
                        ? "bg-blue-950 text-blue-300 border border-blue-500/30"
                        : "bg-purple-950 text-purple-300 border border-purple-500/30"
                    }`}>
                      {act.category}
                    </span>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold text-slate-100">{act.title}</h5>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{act.instruction}</p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60">
                    <span>⏱️ 60 seconds</span>
                    <span className="text-emerald-400 font-semibold">{isSelected ? "● Active" : "Select"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Mission Passports & Gamified Badges */}
      {activeSubTab === "passports" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-bold text-slate-100">
                  Student Mission Passports & CEFR Badging Hub
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Gamified 5-Mission passport for {gradeLabel} ({cefr}) • Award badges, track Can-Do achievements, and print pocket passports
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-purple-600/20"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Pocket Passports (Sheet of 4)</span>
              </button>
            </div>
          </div>

          {/* Interactive Mission Tracker Board */}
          <div className="no-print grid grid-cols-1 md:grid-cols-5 gap-3">
            {missionsList.map((m) => {
              const isStamped = stampedMissions[m.num];
              return (
                <div
                  key={m.num}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                    isStamped
                      ? "bg-gradient-to-b from-purple-950/50 to-indigo-950/40 border-purple-500/60 shadow-lg shadow-purple-600/15"
                      : "bg-slate-950/70 border-slate-800"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-purple-300">
                        Lesson #{m.num}
                      </span>
                      {isStamped && (
                        <span className="text-emerald-400 text-xs font-black">✓ STAMPED</span>
                      )}
                    </div>
                    <h5 className="text-xs font-bold text-slate-100 leading-tight pt-1">{m.title}</h5>
                    <p className="text-[10px] text-purple-300 font-semibold">{m.badge}</p>
                    <p className="text-[11px] text-slate-300 leading-snug pt-1">{m.canDo}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 space-y-2">
                    <p className="text-[10px] text-slate-400 italic">Evidence: {m.evidence}</p>
                    <button
                      onClick={() => toggleMissionStamp(m.num)}
                      className={`w-full py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        isStamped
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                          : "bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/30"
                      }`}
                    >
                      <span>{isStamped ? "Stamped ✓" : "Stamp Mission"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Printable Pocket Passport Sheet (Renders 4 passports in a 2x2 grid for printing) */}
          <div className="meduca-page bg-white text-slate-900 font-sans space-y-4">
            <div className="no-print p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-900 flex items-center justify-between">
              <span><strong>Classroom Handout Preview:</strong> Click "Print Pocket Passports" to print a clean 4-student pocket card sheet on US Letter paper.</span>
              <span className="font-bold">4 Passports / Page</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((passIdx) => (
                <div key={passIdx} className="p-4 rounded-xl border-2 border-dashed border-slate-400 bg-white space-y-3 print-cutline">
                  <div className="flex justify-between items-start border-b border-slate-800 pb-1.5">
                    <div>
                      <span className="text-[9px] font-black tracking-wider uppercase text-slate-700 block leading-tight">
                        REPÚBLICA DE PANAMÁ • MEDUCA
                      </span>
                      <h4 className="text-xs font-black text-slate-900 leading-tight">
                        EFL STUDENT MISSION PASSPORT • {cefr}
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-900 text-white rounded">
                      {gradeLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[10px] border-b border-slate-200 pb-1.5">
                    <p><strong>Student:</strong> ___________________</p>
                    <p><strong>School:</strong> {config?.schoolName || "Escuela Primaria"}</p>
                    <p><strong>Scenario:</strong> {scenario.id}</p>
                    <p><strong>Theme:</strong> {themeName}</p>
                  </div>

                  {/* Stamp Circles */}
                  <div className="grid grid-cols-5 gap-1 text-center">
                    {missionsList.map((m) => (
                      <div key={m.num} className="border border-slate-300 rounded p-1 bg-slate-50 flex flex-col items-center justify-between h-20">
                        <span className="text-[8px] font-bold text-slate-600 leading-none">L#{m.num}</span>
                        <div className="w-8 h-8 rounded-full border border-dashed border-purple-600 flex items-center justify-center text-purple-800 font-black text-[9px] bg-purple-50">
                          ★
                        </div>
                        <span className="text-[7.5px] font-semibold text-slate-700 leading-tight line-clamp-1">{m.badge}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center text-[9px] text-slate-600 pt-1 border-t border-slate-200">
                    <span>Teacher: _______________________</span>
                    <span>✂ Cut along dashed lines</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 4: Phonics & Minimal Pairs Audio Lab */}
      {activeSubTab === "phonics" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-slate-100">
                  Phonics & Minimal Pairs Contrastive Pronunciation Lab
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Targeted phonemic awareness training for Spanish-speaking EFL students • Physical mouth & tongue placement guides
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-semibold">
              Scenario Focus: {scenario.pronunciacion}
            </span>
          </div>

          {/* Minimal Pairs Exploration Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEFAULT_MINIMAL_PAIRS.map((pair, idx) => (
              <div
                key={idx}
                className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-cyan-400">Contrast Pair #{idx + 1}</span>
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                    Phonetic Pair
                  </span>
                </div>

                {/* The Two Contrast Words */}
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 hover:border-cyan-500/40 transition-colors">
                    <span className="text-[10px] text-cyan-400 font-bold block">{pair.sound1}</span>
                    <h4 className="text-lg font-black text-slate-100 capitalize my-1">{pair.word1}</h4>
                    <button
                      onClick={() => speakText(pair.word1, 0.8)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyan-300 text-[11px] font-bold border border-cyan-500/30 transition-colors flex items-center gap-1 mx-auto"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 hover:border-cyan-500/40 transition-colors">
                    <span className="text-[10px] text-purple-400 font-bold block">{pair.sound2}</span>
                    <h4 className="text-lg font-black text-slate-100 capitalize my-1">{pair.word2}</h4>
                    <button
                      onClick={() => speakText(pair.word2, 0.8)}
                      className="px-2.5 py-1 rounded-lg bg-purple-950 hover:bg-purple-900 text-purple-300 text-[11px] font-bold border border-purple-500/30 transition-colors flex items-center gap-1 mx-auto"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>
                  </div>
                </div>

                {/* Articulatory Guidance */}
                <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80 text-[11px] space-y-1">
                  <p className="text-slate-300 font-medium"><strong>👄 Spanish Cue:</strong> {pair.tipEs}</p>
                  <p className="text-slate-400"><strong>English Tip:</strong> {pair.tipEn}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Classroom Listening "Ear Challenge" Game */}
          <div className="bg-slate-950 border border-cyan-500/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                  Classroom "Ear Challenge" Game
                </h4>
              </div>
              <span className="text-xs text-amber-300 font-bold">Score: {phonicsScore} pts</span>
            </div>
            <p className="text-xs text-slate-400">
              Click the audio button to hear the secret mystery word. Have your students raise their hand or click the correct word on the board!
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <button
                onClick={() => {
                  const targetWord = DEFAULT_MINIMAL_PAIRS[phonicsQuizIndex].word1;
                  speakText(targetWord, 0.75);
                }}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-cyan-600/20"
              >
                <Volume2 className="w-4 h-4" />
                <span>Play Mystery Sound</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePhonicsChoice(DEFAULT_MINIMAL_PAIRS[phonicsQuizIndex].word1, DEFAULT_MINIMAL_PAIRS[phonicsQuizIndex].word1)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700"
                >
                  Option A: "{DEFAULT_MINIMAL_PAIRS[phonicsQuizIndex].word1}"
                </button>
                <button
                  onClick={() => handlePhonicsChoice(DEFAULT_MINIMAL_PAIRS[phonicsQuizIndex].word2, DEFAULT_MINIMAL_PAIRS[phonicsQuizIndex].word1)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700"
                >
                  Option B: "{DEFAULT_MINIMAL_PAIRS[phonicsQuizIndex].word2}"
                </button>
              </div>

              {phonicsFeedback && (
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    phonicsFeedback === "correct"
                      ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                      : "bg-rose-950 text-rose-300 border border-rose-500/40"
                  }`}>
                    {phonicsFeedback === "correct" ? "✓ Correct!" : "Try again!"}
                  </span>
                  <button
                    onClick={() => {
                      setPhonicsQuizIndex((prev) => (prev + 1) % DEFAULT_MINIMAL_PAIRS.length);
                      setPhonicsFeedback(null);
                      setPhonicsSelectedWord(null);
                    }}
                    className="text-xs text-cyan-400 underline font-semibold"
                  >
                    Next Pair →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 5: Classroom Routines & Chants */}
      {activeSubTab === "chants" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Music className="w-5 h-5 text-pink-400" />
                <h3 className="text-base font-bold text-slate-100">
                  Classroom Chants, Songs & Rhythm Bank
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Authentic rhythmic chants for transitions, morning circle, attention-getting, and farewells
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-pink-950 text-pink-300 border border-pink-500/30 font-semibold">
              Rhythm & Memory Cues
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CLASSROOM_CHANTS.map((chant, idx) => (
              <div
                key={idx}
                className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex justify-between items-start border-b border-slate-800 pb-2">
                    <div>
                      <h4 className="text-xs font-bold text-pink-300">{chant.title}</h4>
                      <span className="text-[10px] text-slate-400">{chant.type}</span>
                    </div>
                    <button
                      onClick={() => speakText(chant.lyrics.join(". "), 0.85)}
                      className="px-2.5 py-1 rounded-xl bg-pink-950 hover:bg-pink-900 text-pink-300 border border-pink-500/30 text-[11px] font-bold transition-colors flex items-center gap-1"
                      title="Chant speech synthesis"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Play Chant</span>
                    </button>
                  </div>

                  {/* Lyrics Box */}
                  <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 my-2 space-y-1">
                    {chant.lyrics.map((line, lIdx) => (
                      <p key={lIdx} className="text-xs text-slate-200 font-medium leading-relaxed italic">
                        "{line}"
                      </p>
                    ))}
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex items-center gap-2">
                  <span className="font-bold text-slate-300">Kinesthetic Gestures:</span>
                  <span>{chant.gestures}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-Tab 6: Printable Student Worksheet */}
      {activeSubTab === "worksheet" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="no-print flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100">Printable Student Worksheet Handout</h3>
              <p className="text-xs text-slate-400">Ready-to-print activity sheet with vocabulary, grammar, and creative production</p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-cyan-600/20"
            >
              <Printer className="w-4 h-4" />
              <span>Print Handout</span>
            </button>
          </div>

          <div className="meduca-page bg-white text-slate-900 p-6 md:p-8 rounded-2xl border border-slate-300 space-y-6 font-sans">
            {/* Handout Header */}
            <div className="border-b-2 border-slate-900 pb-3 text-xs space-y-2">
              <div className="flex justify-between items-center font-bold text-slate-900">
                <span>REPUBLIC OF PANAMA • MINISTRY OF EDUCATION</span>
                <span>ENGLISH WORKSHEET</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200 text-[11px]">
                <p><strong>Student Name:</strong> ________________________</p>
                <p><strong>Date:</strong> _______________</p>
                <p><strong>Grade:</strong> {gradeLabel} ({themeName})</p>
                <p><strong>Score:</strong> _____ / 20 pts</p>
              </div>
            </div>

            {/* Exercise 1 */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase text-slate-900 bg-slate-100 p-1.5 rounded border border-slate-200">
                {isPreschool
                  ? "Part A: Look, Listen & Circle (Draw a Circle with Teacher)"
                  : isEarlyPrimary
                  ? "Part A: Word Bank — Look, Say & Circle (5 pts)"
                  : "Part A: Vocabulary Unscramble & Meaning (5 pts)"}
              </h4>
              {isPreschool ? (
                <>
                  <p className="text-xs text-slate-600">Point to and circle the picture word your teacher says aloud:</p>
                  <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                    {vocabWords.slice(0, 4).map((w, idx) => (
                      <div key={idx} className="p-3 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-between bg-slate-50">
                        <span className="font-bold text-sm text-cyan-950">{idx + 1}. {w}</span>
                        <span className="text-slate-400">◯ Draw / Stick</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : isEarlyPrimary ? (
                <>
                  <p className="text-xs text-slate-600">Say each word aloud with a partner and circle the ones you can use today:</p>
                  <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
                    {vocabWords.slice(0, 4).map((w, idx) => (
                      <div key={idx} className="p-2.5 border border-slate-300 rounded-lg flex justify-between items-center bg-slate-50">
                        <span className="font-bold text-cyan-950">{idx + 1}. {w}</span>
                        <span className="text-slate-400">☐ Read  ☐ Draw</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs text-slate-600">Unscramble the target vocabulary words from today's scenario:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    {vocabWords.slice(0, 4).map((w, idx) => {
                      const letters = w.split("");
                      const scrambled = letters.length > 2 ? [...letters.slice(1).reverse(), letters[0]].join("") : w;
                      return (
                        <div key={idx} className="p-2 border border-slate-300 rounded flex justify-between items-center bg-slate-50">
                          <span>{idx + 1}. <strong className="uppercase font-mono tracking-wider text-cyan-900">{scrambled}</strong></span>
                          <span className="text-slate-400 font-mono">→ _______________</span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Exercise 2 */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase text-slate-900 bg-slate-100 p-1.5 rounded border border-slate-200">
                {isPreschool
                  ? "Part B: Listen, Act & Smile! (Oral TPR Check)"
                  : "Part B: Target Structure Practice (10 pts)"}
              </h4>
              {isPreschool ? (
                <div className="space-y-2 text-xs pt-1">
                  <p className="text-slate-600">Teacher calls the word; child points, acts it out, and colors the happy face:</p>
                  {vocabWords.slice(0, 3).map((w, idx) => (
                    <div key={idx} className="p-2.5 border border-slate-200 rounded-lg flex items-center justify-between">
                      <span>{idx + 1}. Show me & say: <strong>"{w}!"</strong></span>
                      <span>🙂  |  😐</span>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <p className="text-xs text-slate-600">
                    Use the Word Bank ({vocabWords.slice(0, 4).join(", ")}) and structure:{" "}
                    <span className="font-mono bg-cyan-50 px-1 text-cyan-900 font-bold">{scenario.gramatica.split("(")[0]}</span>
                  </p>
                  <div className="space-y-2 text-xs pt-1">
                    <p className="p-2 border border-slate-200 rounded">
                      1. {isEarlyPrimary ? `I see ____________________ (${missionV1} / ${missionV2}).` : `In "${themeName}", we practice ____________________ using ${missionV1}.`}
                    </p>
                    <p className="p-2 border border-slate-200 rounded">
                      2. {isEarlyPrimary ? `Look at my ____________________!` : `With my partner, I can share ideas about ____________________.`}
                    </p>
                    {!isEarlyPrimary && (
                      <p className="p-2 border border-slate-200 rounded">
                        3. Our group project ({scenario.proyecto.split("-")[0].trim()}) shows ____________________.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Exercise 3: Creative Action / Drawing Box */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase text-slate-900 bg-slate-100 p-1.5 rounded border border-slate-200">
                {isPreschool
                  ? "Part C: Draw, Color & Say! (Pre-Literacy)"
                  : "Part C: Project Drawing & Expression (5 pts)"}
              </h4>
              <p className="text-xs text-slate-600">
                {isPreschool
                  ? `Draw or paste stickers for "${themeName}" (${scenario.proyecto.split("-")[0].trim()}) and tell your teacher 1–2 English words!`
                  : isEarlyPrimary
                  ? `Draw a picture for "${themeName}" and label 2 words from the Word Bank:`
                  : `Draw a simple sketch representing the unit project (${scenario.proyecto.split("-")[0]}) and write 1–2 complete sentences below:`}
              </p>
              <div className="h-28 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 text-xs italic">
                [ Student Drawing Area ]
              </div>
              {isPreschool ? (
                <p className="text-xs pt-1 text-slate-600">Oral Check (teacher circles):  Pointed  •  Said 1 word  •  Smiled & shared</p>
              ) : isEarlyPrimary ? (
                <p className="text-xs pt-2">My words: 1) ________________________   2) ________________________</p>
              ) : (
                <p className="text-xs pt-2">My sentence: __________________________________________________________________________</p>
              )}
            </div>

            {/* Teacher Signature / Evaluation Footer */}
            <div className="pt-4 border-t border-slate-300 flex justify-between items-center text-xs text-slate-700">
              <p><strong>Teacher Signature:</strong> ____________________________</p>
              <p><strong>Teacher Comments:</strong> ____________________________</p>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 7: MEDUCA 1.0-5.0 Grade Rubric */}
      {activeSubTab === "rubric" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="no-print flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-100">MEDUCA 1.0 - 5.0 Oral & Project Grading Rubric</h3>
              <p className="text-xs text-slate-400">Official Panamanian 5-point evaluation scale for Stage 4 Performance & Stage 5 Projects</p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-cyan-600/20"
            >
              <Printer className="w-4 h-4" />
              <span>Print Official Rubric Card</span>
            </button>
          </div>

          <div className="no-print grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Interactive Score Selector */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-300 font-bold">Student Name:</span>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 flex-1 font-semibold"
                />
              </div>

              <div className="space-y-3 text-xs">
                {/* Criterion 1 */}
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">1. Vocabulary & Range (1-5 pts)</span>
                    <span className="text-cyan-400 font-bold">{rubricScores.vocabulary} pts</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Uses scenario vocabulary ({scenario.vocabulario.split(',').slice(0, 3).join(',')}) accurately in speech.</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((pts) => (
                      <button
                        key={pts}
                        onClick={() => setRubricScores({ ...rubricScores, vocabulary: pts })}
                        className={`flex-1 py-1 rounded-lg font-bold text-xs transition-all ${
                          rubricScores.vocabulary === pts ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Criterion 2 */}
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">2. Pronunciation & Intonation (1-5 pts)</span>
                    <span className="text-cyan-400 font-bold">{rubricScores.pronunciation} pts</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Clear articulation of phonemes ({scenario.pronunciacion}).</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((pts) => (
                      <button
                        key={pts}
                        onClick={() => setRubricScores({ ...rubricScores, pronunciation: pts })}
                        className={`flex-1 py-1 rounded-lg font-bold text-xs transition-all ${
                          rubricScores.pronunciation === pts ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Criterion 3 */}
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">3. Grammar & Sentence Structure (1-5 pts)</span>
                    <span className="text-cyan-400 font-bold">{rubricScores.grammar} pts</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Applies target grammar structure ({scenario.gramatica.split('(')[0]}).</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((pts) => (
                      <button
                        key={pts}
                        onClick={() => setRubricScores({ ...rubricScores, grammar: pts })}
                        className={`flex-1 py-1 rounded-lg font-bold text-xs transition-all ${
                          rubricScores.grammar === pts ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Criterion 4 */}
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">4. Task Completion & Interaction (1-5 pts)</span>
                    <span className="text-cyan-400 font-bold">{rubricScores.interaction} pts</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Participates actively in pair role-play or project presentation.</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((pts) => (
                      <button
                        key={pts}
                        onClick={() => setRubricScores({ ...rubricScores, interaction: pts })}
                        className={`flex-1 py-1 rounded-lg font-bold text-xs transition-all ${
                          rubricScores.interaction === pts ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Calculated Grade Display Box */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                  OFFICIAL MEDUCA GRADE
                </span>
                <h4 className="text-lg font-extrabold text-slate-100">{studentName || "Student"}</h4>
                <p className="text-xs text-slate-400">Scenario: {scenario.id} • {themeName}</p>
              </div>

              <div className="text-center py-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs text-slate-400">Raw Points: {totalPoints} / 20</span>
                <div className="text-4xl font-black text-cyan-400">{meducaGrade}</div>
                <div className={`text-xs font-bold px-3 py-1 rounded-full border inline-block ${getGradeCategory(parseFloat(meducaGrade)).color}`}>
                  {getGradeCategory(parseFloat(meducaGrade)).label}
                </div>
              </div>

              <div className="text-[11px] text-slate-400 space-y-1 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                <p><strong>Panama Formula:</strong> Grade = 1.0 + (Total Pts / 20) * 4.0</p>
                <p><strong>Passing Score:</strong> 3.0 / 5.0 minimum</p>
              </div>
            </div>
          </div>

          {/* Official Printable Rubric Report Canvas */}
          <div className="meduca-page bg-white text-slate-900 p-6 md:p-8 rounded-2xl border border-slate-300 space-y-4 font-sans">
            <div className="border-b-2 border-slate-900 pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black uppercase text-cyan-900 tracking-wider">
                    REPÚBLICA DE PANAMÁ • MINISTERIO DE EDUCACIÓN
                  </span>
                  <h4 className="text-base font-black text-slate-900">
                    OFFICIAL MEDUCA EFL SPEAKING & PERFORMANCE EVALUATION RUBRIC
                  </h4>
                  <p className="text-xs text-slate-600">
                    Regional Directorate: {config.region.toUpperCase()} • School: {config.schoolName}
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-bold text-slate-900">{gradeLabel}</p>
                  <p className="text-cyan-800 font-bold">CEFR: {cefr}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs border-b border-slate-200 pb-2">
              <p><strong>Student:</strong> {studentName || "____________________"}</p>
              <p><strong>Teacher:</strong> {config.teacherName}</p>
              <p><strong>Scenario:</strong> {scenario.id} ({scenario.nombre})</p>
              <p><strong>Theme:</strong> {themeName}</p>
            </div>

            <table className="w-full text-xs border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-100 text-slate-900">
                  <th className="p-2 border border-slate-400 text-left w-1/4">Evaluation Criterion</th>
                  <th className="p-2 border border-slate-400 text-left w-2/4">Curricular Descriptor</th>
                  <th className="p-2 border border-slate-400 text-center w-1/4">Assigned Points</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border border-slate-400 font-bold">1. Vocabulary & Range</td>
                  <td className="p-2 border border-slate-400">Accurately uses target vocabulary: {scenario.vocabulario}</td>
                  <td className="p-2 border border-slate-400 text-center font-bold text-cyan-900">{rubricScores.vocabulary} / 5 pts</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-400 font-bold">2. Pronunciation & Intonation</td>
                  <td className="p-2 border border-slate-400">Articulates phonemes clearly: {scenario.pronunciacion}</td>
                  <td className="p-2 border border-slate-400 text-center font-bold text-cyan-900">{rubricScores.pronunciation} / 5 pts</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-400 font-bold">3. Grammar & Accuracy</td>
                  <td className="p-2 border border-slate-400">Constructs correct sentence frames: {scenario.gramatica}</td>
                  <td className="p-2 border border-slate-400 text-center font-bold text-cyan-900">{rubricScores.grammar} / 5 pts</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-400 font-bold">4. Task Interaction</td>
                  <td className="p-2 border border-slate-400">Active participation in pair communicative performance / project</td>
                  <td className="p-2 border border-slate-400 text-center font-bold text-cyan-900">{rubricScores.interaction} / 5 pts</td>
                </tr>
                <tr className="bg-cyan-50 font-bold text-slate-900">
                  <td className="p-2 border border-slate-400" colSpan={2}>
                    RAW SCORE SUM: {totalPoints} / 20 pts • PANAMANIAN OFFICIAL GRADE (1.0 - 5.0)
                  </td>
                  <td className="p-2 border border-slate-400 text-center text-sm font-black text-cyan-900">
                    {meducaGrade} / 5.0
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="pt-2 text-xs space-y-1">
              <p><strong>Qualitative Performance Level:</strong> <span className="font-bold uppercase">{getGradeCategory(parseFloat(meducaGrade)).label}</span> (Passing grade: 3.0)</p>
              <p><strong>Teacher Qualitative Feedback:</strong> __________________________________________________________________________</p>
            </div>

            <div className="pt-6 border-t border-slate-400 mt-4 grid grid-cols-2 gap-8 text-center text-xs">
              <div>
                <div className="border-b border-dashed border-slate-500 w-3/4 mx-auto mb-1 h-8" />
                <p className="font-bold">{config.teacherName}</p>
                <p className="text-[10px] text-slate-500">English Teacher Signature</p>
              </div>
              <div>
                <div className="border-b border-dashed border-slate-500 w-3/4 mx-auto mb-1 h-8" />
                <p className="font-bold">Principal / Academic Supervisor</p>
                <p className="text-[10px] text-slate-500">Approval & School Stamp</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 8: Role-Play Scripts */}
      {activeSubTab === "scripts" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="no-print flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-100">Classroom Pair Role-Play Scripts</h3>
              <p className="text-xs text-slate-400">Ready-to-use 3-line dialogue prompts for Stage 4 (Performance)</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                Target: {scenario.funciones.split(',')[0]}
              </span>
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Cue Cards</span>
              </button>
            </div>
          </div>

          <div className="meduca-page grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Dialogue Option 1 */}
            <div className="border-2 border-dashed border-slate-400 rounded-2xl p-5 bg-white text-slate-900 space-y-3 print-cutline">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <strong className="text-xs font-black text-cyan-900">DIALOGUE CUE CARD A</strong>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-bold">
                  {cefr} Basic Level
                </span>
              </div>
              <p className="text-[11px] text-slate-500 italic">Topic: {themeName} • Scenario {scenario.id}</p>
              <div className="space-y-2 text-xs text-slate-900 font-medium">
                <p>
                  <strong className="text-cyan-900 font-bold">Student A:</strong> Hello! Can you please help me with {vocabWords[0] || "this"}?
                </p>
                <p>
                  <strong className="text-indigo-900 font-bold">Student B:</strong> Yes, sure! First, we need to {scenario.gramatica.split('(')[0] || "do this"}.
                </p>
                <p>
                  <strong className="text-cyan-900 font-bold">Student A:</strong> Thank you! This is very {vocabWords[1] || "nice"}.
                </p>
              </div>
              <div className="flex justify-between items-center text-[9px] text-slate-500 pt-2 border-t border-slate-200">
                <span>MEDUCA EFL Pair Practice</span>
                <span>✂ Cut Card</span>
              </div>
            </div>

            {/* Dialogue Option 2 */}
            <div className="border-2 border-dashed border-slate-400 rounded-2xl p-5 bg-white text-slate-900 space-y-3 print-cutline">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <strong className="text-xs font-black text-cyan-900">DIALOGUE CUE CARD B</strong>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-bold">
                  {cefr} Expressive Level
                </span>
              </div>
              <p className="text-[11px] text-slate-500 italic">Topic: {themeName} • Scenario {scenario.id}</p>
              <div className="space-y-2 text-xs text-slate-900 font-medium">
                <p>
                  <strong className="text-purple-900 font-bold">Student A:</strong> Excuse me, how much is the {vocabWords[0] || "item"}?
                </p>
                <p>
                  <strong className="text-amber-900 font-bold">Student B:</strong> It is fresh and costs two balboas. Would you like one?
                </p>
                <p>
                  <strong className="text-purple-900 font-bold">Student A:</strong> Yes, please! Here you go.
                </p>
              </div>
              <div className="flex justify-between items-center text-[9px] text-slate-500 pt-2 border-t border-slate-200">
                <span>MEDUCA EFL Pair Practice</span>
                <span>✂ Cut Card</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 9: Exit Tickets */}
      {activeSubTab === "tickets" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="no-print flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100">Stage 5 Exit Tickets (Printable Slips)</h3>
              <p className="text-xs text-slate-400">Quick 2-minute formative assessment for student self-check</p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-cyan-600/20"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Slips (Sheet of 4)</span>
            </button>
          </div>

          <div className="meduca-page grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((slipNum) => (
              <div
                key={slipNum}
                className="border-2 border-dashed border-slate-400 rounded-2xl p-4 bg-white text-slate-900 text-xs space-y-2 print-cutline"
              >
                <div className="flex justify-between items-center font-bold text-cyan-950 border-b border-slate-300 pb-1">
                  <span>🎟️ EXIT TICKET #00{slipNum}</span>
                  <span className="text-[10px] text-slate-600 font-medium">Name: ____________________</span>
                </div>
                <p className="font-semibold text-slate-800">
                  Topic: {themeName} ({scenario.id}) • {gradeLabel}
                </p>
                <div className="space-y-1.5 pt-1 text-[11px] text-slate-700">
                  {isPreschool ? (
                    <>
                      <p>1. Draw your favorite word from "{themeName}" and say it aloud:</p>
                      <div className="h-12 border border-dashed border-slate-300 rounded-lg bg-slate-50" />
                    </>
                  ) : isEarlyPrimary ? (
                    <>
                      <p>1. Copy or circle 1 word: {vocabWords.slice(0, 3).join("  •  ")}</p>
                      <p>2. Draw a quick picture clue next to your word!</p>
                    </>
                  ) : (
                    <>
                      <p>1. Write ONE new word you learned today: ___________________</p>
                      <p>2. Complete the sentence: I can __________________________</p>
                    </>
                  )}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-200">
                  <span>Self Check: 🙂 I got it! | 😐 Need practice</span>
                  <span>✂ Cut Slip • MEDUCA EFL</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { Scenario, PlannerConfig } from "../types";
import {
  RotateCw,
  Sparkles,
  Users,
  Compass,
  Volume2,
  Plus,
  Trash2,
  Shuffle,
  Award,
  BookOpen,
} from "lucide-react";

interface ClassroomSpinWheelProps {
  scenario: Scenario;
  themeIndex: number;
  config?: PlannerConfig;
}

const DEFAULT_PANAMANIAN_STUDENTS = [
  "Abdiel",
  "Carlos",
  "Yarisbeth",
  "Kevin",
  "Katherine",
  "José",
  "Danna",
  "Luis",
  "Mileika",
  "Alexander",
];

export const ClassroomSpinWheel: React.FC<ClassroomSpinWheelProps> = ({
  scenario,
  themeIndex,
  config,
}) => {
  const themeName = scenario.temas[themeIndex];
  const vocabWords = scenario.vocabulario.split(", ").map((w) => w.trim());

  const [wheelMode, setWheelMode] = useState<"challenges" | "students">("challenges");

  // Speaking challenges dynamically contextualized for this scenario
  const defaultChallenges = [
    `Say 1 sentence with "${vocabWords[0] || "school"}"`,
    `Ask a classmate a question with "Do you...?"`,
    `Name 2 words related to "${themeName}"`,
    `Spell "${vocabWords[1] || "student"}" out loud!`,
    `Act out an action without speaking for others to guess!`,
    `Say: "I like learning English in Panama!"`,
    `Describe the weather today in 2 adjectives`,
    `High-five your partner and say "Good job!"`,
  ];

  const [items, setItems] = useState<string[]>(defaultChallenges);
  const [students, setStudents] = useState<string[]>(DEFAULT_PANAMANIAN_STUDENTS);
  const [newStudentInput, setNewStudentInput] = useState<string>("");

  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [selectedWinner, setSelectedWinner] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationAngleRef = useRef<number>(0);
  const angularVelocityRef = useRef<number>(0);
  const animationFrameRef = useRef<any>(null);

  // When switching modes, set the items list
  useEffect(() => {
    if (wheelMode === "challenges") {
      setItems(defaultChallenges);
    } else {
      setItems(students);
    }
    setSelectedWinner(null);
  }, [wheelMode, students]);

  // Audio Click Ticking Effect
  const playTickSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {}
  };

  const playFanfare = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.12);
        osc.stop(ctx.currentTime + idx * 0.12 + 0.4);
      });
    } catch {}
  };

  const colors = [
    "#004080",
    "#0d9488",
    "#d97706",
    "#7c3aed",
    "#0284c7",
    "#e11d48",
    "#16a34a",
    "#ca8a04",
    "#4f46e5",
    "#059669",
  ];

  // Draw the spinning wheel
  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = width / 2 - 12;

    ctx.clearRect(0, 0, width, height);

    const numSlices = items.length;
    if (numSlices === 0) return;
    const sliceAngle = (2 * Math.PI) / numSlices;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotationAngleRef.current);

    for (let i = 0; i < numSlices; i++) {
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      // Draw Slice
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      // Draw Slice Text
      ctx.save();
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px sans-serif";

      // Truncate long text
      const maxTextLen = 22;
      let text = items[i];
      if (text.length > maxTextLen) {
        text = text.slice(0, maxTextLen - 2) + "...";
      }

      ctx.fillText(text, radius - 15, 4);
      ctx.restore();
    }

    ctx.restore();

    // Draw Center Circle / Hub
    ctx.beginPath();
    ctx.arc(centerX, centerY, 24, 0, 2 * Math.PI);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#004080";
    ctx.stroke();

    // Center star / icon
    ctx.fillStyle = "#004080";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("★", centerX, centerY);

    // Draw Pointer Needle at the top (12 o'clock)
    ctx.beginPath();
    ctx.moveTo(centerX - 10, 8);
    ctx.lineTo(centerX + 10, 8);
    ctx.lineTo(centerX, 28);
    ctx.closePath();
    ctx.fillStyle = "#e11d48";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  useEffect(() => {
    drawWheel();
  }, [items]);

  const spin = () => {
    if (isSpinning || items.length === 0) return;
    setIsSpinning(true);
    setSelectedWinner(null);

    // Random initial angular velocity between 0.35 and 0.55 rad/frame
    angularVelocityRef.current = 0.35 + Math.random() * 0.2;

    let lastTickAngle = rotationAngleRef.current;

    const animate = () => {
      // Apply friction
      angularVelocityRef.current *= 0.985;
      rotationAngleRef.current += angularVelocityRef.current;

      // Check for tick sound on slice crossing
      const sliceAngle = (2 * Math.PI) / items.length;
      if (Math.abs(rotationAngleRef.current - lastTickAngle) >= sliceAngle / 2) {
        playTickSound();
        lastTickAngle = rotationAngleRef.current;
      }

      drawWheel();

      if (angularVelocityRef.current > 0.002) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        // Spin finished!
        setIsSpinning(false);
        angularVelocityRef.current = 0;

        // Calculate winning slice at 12 o'clock position (-PI/2)
        const totalAngle = (rotationAngleRef.current % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        const pointerAngle = (3 * Math.PI) / 2; // top position in standard trig
        const relativeAngle = (pointerAngle - totalAngle + 2 * Math.PI) % (2 * Math.PI);
        const winningIndex = Math.floor(relativeAngle / sliceAngle) % items.length;

        const winner = items[winningIndex];
        setSelectedWinner(winner);
        playFanfare();
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  const handleAddStudent = () => {
    if (newStudentInput.trim() && !students.includes(newStudentInput.trim())) {
      const updated = [...students, newStudentInput.trim()];
      setStudents(updated);
      setNewStudentInput("");
    }
  };

  const handleRemoveStudent = (nameToRemove: string) => {
    setStudents(students.filter((s) => s !== nameToRemove));
  };

  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6 text-slate-800 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Rueda de Participación & Retos Comunicativos
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dinámica gamificada para reducir el filtro afectivo y dinamizar la interacción en el aula MEDUCA
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
          <button
            onClick={() => setWheelMode("challenges")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              wheelMode === "challenges"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Retos de Habla</span>
          </button>
          <button
            onClick={() => setWheelMode("students")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              wheelMode === "students"
                ? "bg-[#004080] text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Selector de Alumnos</span>
          </button>
        </div>
      </div>

      {/* Main Wheel Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Canvas Wheel Column */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center space-y-4">
          <div className="relative p-2 rounded-full bg-slate-100 dark:bg-slate-900 border-4 border-slate-200 dark:border-slate-800 shadow-lg">
            <canvas
              ref={canvasRef}
              width={340}
              height={340}
              className="rounded-full cursor-pointer transition-transform"
              onClick={spin}
            />
          </div>

          <button
            onClick={spin}
            disabled={isSpinning}
            className="px-6 py-2.5 rounded-xl bg-[#004080] hover:bg-[#003366] text-white font-black text-sm transition-all shadow-md hover:scale-105 disabled:opacity-50 cursor-pointer flex items-center gap-2"
          >
            <RotateCw className={`w-4 h-4 ${isSpinning ? "animate-spin" : ""}`} />
            <span>{isSpinning ? "Girando Ruleta..." : "¡GIRAR RULETA!"}</span>
          </button>
        </div>

        {/* Results & Management Column */}
        <div className="lg:col-span-6 space-y-4">
          {/* Winner Showcase Card */}
          {selectedWinner ? (
            <div className="p-6 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 dark:border-amber-600 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  {wheelMode === "challenges" ? "¡Reto Seleccionado!" : "¡Estudiante Seleccionado!"}
                </span>
                <button
                  onClick={() => speakText(selectedWinner)}
                  className="p-1.5 rounded-lg bg-amber-200 dark:bg-amber-900 hover:bg-amber-300 text-amber-900 dark:text-amber-100 transition-colors"
                  title="Escuchar audio"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">
                "{selectedWinner}"
              </h3>

              <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                {wheelMode === "challenges"
                  ? "Pide a un voluntario o al estudiante en turno responder o actuar este reto en inglés."
                  : "¡Es tu turno de participar en la actividad comunicativa de hoy!"}
              </p>
            </div>
          ) : (
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-center space-y-2 text-xs text-slate-500">
              <Compass className="w-8 h-8 mx-auto text-slate-400 opacity-60" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                Haz clic en <strong>¡GIRAR RULETA!</strong> para sortear un reto o un estudiante al azar.
              </p>
              <p>
                Esta técnica lúdica reduce la ansiedad lingüística y asegura una participación equitativa.
              </p>
            </div>
          )}

          {/* Student Roster Editor (Visible only when in Students Mode) */}
          {wheelMode === "students" && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#004080] dark:text-sky-400" />
                Lista de Estudiantes ({students.length})
              </span>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newStudentInput}
                  onChange={(e) => setNewStudentInput(e.target.value)}
                  placeholder="Nombre de estudiante..."
                  className="flex-1 bg-white dark:bg-[#0b1329] border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 outline-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddStudent();
                  }}
                />
                <button
                  onClick={handleAddStudent}
                  className="px-3 py-1.5 rounded-xl bg-[#004080] text-white text-xs font-bold hover:bg-[#003366] transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                {students.map((st, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-medium bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-0.5 flex items-center gap-1.5"
                  >
                    <span>{st}</span>
                    <button
                      onClick={() => handleRemoveStudent(st)}
                      className="text-slate-400 hover:text-rose-500 transition-colors"
                      title="Eliminar"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

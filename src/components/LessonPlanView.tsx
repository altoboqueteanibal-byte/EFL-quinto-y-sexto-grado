import React, { useState, useEffect } from "react";
import { PlannerConfig, Scenario, LessonStageDetail } from "../types";
import { generateLessonPlan } from "../data/lessonGenerator";
import { getScenarioMaterials } from "../data/lessonDatabase";
import { exportSingleLessonToWord, exportAllLessonsToWord } from "../utils/exportUtils";
import {
  Brain,
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  FileText,
  Copy,
  Check,
  Printer,
  Download,
  Layers,
  Edit3,
  RotateCcw,
  Save,
  Headphones,
  MessageSquare,
  PenTool,
  Award,
  Volume2,
  VolumeX,
} from "lucide-react";

interface LessonPlanViewProps {
  config: PlannerConfig;
  scenario: Scenario;
  themeIndex: number;
  initialLessonNum?: number;
  onOpenAiCheck?: () => void;
}

export const LessonPlanView: React.FC<LessonPlanViewProps> = ({
  config,
  scenario,
  themeIndex,
  initialLessonNum = 1,
  onOpenAiCheck,
}) => {
  const [activeLessonNum, setActiveLessonNum] = useState<number>(initialLessonNum);
  const [activeSubView, setActiveSubView] = useState<"plan" | "materials" | "edit">("plan");
  const [copied, setCopied] = useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const themeName = scenario.temas[themeIndex];
  const defaultLessonPlan = generateLessonPlan(activeLessonNum, themeName, scenario);

  // Custom edited stages per lesson
  const storageKey = `meduca_custom_stages_${config.gradeLevel}_${scenario.id}_${themeIndex}_${activeLessonNum}`;
  const [editedStages, setEditedStages] = useState<LessonStageDetail[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : defaultLessonPlan.stages;
    } catch {
      return defaultLessonPlan.stages;
    }
  });

  // Re-sync stages when lesson or scenario changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setEditedStages(JSON.parse(saved));
      } else {
        setEditedStages(defaultLessonPlan.stages);
      }
    } catch {
      setEditedStages(defaultLessonPlan.stages);
    }
  }, [storageKey, activeLessonNum, scenario.id, themeIndex]);

  const lessonPlan = {
    ...defaultLessonPlan,
    stages: editedStages,
  };

  const materials = getScenarioMaterials(config.gradeLevel, scenario, themeName);
  const gradeLabel = config.gradeLevel === "6th" ? "6th Grade (A2.1)" : "5th Grade (A1.3)";

  const handleSaveStageEdits = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(editedStages));
      setActiveSubView("plan");
    } catch (err) {
      console.error("Failed to save stage edits", err);
    }
  };

  const handleResetStageEdits = () => {
    try {
      localStorage.removeItem(storageKey);
      setEditedStages(defaultLessonPlan.stages);
    } catch (err) {
      console.error("Failed to reset stage edits", err);
    }
  };

  const handleCopyPlan = () => {
    const textToCopy = `
MINISTRY OF EDUCATION • DIRECTORATE OF ${config.region.toUpperCase()}
SCHOOL: ${config.schoolName} | GRADE: ${gradeLabel} | TEACHER: ${config.teacherName}
LESSON PLAN #${activeLessonNum} - ${themeName}
--------------------------------------------------
SCENARIO: ${scenario.id} - ${scenario.nombre}
FOCUS: ${lessonPlan.focus}
OBJECTIVE: By the end of this lesson, students will be able to ${lessonPlan.objetivo}

STAGES (60 MINUTES TOTAL):
${lessonPlan.stages.map((st, i) => `${i + 1}. ${st.title} (${st.duration}): ${st.description}\n   [Neuroscience Insight]: ${st.neuroscienceTip}`).join('\n\n')}

FORMATIVE ASSESSMENT: ${lessonPlan.formativeAssessment}
HOMEWORK: ${lessonPlan.homework}
REMARKS: ${lessonPlan.teacherComments}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePlayTTS = (text: string) => {
    if (!("speechSynthesis" in window)) return;
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.85;
    u.onend = () => setIsPlayingAudio(false);
    u.onerror = () => setIsPlayingAudio(false);
    setIsPlayingAudio(true);
    window.speechSynthesis.speak(u);
  };

  const totalLessonsCount = Math.max(1, Math.min(7, config.weeklyHours || 7));
  const availableLessonNums = Array.from({ length: totalLessonsCount }, (_, i) => i + 1);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Lesson Selector & Actions Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shadow-lg">
        <div className="flex items-center gap-1.5 min-w-max">
          {availableLessonNums.map((num) => (
            <button
              key={num}
              onClick={() => {
                setActiveLessonNum(num);
                setActiveSubView("plan");
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeLessonNum === num
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 scale-102"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-slate-950/40 text-[11px] flex items-center justify-center font-mono">
                {num}
              </span>
              <span>Period / L{num}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs border-l border-slate-800 pl-4 shrink-0">
          {onOpenAiCheck && (
            <button
              onClick={onOpenAiCheck}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold transition-all flex items-center gap-1.5 shadow-md shadow-purple-600/20"
              title="Run AI MEDUCA & CEFR Quality & Alignment Check on this lesson"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>AI Plan Check</span>
            </button>
          )}

          <button
            onClick={() => exportSingleLessonToWord(config, scenario, themeIndex, activeLessonNum)}
            className="px-3 py-1.5 rounded-xl bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 transition-colors flex items-center gap-1.5 font-semibold"
            title={`Download Lesson #${activeLessonNum} Word document (.doc)`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Word (.doc)</span>
          </button>

          <button
            onClick={() => exportAllLessonsToWord(config, scenario, themeIndex)}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 transition-colors font-semibold"
            title={`Download complete ${totalLessonsCount}-period unit package as a single master Word document`}
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>All {totalLessonsCount} Periods (.doc)</span>
          </button>

          <button
            onClick={handleCopyPlan}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5 font-semibold"
            title="Copy Lesson Plan to clipboard as text for Word / Docs"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-cyan-400" />
                <span>Copy Plan Text</span>
              </>
            )}
          </button>

          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Sub-view toggle (Official Plan vs. Classroom Materials Studio vs. Stage Customizer) */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubView("plan")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubView === "plan"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Official 6-Stage Plan</span>
          </button>

          <button
            onClick={() => setActiveSubView("materials")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubView === "materials"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            {activeLessonNum === 1 && <Headphones className="w-3.5 h-3.5 text-amber-400" />}
            {activeLessonNum === 2 && <FileText className="w-3.5 h-3.5 text-blue-400" />}
            {activeLessonNum === 3 && <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />}
            {activeLessonNum === 4 && <PenTool className="w-3.5 h-3.5 text-purple-400" />}
            {activeLessonNum === 5 && <Award className="w-3.5 h-3.5 text-pink-400" />}
            <span>Classroom Scripts & Materials</span>
          </button>
        </div>

        <button
          onClick={() => setActiveSubView(activeSubView === "edit" ? "plan" : "edit")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubView === "edit"
              ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
              : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
          }`}
        >
          <Edit3 className="w-3.5 h-3.5 text-purple-400" />
          <span>{activeSubView === "edit" ? "Close Editor" : "Customize Stages"}</span>
        </button>
      </div>

      {/* 1. EDIT STAGES MODE */}
      {activeSubView === "edit" && (
        <div className="bg-slate-900 border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-black text-purple-300 flex items-center gap-2">
                <Edit3 className="w-4 h-4" />
                <span>Customize Lesson #{activeLessonNum} Action-Oriented Stages</span>
              </h3>
              <p className="text-xs text-slate-400">
                Modify instructions, timing, or neuroscience tips to suit your specific classroom dynamics.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetStageEdits}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5"
                title="Reset to official MEDUCA defaults"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
              <button
                onClick={handleSaveStageEdits}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Stage Changes</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {editedStages.map((st, idx) => (
              <div key={idx} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-cyan-300">
                    Stage {idx + 1}: {st.title.split(' - ')[1] || st.title}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <input
                      type="text"
                      value={st.duration}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditedStages((prev) => {
                          const copy = [...prev];
                          copy[idx] = { ...copy[idx], duration: val };
                          return copy;
                        });
                      }}
                      className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-center text-slate-200 text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Teacher Instructions & Student Action:
                  </label>
                  <textarea
                    rows={3}
                    value={st.description}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditedStages((prev) => {
                        const copy = [...prev];
                        copy[idx] = { ...copy[idx], description: val };
                        return copy;
                      });
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Neuroscience Rationale:
                  </label>
                  <input
                    type="text"
                    value={st.neuroscienceTip}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditedStages((prev) => {
                        const copy = [...prev];
                        copy[idx] = { ...copy[idx], neuroscienceTip: val };
                        return copy;
                      });
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 font-sans"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={handleSaveStageEdits}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/30 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Apply Changes to Lesson Plan</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. CLASSROOM MATERIALS STUDIO VIEW */}
      {activeSubView === "materials" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
          {activeLessonNum === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-black text-amber-300 flex items-center gap-2">
                    <Headphones className="w-4 h-4" />
                    <span>Lesson 1 Listening Script: {materials.listening.title}</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Use this authentic audio script for teacher read-aloud or interactive speech simulation.
                  </p>
                </div>

                <button
                  onClick={() =>
                    handlePlayTTS(
                      materials.listening.lines.map((l) => `${l.speaker} says: ${l.text}`).join(". ")
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    isPlayingAudio
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-amber-500 hover:bg-amber-400 text-slate-950"
                  }`}
                >
                  {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isPlayingAudio ? "Stop Audio" : "Play Teacher Read-Aloud"}</span>
                </button>
              </div>

              <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 space-y-2 font-mono text-xs">
                {materials.listening.lines.map((l, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-amber-400 font-bold shrink-0">{l.speaker}:</span>
                    <span className="text-slate-200 font-sans">"{l.text}"</span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 bg-amber-950/20 border border-amber-500/20 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-amber-300">
                  Total Physical Response (TPR) Kinesthetic Actions:
                </span>
                <ul className="space-y-1 text-xs text-slate-300">
                  {materials.listening.tprActions.map((a, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-amber-400">👉</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeLessonNum === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-black text-blue-300 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <span>Lesson 2 Reading Passage: {materials.reading.title}</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Handout story text and comprehension check.
                  </p>
                </div>

                <button
                  onClick={() => handlePlayTTS(materials.reading.storyText)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    isPlayingAudio
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-blue-600 hover:bg-blue-500 text-white"
                  }`}
                >
                  {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isPlayingAudio ? "Stop" : "Read Aloud"}</span>
                </button>
              </div>

              <div className="bg-slate-950 rounded-2xl p-5 border border-slate-800 text-xs md:text-sm text-slate-200 leading-relaxed space-y-3">
                <p className="font-bold text-cyan-300">{materials.reading.title}</p>
                <p className="text-slate-300 whitespace-pre-line">{materials.reading.storyText}</p>
              </div>
            </div>
          )}

          {activeLessonNum === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-black text-emerald-300 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    <span>Lesson 3 Pair Speaking Dialogue</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    {materials.speaking.scenarioContext}
                  </p>
                </div>

                <button
                  onClick={() =>
                    handlePlayTTS(
                      materials.speaking.lines.map((l) => `${l.speaker}: ${l.text}`).join(". ")
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    isPlayingAudio
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-emerald-600 hover:bg-emerald-500 text-white"
                  }`}
                >
                  {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isPlayingAudio ? "Stop" : "Play Dialogue"}</span>
                </button>
              </div>

              <div className="space-y-2">
                {materials.speaking.lines.map((l, i) => (
                  <div
                    key={i}
                    className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-start gap-2.5 text-xs"
                  >
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold shrink-0">
                      {l.speaker}
                    </span>
                    <span className="text-slate-200 font-medium">"{l.text}"</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeLessonNum === 4 && (
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-purple-300 flex items-center gap-2">
                  <PenTool className="w-4 h-4" />
                  <span>Lesson 4 Writing Scaffold & Model</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {materials.writing.prompt}
                </p>
              </div>

              <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 text-xs text-slate-200 font-mono whitespace-pre-line leading-relaxed">
                {materials.writing.writingModel}
              </div>
            </div>
          )}

          {activeLessonNum === 5 && (
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-pink-300 flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  <span>Lesson 5 Culminating Project & Peer Mediation</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {materials.project.title}
                </p>
              </div>

              <div className="p-4 bg-pink-950/20 border border-pink-500/20 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-pink-300">
                  Peer Mediation Phrasing Cues:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {materials.project.mediationPhrases.map((m, i) => (
                    <div key={i} className="p-2 bg-slate-950 rounded-lg text-[11px] text-pink-200 italic">
                      {m}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. OFFICIAL MEDUCA LESSON PLAN DOCUMENT CANVAS */}
      <div className="meduca-page bg-white text-slate-900 rounded-3xl p-6 md:p-10 shadow-2xl border border-slate-200/80 font-sans">
        {/* Header Header */}
        <div className="border-b-2 border-slate-900 pb-4 mb-6">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <span className="text-[10px] font-black tracking-widest text-cyan-900 uppercase">
                MINISTRY OF EDUCATION • DIRECTORATE OF {config.region.toUpperCase()}
              </span>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                LESSON PLANNER — LESSON #{activeLessonNum}
              </h2>
              <p className="text-xs font-bold text-cyan-800 mt-0.5">
                Primary Skill Focus: <span className="underline">{lessonPlan.focus}</span>
              </p>
            </div>
            <div className="text-right text-xs font-bold text-slate-600 bg-slate-100 p-2 rounded-xl border border-slate-200">
              <p>{config.schoolName}</p>
              <p className="text-cyan-900">{gradeLabel}</p>
            </div>
          </div>
        </div>

        {/* Lesson Overview Table */}
        <div className="mb-6 overflow-x-auto">
          <table className="w-full text-xs border-collapse border border-slate-300 rounded-xl overflow-hidden shadow-sm">
            <tbody>
              <tr className="border-b border-slate-300">
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left w-1/4 border-r border-slate-300">
                  Scenario ({scenario.id}):
                </th>
                <td className="p-2 font-bold text-slate-900 border-r border-slate-300">
                  {scenario.nombre}
                </td>
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300 w-1/6">
                  Theme:
                </th>
                <td className="p-2 font-bold text-cyan-900">{themeName}</td>
              </tr>
              <tr className="border-b border-slate-300">
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300">
                  Specific Objective:
                </th>
                <td className="p-2 font-medium text-slate-900" colSpan={3}>
                  By the end of this lesson, students will be able to {lessonPlan.objetivo}.
                </td>
              </tr>
              <tr className="bg-cyan-50/50">
                <th className="bg-cyan-100/70 text-cyan-950 font-bold p-2 text-left border-r border-slate-300">
                  Learning Outcome:
                </th>
                <td className="p-2 font-semibold text-cyan-950" colSpan={3}>
                  Demonstrate active oral/written production and comprehension of vocabulary ({scenario.vocabulario.split(', ').slice(0, 4).join(', ')}) using target grammar ({scenario.gramatica.split(',')[0]}).
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 6 Action-Oriented Lesson Stages */}
        <div className="mb-6 space-y-4">
          <h3 className="text-sm font-black uppercase text-cyan-950 tracking-wider flex items-center justify-between border-b-2 border-cyan-800 pb-1">
            <span>The Six Action-Oriented Lesson Stages</span>
            <span className="text-xs font-semibold text-slate-600 font-normal">
              Total Time: 60 Minutes
            </span>
          </h3>

          <div className="space-y-3">
            {lessonPlan.stages.map((stage, idx) => (
              <div
                key={idx}
                className="border border-slate-300 rounded-2xl overflow-hidden shadow-sm bg-slate-50/50 hover:border-cyan-500/50 transition-colors"
              >
                {/* Stage Header */}
                <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between text-xs font-bold">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 text-[10px] flex items-center justify-center font-black">
                      {idx + 1}
                    </span>
                    <span>{stage.title}</span>
                  </div>
                  <span className="bg-slate-800 text-cyan-300 px-2 py-0.5 rounded text-[10px] border border-slate-700">
                    ⏱️ {stage.duration}
                  </span>
                </div>

                {/* Stage Description Body */}
                <div className="p-3 text-xs text-slate-800 leading-relaxed border-b border-slate-200">
                  {stage.description}
                </div>

                {/* Neuroscience Tip Block */}
                <div className="p-2.5 bg-gradient-to-r from-cyan-50/90 to-sky-50/90 border-t border-cyan-200/80 flex items-start gap-2.5 text-[11px]">
                  <Brain className="w-4 h-4 text-cyan-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-cyan-950 font-black">
                      Educational Neuroscience Insight:
                    </strong>{" "}
                    <span className="text-slate-800 font-medium">{stage.neuroscienceTip}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Comments and Assessment Section */}
        <div className="mb-8">
          <h3 className="text-xs font-black uppercase text-cyan-950 tracking-wider mb-2 border-b border-slate-300 pb-1">
            Formative Assessment, Homework & Observations
          </h3>

          <table className="w-full text-xs border-collapse border border-slate-300 rounded-xl overflow-hidden shadow-sm">
            <tbody>
              <tr className="border-b border-slate-300">
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left w-1/3 border-r border-slate-300">
                  Formative Assessment Strategy:
                </th>
                <td className="p-2 text-slate-800 font-medium">{lessonPlan.formativeAssessment}</td>
              </tr>
              <tr className="border-b border-slate-300">
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300">
                  Reinforcement Homework Task:
                </th>
                <td className="p-2 text-slate-800 font-medium">{lessonPlan.homework}</td>
              </tr>
              <tr>
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300">
                  Teacher Post-Lesson Reflection / Notes:
                </th>
                <td className="p-2 text-slate-400 italic">
                  {lessonPlan.teacherComments}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Signatures */}
        <div className="pt-6 border-t-2 border-slate-900 mt-8">
          <div className="grid grid-cols-2 gap-8 text-center text-xs text-slate-700">
            <div>
              <div className="border-b-2 border-dashed border-slate-400 w-3/4 mx-auto mb-2 h-8" />
              <p className="font-bold text-slate-900">{config.teacherName}</p>
              <p className="text-[10px] text-slate-500 uppercase">EFL Teacher</p>
            </div>
            <div>
              <div className="border-b-2 border-dashed border-slate-400 w-3/4 mx-auto mb-2 h-8" />
              <p className="font-bold text-slate-900">English Department Head</p>
              <p className="text-[10px] text-slate-500 uppercase">Supervisor Approval</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

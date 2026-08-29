import React, { useState, useMemo } from "react";
import { GradeLevel, Scenario, PlannerConfig } from "../types";
import { escenariosData } from "../data/curriculumData";
import { getScenarioMaterials, detailedLessonDatabase } from "../data/lessonDatabase";
import {
  Search,
  BookOpen,
  Headphones,
  FileText,
  MessageSquare,
  PenTool,
  Award,
  Volume2,
  VolumeX,
  ArrowRight,
  Sparkles,
  Filter,
  Check,
  Copy,
  Layers,
  HelpCircle,
  Clock,
  Brain,
  Download,
} from "lucide-react";

interface LessonDatabaseExplorerProps {
  config: PlannerConfig;
  onSelectScenarioAndTheme: (scenario: Scenario, themeIndex: number, lessonNum?: number) => void;
  customScenarios?: Scenario[];
}

export const LessonDatabaseExplorer: React.FC<LessonDatabaseExplorerProps> = ({
  config,
  onSelectScenarioAndTheme,
  customScenarios = [],
}) => {
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(config.gradeLevel);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSkillFilter, setSelectedSkillFilter] = useState<number | "all">("all");
  const [activePreviewLessonNum, setActivePreviewLessonNum] = useState<number>(1);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Combine default scenarios with custom scenarios
  const allScenariosForGrade = useMemo(() => {
    const defaultList = escenariosData[selectedGrade] || [];
    const customList = customScenarios.filter((s) => (s as any).grade === selectedGrade || selectedGrade === config.gradeLevel);
    return [...defaultList, ...customList];
  }, [selectedGrade, customScenarios, config.gradeLevel]);

  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    allScenariosForGrade[0]?.id || "S1"
  );
  const [selectedThemeIndex, setSelectedThemeIndex] = useState<number>(0);

  const currentScenario = useMemo(() => {
    return (
      allScenariosForGrade.find((s) => s.id === selectedScenarioId) ||
      allScenariosForGrade[0]
    );
  }, [allScenariosForGrade, selectedScenarioId]);

  const currentTheme = currentScenario ? currentScenario.temas[selectedThemeIndex] || currentScenario.temas[0] : "";

  // Get full materials bank for current scenario
  const materials = useMemo(() => {
    if (!currentScenario) return null;
    return getScenarioMaterials(selectedGrade, currentScenario, currentTheme);
  }, [selectedGrade, currentScenario, currentTheme]);

  // Filter scenarios based on search query
  const filteredScenarios = useMemo(() => {
    if (!searchQuery.trim()) return allScenariosForGrade;
    const q = searchQuery.toLowerCase();
    return allScenariosForGrade.filter(
      (s) =>
        s.nombre.toLowerCase().includes(q) ||
        s.temas.some((t) => t.toLowerCase().includes(q)) ||
        s.vocabulario.toLowerCase().includes(q) ||
        s.gramatica.toLowerCase().includes(q) ||
        s.funciones.toLowerCase().includes(q) ||
        s.proyecto.toLowerCase().includes(q)
    );
  }, [allScenariosForGrade, searchQuery]);

  // Handle Text-to-Speech audio simulation
  const handlePlayAudio = (text: string) => {
    if (!("speechSynthesis" in window)) {
      alert("Text-to-Speech is not supported in this browser.");
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = speechRate;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };

  const skillTabs = [
    { num: 1, label: "Lesson 1: Listening & Audio Script", icon: Headphones, color: "text-amber-400 bg-amber-950/40 border-amber-500/30" },
    { num: 2, label: "Lesson 2: Reading Story & Guide", icon: FileText, color: "text-blue-400 bg-blue-950/40 border-blue-500/30" },
    { num: 3, label: "Lesson 3: Speaking & Role-Play", icon: MessageSquare, color: "text-emerald-400 bg-emerald-950/40 border-emerald-500/30" },
    { num: 4, label: "Lesson 4: Writing Frame & Model", icon: PenTool, color: "text-purple-400 bg-purple-950/40 border-purple-500/30" },
    { num: 5, label: "Lesson 5: Mediation & 21st-C Project", icon: Award, color: "text-pink-400 bg-pink-950/40 border-pink-500/30" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-cyan-950/70 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase tracking-wider">
                Curricular Database & Lesson Bank
              </span>
              <span className="text-xs text-slate-400">
                80+ Complete Lessons for Panama EFL
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">
              MEDUCA Authentic Lessons & Materials Hub
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl mt-1">
              Explore authentic classroom listening audio scripts, reading passages, dialogue role-plays, writing models, and project mediation guides ready for Panamanian 5th & 6th grade classrooms.
            </p>
          </div>

          {/* Grade Selector Toggle */}
          <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-700/80 shrink-0">
            <button
              onClick={() => {
                setSelectedGrade("5th");
                setSelectedScenarioId(escenariosData["5th"][0].id);
                setSelectedThemeIndex(0);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedGrade === "5th"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              5th Grade (A1.3)
            </button>
            <button
              onClick={() => {
                setSelectedGrade("6th");
                setSelectedScenarioId(escenariosData["6th"][0].id);
                setSelectedThemeIndex(0);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedGrade === "6th"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              6th Grade (A2.1)
            </button>
          </div>
        </div>

        {/* Search & Quick Filter Bar */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by topic, vocabulary, grammar (e.g., 'papaya', 'weather', 'past simple', 'chores')..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto no-scrollbar py-1">
            <button
              onClick={() => setSelectedSkillFilter("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedSkillFilter === "all"
                  ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/30"
                  : "bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60"
              }`}
            >
              All 5 Lessons
            </button>
            {skillTabs.map((tab) => (
              <button
                key={tab.num}
                onClick={() => {
                  setSelectedSkillFilter(tab.num);
                  setActivePreviewLessonNum(tab.num);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedSkillFilter === tab.num
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
                    : "bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span>L{tab.num}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-Column Browser Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Scenario & Unit Navigator */}
        <div className="lg:col-span-4 space-y-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <span>Unit Scenarios ({filteredScenarios.length})</span>
              </h3>
              <span className="text-[10px] text-slate-400">
                Grade {selectedGrade}
              </span>
            </div>

            <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1 no-scrollbar">
              {filteredScenarios.map((sc) => {
                const isSelected = sc.id === selectedScenarioId;
                return (
                  <div
                    key={sc.id}
                    className={`rounded-2xl border transition-all cursor-pointer p-3 ${
                      isSelected
                        ? "bg-cyan-950/60 border-cyan-500/60 shadow-lg shadow-cyan-950/50 ring-1 ring-cyan-500/30"
                        : "bg-slate-800/50 border-slate-800 hover:border-slate-700 hover:bg-slate-800/80"
                    }`}
                    onClick={() => {
                      setSelectedScenarioId(sc.id);
                      setSelectedThemeIndex(0);
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center font-mono shrink-0 ${
                            isSelected
                              ? "bg-cyan-500 text-slate-950"
                              : "bg-slate-700 text-slate-300"
                          }`}
                        >
                          {sc.id}
                        </span>
                        <div>
                          <h4
                            className={`text-xs font-bold line-clamp-1 ${
                              isSelected ? "text-cyan-200" : "text-slate-200"
                            }`}
                          >
                            {sc.nombre}
                          </h4>
                          <p className="text-[11px] text-slate-400 line-clamp-1">
                            {sc.funciones}
                          </p>
                        </div>
                      </div>
                      {sc.isCustom && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-500/40">
                          Custom
                        </span>
                      )}
                    </div>

                    {/* Themes Sub-pills */}
                    <div className="mt-2.5 pt-2 border-t border-slate-700/40 flex flex-col gap-1">
                      {sc.temas.map((theme, tIdx) => (
                        <button
                          key={tIdx}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedScenarioId(sc.id);
                            setSelectedThemeIndex(tIdx);
                          }}
                          className={`text-left text-[11px] px-2 py-1 rounded-lg transition-colors flex items-center justify-between ${
                            isSelected && selectedThemeIndex === tIdx
                              ? "bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30"
                              : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
                          }`}
                        >
                          <span className="truncate">
                            Theme {tIdx + 1}: {theme}
                          </span>
                          {isSelected && selectedThemeIndex === tIdx && (
                            <Check className="w-3 h-3 text-cyan-400 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              {filteredScenarios.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-xs">
                  No scenarios found matching "{searchQuery}".
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Full Lesson Material Viewer */}
        <div className="lg:col-span-8 space-y-4">
          {currentScenario && materials ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              {/* Unit Info & Direct Action */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-mono">
                      {currentScenario.id} • Grade {selectedGrade}
                    </span>
                    <h3 className="text-base font-black text-white">
                      {currentScenario.nombre}
                    </h3>
                  </div>
                  <p className="text-xs text-cyan-400 font-semibold mt-0.5">
                    Active Theme: <span className="text-slate-200">{currentTheme}</span>
                  </p>
                </div>

                <button
                  onClick={() =>
                    onSelectScenarioAndTheme(
                      currentScenario,
                      selectedThemeIndex,
                      activePreviewLessonNum
                    )
                  }
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25 flex items-center gap-2 shrink-0 transition-all hover:scale-102"
                  title="Open this complete unit sequence in the active 6-stage lesson planner"
                >
                  <span>Open in Lesson Planner</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Lesson Skill Selector Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {skillTabs.map((tab) => {
                  const isActive = activePreviewLessonNum === tab.num;
                  return (
                    <button
                      key={tab.num}
                      onClick={() => setActivePreviewLessonNum(tab.num)}
                      className={`p-2.5 rounded-2xl border text-left transition-all ${
                        isActive
                          ? "bg-slate-800 border-cyan-500/80 shadow-md shadow-cyan-500/10 ring-1 ring-cyan-500/40"
                          : "bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <tab.icon
                          className={`w-4 h-4 ${
                            isActive ? "text-cyan-400" : "text-slate-400"
                          }`}
                        />
                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          L{tab.num}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] font-bold leading-tight line-clamp-2 ${
                          isActive ? "text-white" : "text-slate-300"
                        }`}
                      >
                        {tab.label.split(":")[1].trim()}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* DYNAMIC LESSON MATERIALS DISPLAY */}
              <div className="bg-slate-950/90 border border-slate-800/80 rounded-2xl p-5 space-y-6">
                {/* 1. LESSON 1: LISTENING MATERIAL */}
                {activePreviewLessonNum === 1 && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Headphones className="w-4 h-4 text-amber-400" />
                          <h4 className="text-sm font-black text-amber-300">
                            {materials.listening.title}
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Target Audio Transcript & TPR Listening Tasks
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Speed Toggle */}
                        <button
                          onClick={() => setSpeechRate((r) => (r === 0.9 ? 0.75 : 0.9))}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700"
                        >
                          Speed: {speechRate === 0.9 ? "Normal (0.9x)" : "Slow ESL (0.75x)"}
                        </button>

                        {/* Audio Playback Button */}
                        <button
                          onClick={() =>
                            handlePlayAudio(
                              materials.listening.lines
                                .map((l) => `${l.speaker} says: ${l.text}`)
                                .join(". ")
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                            isPlayingAudio
                              ? "bg-rose-600 text-white animate-pulse"
                              : "bg-amber-500 hover:bg-amber-400 text-slate-950"
                          }`}
                        >
                          {isPlayingAudio ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5" />
                              <span>Stop Audio</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Play Audio Script</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Dialogue Script */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                          Audio Script Dialogue:
                        </span>
                        <button
                          onClick={() =>
                            handleCopy(
                              materials.listening.lines
                                .map((l) => `${l.speaker}: ${l.text}`)
                                .join("\n"),
                              "listening_script"
                            )
                          }
                          className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1"
                        >
                          {copiedText === "listening_script" ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>Copy Script</span>
                        </button>
                      </div>

                      <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-800 space-y-2 font-mono text-xs">
                        {materials.listening.lines.map((line, idx) => (
                          <div key={idx} className="flex gap-2">
                            <span className="font-bold text-amber-400 shrink-0">
                              {line.speaker}:
                            </span>
                            <span className="text-slate-200 font-sans">
                              "{line.text}"
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Listening Comprehension Check */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                        Listening Comprehension Worksheet Questions:
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {materials.listening.questions.map((q, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs space-y-2"
                          >
                            <p className="font-bold text-slate-200">
                              {idx + 1}. {q.question}
                            </p>
                            <div className="space-y-1">
                              {q.options.map((opt, oIdx) => (
                                <div
                                  key={oIdx}
                                  className={`p-1.5 rounded text-[11px] flex items-center justify-between ${
                                    opt === q.answer
                                      ? "bg-emerald-950/70 text-emerald-300 font-bold border border-emerald-500/30"
                                      : "bg-slate-950/40 text-slate-400"
                                  }`}
                                >
                                  <span>• {opt}</span>
                                  {opt === q.answer && (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* TPR Gestures */}
                    <div className="p-3 bg-amber-950/20 border border-amber-500/20 rounded-xl text-xs space-y-1.5">
                      <span className="font-bold text-amber-300 flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5" />
                        Total Physical Response (TPR) Kinesthetic Cues:
                      </span>
                      <ul className="space-y-1 text-slate-300 text-[11px]">
                        {materials.listening.tprActions.map((tpr, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-amber-400 font-bold">👉</span>
                            <span>{tpr}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* 2. LESSON 2: READING MATERIAL */}
                {activePreviewLessonNum === 2 && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-400" />
                          <h4 className="text-sm font-black text-blue-300">
                            {materials.reading.title}
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Contextualized Reading Passage & Comprehension Guide
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePlayAudio(materials.reading.storyText)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                            isPlayingAudio
                              ? "bg-rose-600 text-white animate-pulse"
                              : "bg-blue-600 hover:bg-blue-500 text-white"
                          }`}
                        >
                          {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          <span>{isPlayingAudio ? "Stop" : "Read Aloud"}</span>
                        </button>
                        <button
                          onClick={() => handleCopy(materials.reading.storyText, "reading_text")}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1"
                        >
                          {copiedText === "reading_text" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Copy Text</span>
                        </button>
                      </div>
                    </div>

                    {/* Story Box */}
                    <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800 text-xs text-slate-200 leading-relaxed space-y-3 font-sans shadow-inner">
                      <p className="text-sm font-bold text-cyan-300">
                        {materials.reading.title}
                      </p>
                      <p className="text-slate-300 whitespace-pre-line text-xs md:text-sm">
                        {materials.reading.storyText}
                      </p>
                    </div>

                    {/* Vocabulary Spotlight */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                        Vocabulary Spotlight in Context:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {materials.reading.vocabularySpotlight.map((v, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs"
                          >
                            <p className="font-bold text-cyan-400">{v.word}</p>
                            <p className="text-[11px] text-slate-300 mt-1">
                              {v.meaning}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Comprehension Questions */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                        Reading Comprehension Questions:
                      </span>
                      <div className="space-y-2">
                        {materials.reading.comprehensionQuestions.map((q, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div>
                              <p className="font-bold text-slate-200">
                                {idx + 1}. {q.question}
                              </p>
                            </div>
                            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-500/30 shrink-0">
                              Answer: {q.answer}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. LESSON 3: SPEAKING MATERIAL */}
                {activePreviewLessonNum === 3 && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-emerald-400" />
                          <h4 className="text-sm font-black text-emerald-300">
                            Interactive Pair Dialogue & Phoneme Drills
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {materials.speaking.scenarioContext}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handlePlayAudio(
                              materials.speaking.lines
                                .map((l) => `${l.speaker}: ${l.text}`)
                                .join(". ")
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                            isPlayingAudio
                              ? "bg-rose-600 text-white animate-pulse"
                              : "bg-emerald-600 hover:bg-emerald-500 text-white"
                          }`}
                        >
                          {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          <span>Listen to Dialogue</span>
                        </button>
                        <button
                          onClick={() =>
                            handleCopy(
                              materials.speaking.lines
                                .map((l) => `${l.speaker}: ${l.text}`)
                                .join("\n"),
                              "speaking_dialogue"
                            )
                          }
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1"
                        >
                          {copiedText === "speaking_dialogue" ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>Copy Dialogue</span>
                        </button>
                      </div>
                    </div>

                    {/* Dialogue Script Cards */}
                    <div className="space-y-2.5">
                      {materials.speaking.lines.map((line, idx) => {
                        const isSpeakerA = line.speaker.includes("A") || idx % 2 === 0;
                        return (
                          <div
                            key={idx}
                            className={`p-3 rounded-2xl border flex items-start gap-3 text-xs ${
                              isSpeakerA
                                ? "bg-slate-900/90 border-cyan-500/30 text-slate-200"
                                : "bg-emerald-950/30 border-emerald-500/30 text-slate-200"
                            }`}
                          >
                            <div
                              className={`w-7 h-7 rounded-xl font-bold flex items-center justify-center shrink-0 text-xs ${
                                isSpeakerA
                                  ? "bg-cyan-600 text-white"
                                  : "bg-emerald-600 text-white"
                              }`}
                            >
                              {line.speaker.slice(0, 3)}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-[11px] text-cyan-300">
                                  {line.speaker}
                                </span>
                                {line.audioHint && (
                                  <span className="text-[10px] text-slate-400 italic">
                                    Hint: {line.audioHint}
                                  </span>
                                )}
                              </div>
                              <p className="text-slate-100 mt-0.5 text-sm">
                                "{line.text}"
                              </p>
                            </div>
                            <button
                              onClick={() => handlePlayAudio(line.text)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                              title="Listen to this line"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Phoneme Drill Box */}
                    <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800 space-y-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-black uppercase text-amber-300">
                          Target Phoneme & Intonation Drill:
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        <strong className="text-white">Phoneme:</strong>{" "}
                        {materials.speaking.phonemeDrill.sound}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {materials.speaking.phonemeDrill.words.map((w, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-800 text-cyan-300 border border-slate-700"
                          >
                            🔊 {w}
                          </span>
                        ))}
                      </div>
                      <p className="text-[11px] text-slate-400 pt-1">
                        <strong className="text-slate-300">Minimal Pair Contrast:</strong>{" "}
                        {materials.speaking.phonemeDrill.minimalPair}
                      </p>
                    </div>
                  </div>
                )}

                {/* 4. LESSON 4: WRITING MATERIAL */}
                {activePreviewLessonNum === 4 && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <PenTool className="w-4 h-4 text-purple-400" />
                          <h4 className="text-sm font-black text-purple-300">
                            Guided Writing Model & Graphic Organizer
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Scaffolded sentence frames for unit preparation
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          handleCopy(
                            `PROMPT: ${materials.writing.prompt}\n\nWRITING MODEL:\n${materials.writing.writingModel}`,
                            "writing_model"
                          )
                        }
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-950 hover:bg-purple-900 text-purple-300 border border-purple-500/40 flex items-center gap-1"
                      >
                        {copiedText === "writing_model" ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Copy Writing Guide</span>
                      </button>
                    </div>

                    {/* Writing Prompt */}
                    <div className="bg-purple-950/30 border border-purple-500/30 p-3.5 rounded-xl text-xs space-y-1">
                      <span className="font-black text-purple-300 uppercase tracking-wider text-[10px]">
                        Student Writing Task Prompt:
                      </span>
                      <p className="text-slate-200 font-semibold text-sm">
                        {materials.writing.prompt}
                      </p>
                    </div>

                    {/* Writing Model Box */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                        Exemplary Writing Model (Teacher Scaffolding):
                      </span>
                      <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800 text-xs text-slate-200 font-mono whitespace-pre-line leading-relaxed">
                        {materials.writing.writingModel}
                      </div>
                    </div>

                    {/* Sentence Starters & Graphic Organizer Type */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-2">
                        <span className="text-[11px] font-bold text-cyan-300">
                          Scaffolded Sentence Starters:
                        </span>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {materials.writing.sentenceStarters.map((s, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-cyan-400 font-bold">•</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-2">
                        <span className="text-[11px] font-bold text-amber-300">
                          Recommended Graphic Organizer:
                        </span>
                        <p className="text-xs text-slate-300">
                          {materials.writing.graphicOrganizerType}
                        </p>
                        <div className="p-2 bg-slate-950 rounded-lg text-[10px] text-slate-400 font-mono">
                          Format: [Topic Title] ➡️ [Idea 1] ➡️ [Idea 2] ➡️ [Concluding Thought]
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. LESSON 5: MEDIATION & PROJECT */}
                {activePreviewLessonNum === 5 && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-pink-400" />
                          <h4 className="text-sm font-black text-pink-300">
                            {materials.project.title}
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Culminating 21st-Century Project & Peer Mediation Strategies
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          handleCopy(
                            `PROJECT: ${materials.project.title}\n\nSTEPS:\n${materials.project.steps.join('\n')}`,
                            "project_guide"
                          )
                        }
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-pink-950 hover:bg-pink-900 text-pink-300 border border-pink-500/40 flex items-center gap-1"
                      >
                        {copiedText === "project_guide" ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Copy Project Guide</span>
                      </button>
                    </div>

                    {/* Step-by-Step Instructions */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                        Project Execution Steps:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {materials.project.steps.map((step, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 text-xs flex items-start gap-2"
                          >
                            <span className="w-5 h-5 rounded-lg bg-pink-950 text-pink-300 font-mono text-[10px] font-black flex items-center justify-center shrink-0 border border-pink-500/30">
                              {idx + 1}
                            </span>
                            <span className="text-slate-300">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Peer Mediation Stems */}
                    <div className="p-3.5 bg-gradient-to-r from-pink-950/30 to-purple-950/30 border border-pink-500/30 rounded-2xl text-xs space-y-2">
                      <div className="flex items-center gap-2">
                        <Brain className="w-4 h-4 text-pink-400" />
                        <span className="font-bold text-pink-200">
                          Essential Peer Mediation Phrases (CEFR Alignment):
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {materials.project.mediationPhrases.map((phrase, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-700/60 text-[11px] font-medium text-pink-100 italic"
                          >
                            {phrase}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 1.0–5.0 Rubric */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                        MEDUCA Official 1.0 – 5.0 Project Evaluation Rubric:
                      </span>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse border border-slate-800 rounded-xl overflow-hidden">
                          <thead>
                            <tr className="bg-slate-800 text-slate-300 font-bold border-b border-slate-700">
                              <th className="p-2 border-r border-slate-700 w-1/4">Criterion</th>
                              <th className="p-2 border-r border-slate-700 text-emerald-400">Excellent (5.0)</th>
                              <th className="p-2 border-r border-slate-700 text-amber-400">Developing (3.0)</th>
                              <th className="p-2 text-rose-400">Needs Support (1.0)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {materials.project.rubricCriteria.map((r, idx) => (
                              <tr key={idx} className="border-b border-slate-800 bg-slate-900/50">
                                <td className="p-2 font-bold text-slate-200 border-r border-slate-800">
                                  {r.criterion}
                                </td>
                                <td className="p-2 text-slate-300 text-[11px] border-r border-slate-800">
                                  {r.level5}
                                </td>
                                <td className="p-2 text-slate-300 text-[11px] border-r border-slate-800">
                                  {r.level3}
                                </td>
                                <td className="p-2 text-slate-400 text-[11px]">
                                  {r.level1}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-12 text-center text-slate-400">
              Select a scenario from the left to view lesson materials.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

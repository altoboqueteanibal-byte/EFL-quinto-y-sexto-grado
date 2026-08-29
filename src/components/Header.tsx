import React from "react";
import { ActiveTab, GradeLevel, PlannerConfig } from "../types";
import { BookOpen, Sparkles, Printer, FileText, Bot, Layers, School, Download, PlusCircle, Database } from "lucide-react";

interface HeaderProps {
  config: PlannerConfig;
  onConfigChange: (newConfig: Partial<PlannerConfig>) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onPrint: () => void;
  onOpenAiAssistant: () => void;
  onToggleSidebar: () => void;
  onOpenExportModal?: () => void;
  onOpenCustomModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  onConfigChange,
  activeTab,
  setActiveTab,
  onPrint,
  onOpenAiAssistant,
  onToggleSidebar,
  onOpenExportModal,
  onOpenCustomModal,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Mobile Menu & Branding */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-900/50 transition-colors"
              title="Toggle Scenarios Sidebar"
            >
              <BookOpen className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-cyan-500/20">
                <School className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-base sm:text-lg tracking-tight bg-gradient-to-r from-cyan-400 via-sky-300 to-purple-400 bg-clip-text text-transparent">
                    MEDUCA EFL Planner
                  </h1>
                  <span className="hidden sm:inline-block px-2 py-0.5 text-xs font-semibold rounded-full bg-cyan-950/90 text-cyan-300 border border-cyan-500/30">
                    Neuroscience + AI
                  </span>
                </div>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Panama English Curriculum • Grade {config.gradeLevel} ({config.gradeLevel === "5th" ? "A1.3" : "A2.1"})
                </p>
              </div>
            </div>
          </div>

          {/* Grade Level Selector Toggle */}
          <div className="flex items-center gap-2 bg-slate-800/90 p-1 rounded-xl border border-slate-700/60">
            <button
              onClick={() => onConfigChange({ gradeLevel: "5th" })}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                config.gradeLevel === "5th"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              5th Grade (A1.3)
            </button>
            <button
              onClick={() => onConfigChange({ gradeLevel: "6th" })}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                config.gradeLevel === "6th"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              6th Grade (A2.1)
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {onOpenCustomModal && (
              <button
                onClick={onOpenCustomModal}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shadow-sm transition-all"
                title="Create custom unit / scenario"
              >
                <PlusCircle className="w-3.5 h-3.5 text-cyan-400" />
                <span>+ Custom Unit</span>
              </button>
            )}

            {onOpenExportModal && (
              <button
                onClick={onOpenExportModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 shadow-sm transition-all"
                title="Export to Word, CSV, Text or PDF"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Export Hub</span>
              </button>
            )}

            <button
              onClick={onOpenAiAssistant}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-600/25 transition-all hover:scale-102 active:scale-98"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span className="hidden sm:inline">EFL AI Co-Pilot</span>
              <span className="sm:hidden">AI</span>
            </button>

            <button
              onClick={onPrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-400/40 shadow-md shadow-cyan-600/20 transition-all"
              title="Print Official MEDUCA Document / Export PDF"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden md:inline">Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-slate-800/80 pt-2 pb-2">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === "overview"
                ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            Theme Plan #1 (Overview)
          </button>

          <button
            onClick={() => setActiveTab("lessons")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === "lessons"
                ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            Daily Lesson Plans (6 Stages + Neuroscience)
          </button>

          <button
            onClick={() => setActiveTab("database")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === "database"
                ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            Lesson Bank & Scripts Database
          </button>

          <button
            onClick={() => setActiveTab("toolkit")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === "toolkit"
                ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-cyan-400" />
            Classroom Toolkit & Flashcards
          </button>

          <button
            onClick={() => setActiveTab("ai_assistant")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "ai_assistant"
                ? "bg-gradient-to-r from-purple-900/60 to-pink-900/60 text-purple-200 border border-purple-500/50 shadow-md shadow-purple-500/20"
                : "text-purple-300/80 hover:text-purple-200 hover:bg-purple-950/40 border border-purple-500/20"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            EFL AI Gemini Co-Pilot & Check
          </button>
        </div>
      </div>
    </header>
  );
};

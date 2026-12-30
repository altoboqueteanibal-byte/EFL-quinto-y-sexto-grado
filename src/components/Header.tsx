import React from "react";
import { ActiveTab, GradeLevel, PlannerConfig, GRADE_CEFR_MAP, GRADE_LABELS, ALL_GRADES, GRADE_SHORT_LABELS } from "../types";
import { Sparkles, Printer, Download, PlusCircle, Sun, Moon, BookOpen, PanelLeftOpen, PanelLeftClose, Calendar } from "lucide-react";
import { PWAInstallButton } from "./PWAInstallButton";
import { AuthButton } from "./AuthButton";
import {
  MeducaLogoIcon,
  OverviewModuleIcon,
  LessonPlansModuleIcon,
  DatabaseModuleIcon,
  ToolkitModuleIcon,
  AIAssistantModuleIcon,
} from "./ModuleIcons";

interface HeaderProps {
  config: PlannerConfig;
  onConfigChange: (newConfig: Partial<PlannerConfig>) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onPrint: () => void;
  onOpenAiAssistant: () => void;
  onToggleSidebar: () => void;
  isSidebarCollapsed?: boolean;
  onOpenExportModal?: () => void;
  onOpenCustomModal?: () => void;
  onOpenBackupModal?: () => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  onConfigChange,
  activeTab,
  setActiveTab,
  onPrint,
  onOpenAiAssistant,
  onToggleSidebar,
  isSidebarCollapsed = false,
  onOpenExportModal,
  onOpenCustomModal,
  onOpenBackupModal,
  isDark = false,
  onToggleTheme,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#004080] text-white shadow-md dark:bg-[#070c18] dark:border-b dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Main Brand & Controls Bar */}
        <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-3 gap-y-2 py-2.5 min-h-16">
          {/* Menu Toggle & MEDUCA Institutional Branding */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              onClick={onToggleSidebar}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all active:scale-95 shrink-0"
              title={isSidebarCollapsed ? "Mostrar menú de escenarios" : "Ocultar menú de escenarios"}
              aria-label={isSidebarCollapsed ? "Mostrar menú de escenarios" : "Ocultar menú de escenarios"}
              aria-expanded={!isSidebarCollapsed}
            >
              <BookOpen className="w-5 h-5 lg:hidden" />
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="w-5 h-5 hidden lg:block" />
              ) : (
                <PanelLeftClose className="w-5 h-5 hidden lg:block" />
              )}
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white text-[#004080] dark:bg-[#004080] dark:text-sky-300 dark:border dark:border-sky-400/30 flex items-center justify-center font-bold shadow-md shadow-black/20 shrink-0">
                <MeducaLogoIcon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-sm sm:text-base lg:text-lg tracking-tight text-white whitespace-nowrap truncate">
                    <span>MEDUCA EFL Planner</span>
                  </h1>
                  <span className="hidden 2xl:inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-400 text-slate-950 dark:bg-amber-400/20 dark:text-amber-300 dark:border dark:border-amber-400/40 shadow-xs whitespace-nowrap shrink-0">
                    Neuroscience + AOA
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-blue-100/90 dark:text-slate-400 hidden sm:block truncate">
                  República de Panamá • {GRADE_LABELS[config.gradeLevel]} ({GRADE_CEFR_MAP[config.gradeLevel]})
                </p>
              </div>
            </div>
          </div>

          {/* All-Grades Pre-K to 6th Level Selector Toggle */}
          <div className="order-3 xl:order-2 w-full xl:w-auto flex items-center justify-start xl:justify-center gap-1 bg-black/20 dark:bg-slate-900/90 p-1 rounded-xl border border-white/15 dark:border-slate-700/60 overflow-x-auto no-scrollbar">
            {ALL_GRADES.map((grade) => {
              const isSelected = config.gradeLevel === grade;
              return (
                <button
                  key={grade}
                  onClick={() => onConfigChange({ gradeLevel: grade })}
                  className={`px-2.5 xl:px-2 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                    isSelected
                      ? "bg-white text-[#004080] shadow-sm font-extrabold dark:bg-sky-500 dark:text-slate-950"
                      : "text-blue-100 hover:text-white hover:bg-white/10 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                  title={`${GRADE_LABELS[grade]} - CEFR ${GRADE_CEFR_MAP[grade]}`}
                >
                  <span>{GRADE_SHORT_LABELS[grade]}</span>
                  <span className="hidden 2xl:inline ml-1 text-[10px] opacity-80">({GRADE_CEFR_MAP[grade]})</span>
                </button>
              );
            })}
          </div>

          {/* Header Action Buttons & Dark Mode Toggle */}
          <div className="order-2 xl:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
            <AuthButton onOpenBackupModal={onOpenBackupModal} />
            <PWAInstallButton />

            {/* Dark Mode Toggle Switch */}
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 dark:bg-slate-800 dark:hover:bg-slate-700 text-white border border-white/20 dark:border-slate-700 transition-all shadow-sm active:scale-95 shrink-0"
                title={isDark ? "Cambiar a modo claro (Light Mode)" : "Cambiar a modo oscuro (Dark Mode)"}
                aria-label="Toggle Dark Mode"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-300 transition-transform rotate-0" />
                ) : (
                  <Moon className="w-4 h-4 text-sky-200 transition-transform rotate-0" />
                )}
              </button>
            )}

            {onOpenCustomModal && (
              <button
                onClick={onOpenCustomModal}
                className="hidden sm:flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 dark:bg-slate-800 dark:hover:bg-slate-700 text-white border border-white/20 dark:border-slate-700 shadow-sm transition-all whitespace-nowrap shrink-0"
                title="Crear nueva unidad o escenario personalizado"
                aria-label="Crear unidad personalizada"
              >
                <PlusCircle className="w-3.5 h-3.5 text-sky-200 dark:text-sky-400" />
                <span className="hidden xl:inline">+ Custom Unit</span>
              </button>
            )}

            {onOpenExportModal && (
              <button
                onClick={onOpenExportModal}
                className="flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 dark:bg-slate-800 dark:hover:bg-slate-700 text-white border border-white/20 dark:border-slate-700 shadow-sm transition-all whitespace-nowrap shrink-0"
                title="Exportar a Word, CSV o PDF"
                aria-label="Export Hub"
              >
                <Download className="w-3.5 h-3.5 text-sky-200 dark:text-sky-400" />
                <span className="hidden xl:inline">Export Hub</span>
              </button>
            )}

            <button
              onClick={onOpenAiAssistant}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black shadow-md shadow-amber-500/20 transition-all hover:scale-102 active:scale-98 whitespace-nowrap shrink-0"
              title="Asistente Pedagógico IA Gemini para MEDUCA"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span className="hidden xl:inline">AI Co-Pilot</span>
              <span className="xl:hidden">AI</span>
            </button>

            <button
              onClick={onPrint}
              className="flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-[#004080] hover:bg-blue-50 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 shadow-sm transition-all whitespace-nowrap shrink-0"
              title="Imprimir documento oficial MEDUCA / Guardar PDF"
              aria-label="Imprimir / Guardar PDF"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden xl:inline">Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation with Inline SVG Module Icons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-white/15 dark:border-slate-800/80 pt-2 pb-2.5">
          <button
            onClick={() => setActiveTab("yearly")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "yearly"
                ? "bg-white text-[#004080] shadow-md dark:bg-[#004080] dark:text-sky-200 dark:border dark:border-sky-400/40"
                : "text-blue-100 hover:text-white hover:bg-white/10 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Plan Anual</span>
          </button>

          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "overview"
                ? "bg-white text-[#004080] shadow-md dark:bg-[#004080] dark:text-sky-200 dark:border dark:border-sky-400/40"
                : "text-blue-100 hover:text-white hover:bg-white/10 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60"
            }`}
          >
            <OverviewModuleIcon className="w-4 h-4" />
            <span>Theme Plan #1 (Overview)</span>
          </button>

          <button
            onClick={() => setActiveTab("lessons")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "lessons"
                ? "bg-white text-[#004080] shadow-md dark:bg-[#004080] dark:text-sky-200 dark:border dark:border-sky-400/40"
                : "text-blue-100 hover:text-white hover:bg-white/10 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60"
            }`}
          >
            <LessonPlansModuleIcon className="w-4 h-4" />
            <span>Daily Lesson Plans (6 Stages)</span>
          </button>

          <button
            onClick={() => setActiveTab("database")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "database"
                ? "bg-white text-[#004080] shadow-md dark:bg-[#004080] dark:text-sky-200 dark:border dark:border-sky-400/40"
                : "text-blue-100 hover:text-white hover:bg-white/10 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60"
            }`}
          >
            <DatabaseModuleIcon className="w-4 h-4" />
            <span>Lesson Bank & Database</span>
          </button>

          <button
            onClick={() => setActiveTab("toolkit")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "toolkit"
                ? "bg-white text-[#004080] shadow-md dark:bg-[#004080] dark:text-sky-200 dark:border dark:border-sky-400/40"
                : "text-blue-100 hover:text-white hover:bg-white/10 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60"
            }`}
          >
            <ToolkitModuleIcon className="w-4 h-4" />
            <span>Classroom Toolkit & Badges</span>
          </button>

          <button
            onClick={() => setActiveTab("ai_assistant")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
              activeTab === "ai_assistant"
                ? "bg-amber-400 text-slate-950 shadow-md dark:bg-amber-400 dark:text-slate-950"
                : "text-amber-200 hover:text-amber-100 hover:bg-white/10 dark:text-amber-300 dark:hover:bg-slate-800/60"
            }`}
          >
            <AIAssistantModuleIcon className="w-4 h-4 text-amber-300 dark:text-amber-400" />
            <span>EFL AI Gemini Co-Pilot</span>
          </button>
        </div>
      </div>
    </header>
  );
};

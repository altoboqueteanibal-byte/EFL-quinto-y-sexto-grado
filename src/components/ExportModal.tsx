import React, { useState } from "react";
import { PlannerConfig, Scenario } from "../types";
import {
  exportThemeOverviewToWord,
  exportAllLessonsToWord,
  exportSingleLessonToWord,
  exportGradebookCsv,
  exportTextPlan,
} from "../utils/exportUtils";
import {
  X,
  Download,
  FileText,
  FileSpreadsheet,
  Printer,
  Copy,
  Check,
  Sparkles,
  Layers,
  Award,
  BookOpen,
} from "lucide-react";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: PlannerConfig;
  scenario: Scenario;
  themeIndex: number;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  config,
  scenario,
  themeIndex,
}) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [selectedLessonForDoc, setSelectedLessonForDoc] = useState<number>(1);
  const themeName = scenario.temas[themeIndex];

  if (!isOpen) return null;

  const handleCopyClipboard = (type: "theme" | "all") => {
    let text = "";
    if (type === "theme") {
      text = `
REPUBLIC OF PANAMA • MINISTRY OF EDUCATION
DIRECTORATE OF ${config.region.toUpperCase()} • SCHOOL: ${config.schoolName}
TEACHER: ${config.teacherName} | GRADE: ${config.gradeLevel} Grade | ${config.trimester}
SCENARIO ${scenario.id}: ${scenario.nombre}
THEME: ${themeName}

FUNCTIONS: ${scenario.funciones}
GRAMMAR: ${scenario.gramatica}
VOCABULARY: ${scenario.vocabulario}
PRONUNCIATION: ${scenario.pronunciacion}
PROJECT: ${scenario.proyecto}
      `.trim();
    }
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-slate-100 my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-100">
                Export & Download Hub
              </h3>
              <p className="text-xs text-slate-400">
                Generate formatted Microsoft Word, Excel CSV, and PDF documents
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Unit Info Banner */}
        <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-3 flex items-center justify-between text-xs">
          <div>
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">
              Current Target
            </span>
            <span className="font-semibold text-slate-200">
              {scenario.id}: {scenario.nombre}
            </span>
            <p className="text-slate-400 text-[11px]">Theme: "{themeName}" • Grade {config.gradeLevel}</p>
          </div>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-semibold">
            MEDUCA 2026
          </span>
        </div>

        {/* Export Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Option 1: Complete 5-Lesson Package (.doc) */}
          <div className="bg-slate-950 border border-cyan-500/30 hover:border-cyan-500/70 rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all group">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Complete 5-Lesson Package</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Master Word document with unit overview + all 5 lesson plans with full 6-stage tables and neuroscience tips.
              </p>
            </div>
            <button
              onClick={() => {
                exportAllLessonsToWord(config, scenario, themeIndex);
              }}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Master (.doc)</span>
            </button>
          </div>

          {/* Option 2: Theme Plan Overview (.doc) */}
          <div className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sky-300 font-bold text-xs">
                <FileText className="w-4 h-4 text-sky-400" />
                <span>Theme Plan Overview</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Official MEDUCA weekly theme planning format with competencies, 5-lesson Can-Do sequence, and methodology.
              </p>
            </div>
            <button
              onClick={() => {
                exportThemeOverviewToWord(config, scenario, themeIndex);
              }}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-700"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Overview (.doc)</span>
            </button>
          </div>

          {/* Option 3: Individual Lesson Plan (.doc) */}
          <div className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs">
                  <BookOpen className="w-4 h-4 text-indigo-400" />
                  <span>Single Lesson Plan</span>
                </div>
                <select
                  value={selectedLessonForDoc}
                  onChange={(e) => setSelectedLessonForDoc(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-0.5 text-[11px] text-cyan-300 outline-none"
                >
                  <option value={1}>Lesson 1</option>
                  <option value={2}>Lesson 2</option>
                  <option value={3}>Lesson 3</option>
                  <option value={4}>Lesson 4</option>
                  <option value={5}>Lesson 5</option>
                </select>
              </div>
              <p className="text-[11px] text-slate-400">
                Detailed 6-stage daily lesson plan ready to print or submit for Lesson #{selectedLessonForDoc}.
              </p>
            </div>
            <button
              onClick={() => {
                exportSingleLessonToWord(config, scenario, themeIndex, selectedLessonForDoc);
              }}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-700"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Lesson #{selectedLessonForDoc} (.doc)</span>
            </button>
          </div>

          {/* Option 4: Gradebook Spreadsheet (.csv) */}
          <div className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Gradebook / Registro (.csv)</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Excel/Sheets spreadsheet with 1.0–5.0 MEDUCA grading rubric columns, formula, and student roster.
              </p>
            </div>
            <button
              onClick={() => {
                exportGradebookCsv(config, scenario, themeIndex);
              }}
              className="w-full py-2 px-3 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Gradebook (.csv)</span>
            </button>
          </div>
        </div>

        {/* Quick Utility Actions */}
        <div className="border-t border-slate-800 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportTextPlan(config, scenario, themeIndex)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5 font-semibold"
            >
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Plain Text (.txt)</span>
            </button>

            <button
              onClick={() => handleCopyClipboard("theme")}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5 font-semibold"
            >
              {copied === "theme" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Copy to WhatsApp</span>
                </>
              )}
            </button>
          </div>

          <button
            onClick={() => {
              onClose();
              window.print();
            }}
            className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-all flex items-center gap-1.5 shadow-md shadow-cyan-600/20"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print to PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};

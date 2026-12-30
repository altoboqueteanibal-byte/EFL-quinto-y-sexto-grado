import React, { useState, useEffect } from "react";
import { PlannerConfig, Scenario } from "../types";
import { OFFICIAL_LESSONS_PER_THEME } from "../data/curriculumData";
import {
  exportThemeOverviewToWord,
  exportAllLessonsToWord,
  exportSingleLessonToWord,
  exportGradebookCsv,
  exportTextPlan,
} from "../utils/exportUtils";
import {
  exportAllLessonsToDocx,
  exportThemeOverviewToDocx,
  exportSingleLessonToDocx,
  exportStudentWorksheetToDocx,
} from "../utils/docxExport";
import {
  X,
  Download,
  FileText,
  FileSpreadsheet,
  Printer,
  Copy,
  Check,
  Layers,
  BookOpen,
  FileCheck2,
  ClipboardList,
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
  const [worksheetMode, setWorksheetMode] = useState<"unit" | number>("unit");
  const [includeAnswerKey, setIncludeAnswerKey] = useState<boolean>(true);
  const [isExportingDocx, setIsExportingDocx] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const themeName = scenario.temas?.[themeIndex] || scenario.temas?.[0] || scenario.nombre || "Unit Theme";
  const totalLessons = OFFICIAL_LESSONS_PER_THEME;
  const lessonOptions = Array.from({ length: totalLessons }, (_, i) => i + 1);

  useEffect(() => {
    if (selectedLessonForDoc > totalLessons) {
      setSelectedLessonForDoc(totalLessons);
    }
    if (typeof worksheetMode === "number" && worksheetMode > totalLessons) {
      setWorksheetMode("unit");
    }
  }, [totalLessons, selectedLessonForDoc, worksheetMode]);

  if (!isOpen) return null;

  const runDocxExport = async (fn: () => Promise<void>) => {
    setExportError(null);
    try {
      setIsExportingDocx(true);
      await fn();
    } catch (err) {
      console.error("DOCX export failed:", err);
      setExportError("Could not generate the .docx file. Please try again.");
    } finally {
      setIsExportingDocx(false);
    }
  };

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

        {exportError && (
          <div className="bg-red-950/60 border border-red-500/40 text-red-200 rounded-xl px-3.5 py-2.5 text-xs font-medium">
            {exportError}
          </div>
        )}

        {/* Export Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Option 1: Complete Lesson Package */}
          <div className="bg-slate-950 border border-cyan-500/30 hover:border-cyan-500/70 rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all group">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span>Complete Lesson Package</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                  Recommended
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Master document with unit overview + all {totalLessons} lesson plans with full 6-stage tables, standards, UbD/GRASPS, neuroscience strategies, and official signatures.
              </p>
            </div>
            <div className="space-y-2">
              <button
                disabled={isExportingDocx}
                onClick={() => runDocxExport(() => exportAllLessonsToDocx(config, scenario, themeIndex))}
                className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20 disabled:opacity-50"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>{isExportingDocx ? "Generating .docx..." : "Download Official Word (.docx)"}</span>
              </button>
              <button
                onClick={() => {
                  exportAllLessonsToWord(config, scenario, themeIndex);
                }}
                className="w-full py-1.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-all flex items-center justify-center gap-1.5 border border-slate-700/60"
              >
                <Download className="w-3 h-3 text-slate-400" />
                <span>Download Legacy Word (.doc)</span>
              </button>
            </div>
          </div>

          {/* Option 2: Theme Plan Overview */}
          <div className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sky-300 font-bold text-xs">
                <FileText className="w-4 h-4 text-sky-400" />
                <span>Theme Plan Overview</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Official MEDUCA weekly theme planning format with curricular foundations, standards, UbD/GRASPS, {totalLessons}-lesson Can-Do sequence, and methodology.
              </p>
            </div>
            <div className="space-y-2">
              <button
                disabled={isExportingDocx}
                onClick={() => runDocxExport(() => exportThemeOverviewToDocx(config, scenario, themeIndex))}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FileCheck2 className="w-4 h-4 text-cyan-400" />
                <span>Download Overview (.docx)</span>
              </button>
              <button
                onClick={() => {
                  exportThemeOverviewToWord(config, scenario, themeIndex);
                }}
                className="w-full py-1.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-[11px] font-semibold transition-all flex items-center justify-center gap-1.5 border border-slate-800"
              >
                <Download className="w-3 h-3 text-slate-400" />
                <span>Download Overview (.doc)</span>
              </button>
            </div>
          </div>

          {/* Option 3: Individual Lesson Plan (.docx & .doc) */}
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
                  {lessonOptions.map((num) => (
                    <option key={num} value={num}>
                      Lesson {num}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] text-slate-400">
                Detailed 6-stage daily lesson plan with objectives, classroom procedures, neuroscience tips, and signatures.
              </p>
            </div>
            <div className="space-y-2">
              <button
                disabled={isExportingDocx}
                onClick={() =>
                  runDocxExport(() =>
                    exportSingleLessonToDocx(config, scenario, themeIndex, selectedLessonForDoc)
                  )
                }
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FileCheck2 className="w-4 h-4 text-indigo-400" />
                <span>Download Lesson #{selectedLessonForDoc} (.docx)</span>
              </button>
              <button
                onClick={() => {
                  exportSingleLessonToWord(config, scenario, themeIndex, selectedLessonForDoc);
                }}
                className="w-full py-1.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-[11px] font-semibold transition-all flex items-center justify-center gap-1.5 border border-slate-800"
              >
                <Download className="w-3 h-3 text-slate-400" />
                <span>Download Lesson #{selectedLessonForDoc} (.doc)</span>
              </button>
            </div>
          </div>

          {/* Option 4: Student Worksheet (.docx) */}
          <div className="bg-slate-950 border border-amber-500/35 hover:border-amber-500/70 rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                  <ClipboardList className="w-4 h-4 text-amber-400" />
                  <span>Student Worksheet (.docx)</span>
                </div>
                <select
                  value={worksheetMode}
                  onChange={(e) => {
                    const val = e.target.value;
                    setWorksheetMode(val === "unit" ? "unit" : Number(val));
                  }}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-0.5 text-[11px] text-amber-300 outline-none"
                >
                  <option value="unit">Full Unit Packet</option>
                  {lessonOptions.map((num) => (
                    <option key={num} value={num}>
                      Lesson {num}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] text-slate-400">
                Printable classroom handout with Word Bank, age-adapted exercises, drawing/writing boxes, and self-reflection.
              </p>
              <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeAnswerKey}
                  onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 text-amber-500"
                />
                <span>Include Teacher Answer Key (final page)</span>
              </label>
            </div>
            <button
              disabled={isExportingDocx}
              onClick={() =>
                runDocxExport(() =>
                  exportStudentWorksheetToDocx(config, scenario, themeIndex, {
                    mode: worksheetMode,
                    includeAnswerKey,
                  })
                )
              }
              className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 disabled:opacity-50"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>
                {isExportingDocx
                  ? "Generating .docx..."
                  : worksheetMode === "unit"
                  ? "Download Unit Worksheet (.docx)"
                  : `Download L${worksheetMode} Worksheet (.docx)`}
              </span>
            </button>
          </div>

          {/* Option 5: Gradebook Spreadsheet (.csv) */}
          <div className="sm:col-span-2 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all">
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
              className="sm:w-auto w-full py-2 px-4 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all flex items-center justify-center gap-2 shrink-0"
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

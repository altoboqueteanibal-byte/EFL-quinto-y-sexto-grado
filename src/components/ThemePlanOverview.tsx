import React, { useState, useEffect } from "react";
import { PlannerConfig, Scenario, GRADE_CEFR_MAP, GRADE_LABELS } from "../types";
import { leccionesBaseData, OFFICIAL_LESSONS_PER_THEME, getThemeCommunicationModes, getWeeklyScheduleLabel } from "../data/curriculumData";
import {
  generateLessonPlan,
  getGradeSkillOutcomes,
  getSociolinguisticDescriptor,
  getStudentLearningSupports,
} from "../data/lessonGenerator";
import { exportThemeOverviewToDocx, exportStudentWorksheetToDocx } from "../utils/docxExport";
import {
  getThemePlannedDates,
  setLessonPlannedDate,
  STORAGE_SYNC_EVENT,
} from "../utils/localBackup";
import { Sparkles, Copy, Check, Printer, Download, ClipboardList, Clock } from "lucide-react";
import { PacingGuideModal } from "./PacingGuideModal";
import {
  MeducaLogoIcon,
  OverviewModuleIcon,
  NeuroscienceIcon,
  AOAIcon,
} from "./ModuleIcons";

interface ThemePlanOverviewProps {
  config: PlannerConfig;
  scenario: Scenario;
  themeIndex: number;
  onOpenAiCheck?: () => void;
}

export const ThemePlanOverview: React.FC<ThemePlanOverviewProps> = ({
  config,
  scenario,
  themeIndex,
  onOpenAiCheck,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [isExportingDocx, setIsExportingDocx] = useState<boolean>(false);
  const [showPacingGuide, setShowPacingGuide] = useState<boolean>(false);
  const themeName = scenario.temas?.[themeIndex] || scenario.temas?.[0] || scenario.nombre || "Unit Theme";
  const gradeLabel = GRADE_LABELS[config.gradeLevel] || `${config.gradeLevel} Grade`;
  const cefrLevel = GRADE_CEFR_MAP[config.gradeLevel] || "A1";
  const themeModes = getThemeCommunicationModes(themeIndex);
  const skillOutcomes = getGradeSkillOutcomes(config.gradeLevel, scenario, themeName, themeIndex);
  const sociolinguisticText = getSociolinguisticDescriptor(config.gradeLevel, scenario, themeName);
  const supports = getStudentLearningSupports(config.gradeLevel, 1, scenario, themeName);
  const fiveLessonPlans = leccionesBaseData.map((lec) =>
    generateLessonPlan(lec.num, themeName, scenario, config.gradeLevel, OFFICIAL_LESSONS_PER_THEME, themeIndex)
  );

  const [lessonDates, setLessonDates] = useState<Record<number, string>>(() =>
    getThemePlannedDates(config.gradeLevel, scenario.id, themeIndex, OFFICIAL_LESSONS_PER_THEME)
  );

  useEffect(() => {
    const refreshDates = () => {
      setLessonDates(
        getThemePlannedDates(config.gradeLevel, scenario.id, themeIndex, OFFICIAL_LESSONS_PER_THEME)
      );
    };
    refreshDates();
    window.addEventListener(STORAGE_SYNC_EVENT, refreshDates);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, refreshDates);
  }, [config.gradeLevel, scenario.id, themeIndex]);

  const handleLessonDateChange = (num: number, value: string) => {
    setLessonDates((prev) => ({ ...prev, [num]: value }));
    setLessonPlannedDate(config.gradeLevel, scenario.id, themeIndex, num, value);
  };

  const handleCopyThemeOverview = () => {
    const textToCopy = `
REPUBLIC OF PANAMA • MINISTRY OF EDUCATION
DIRECTORATE OF ${config.region.toUpperCase()} • SCHOOL: ${config.schoolName}
THEME PLANNER OVERVIEW: ${themeName}
--------------------------------------------------
TEACHER: ${config.teacherName} | GRADE: ${gradeLabel} | CEFR: ${cefrLevel}
TRIMESTER: ${config.trimester} | PERIODS/HOURS: ${config.weeklyHours} Periods/Wk | WEEKS: ${config.weeks} (${config.year})
SCENARIO ${scenario.id}: ${scenario.nombre}
THEME: ${themeName}

TARGET FUNCTIONS: ${scenario.funciones}
GRAMMAR STRUCTURES: ${scenario.gramatica}
KEY VOCABULARY: ${scenario.vocabulario}
PHONICS / PRONUNCIATION: ${scenario.pronunciacion}
INTEGRATED PROJECT: ${scenario.proyecto}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Top Action Bar */}
      <div className="no-print flex items-center justify-between bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm transition-colors">
        <div className="flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200 font-bold">
          <OverviewModuleIcon className="w-4 h-4 text-[#004080] dark:text-sky-400" />
          <span>Documento Oficial MEDUCA — Unidad / Theme Overview</span>
        </div>

        <div className="flex items-center gap-2 text-xs flex-wrap sm:flex-nowrap">
          <button
            onClick={() => setShowPacingGuide(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#004080] dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-sky-300 border border-slate-300 dark:border-slate-700 transition-colors flex items-center gap-1.5 font-bold"
            title="Guía de división por períodos (2/3/4) y modelos anuales MEDUCA"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Guía Períodos</span>
          </button>

          {onOpenAiCheck && (
            <button
              onClick={onOpenAiCheck}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black transition-all flex items-center gap-1.5 shadow-sm active:scale-98"
              title="Auditoría de alineación pedagógica MEDUCA y CEFR con IA"
            >
              <Sparkles className="w-3.5 h-3.5 text-slate-950" />
              <span>Auditoría IA</span>
            </button>
          )}

          <button
            disabled={isExportingDocx}
            onClick={async () => {
              try {
                setIsExportingDocx(true);
                await exportThemeOverviewToDocx(config, scenario, themeIndex);
              } finally {
                setIsExportingDocx(false);
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#004080] border border-blue-200 dark:bg-[#004080]/30 dark:hover:bg-[#004080]/50 dark:text-sky-300 dark:border-sky-500/40 transition-colors flex items-center gap-1.5 font-bold shadow-xs disabled:opacity-50"
            title="Descargar documento oficial Microsoft Word (.docx)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExportingDocx ? "Generando..." : "Word (.docx)"}</span>
          </button>

          <button
            disabled={isExportingDocx}
            onClick={async () => {
              try {
                setIsExportingDocx(true);
                await exportStudentWorksheetToDocx(config, scenario, themeIndex, {
                  mode: "unit",
                  includeAnswerKey: true,
                });
              } finally {
                setIsExportingDocx(false);
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 dark:text-amber-300 dark:border-amber-500/40 transition-colors flex items-center gap-1.5 font-bold shadow-xs disabled:opacity-50"
            title="Descargar Hoja de Trabajo del Estudiante en Word (.docx)"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Hoja Estudiante (.docx)</span>
          </button>

          <button
            onClick={handleCopyThemeOverview}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors flex items-center gap-1.5 font-semibold"
            title="Copiar texto del plan al portapapeles"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
                <span>Copiar</span>
              </>
            )}
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-1.5 rounded-xl bg-[#004080] hover:bg-[#003366] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-98"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      {/* Official MEDUCA Printable Page Canvas */}
      <div className="meduca-page bg-white dark:bg-[#0c142b] text-slate-900 dark:text-slate-100 rounded-2xl p-6 md:p-10 shadow-md border border-slate-200 dark:border-slate-800 transition-all font-sans">
        {/* Official MEDUCA Header */}
        <div className="text-center border-b-2 border-[#004080] dark:border-sky-500/60 pb-4 mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <MeducaLogoIcon className="w-9 h-9 text-[#004080] dark:text-sky-400" />
            <div className="text-center">
              <h1 className="text-xs font-black tracking-widest text-[#004080] dark:text-sky-300 uppercase">
                REPÚBLICA DE PANAMÁ • MINISTERIO DE EDUCACIÓN
              </h1>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase">
                DIRECCIÓN REGIONAL DE EDUCACIÓN DE {config.region.toUpperCase()}
              </h2>
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                CENTRO EDUCATIVO:{" "}
                <span className="underline decoration-[#004080] dark:decoration-sky-400 underline-offset-4">
                  {config.schoolName}
                </span>
              </h3>
            </div>
          </div>
          <div className="mt-3 flex flex-col items-center gap-1.5">
            <div className="inline-block bg-[#004080] text-white px-6 py-1.5 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider shadow-sm dark:bg-[#004080] dark:border dark:border-sky-400/40">
              THEME PLANNER #{themeIndex + 1} — GENERAL UNIT OVERVIEW
            </div>
            <span className="text-[11px] font-bold text-[#004080] dark:text-sky-300">
              {themeModes.themeSummary} • {OFFICIAL_LESSONS_PER_THEME} Lessons ({config.weeklyHours === 7 ? "7 × 40 min/wk: 2×80m + 3×40m" : `${config.weeklyHours} × 40 min/wk`})
            </span>
          </div>
        </div>

        {/* 1. General Information Table */}
        <div className="mb-6">
          <h4 className="text-xs font-black uppercase text-[#004080] dark:text-sky-300 tracking-wider mb-2 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-1">
            <MeducaLogoIcon className="w-4 h-4 text-[#004080] dark:text-sky-400" />
            1. General Information (Datos Generales)
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
              <tbody>
                <tr className="border-b border-slate-300 dark:border-slate-700">
                  <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left w-1/4 border-r border-slate-300 dark:border-slate-700">
                    1. Teacher(s):
                  </th>
                  <td className="p-2.5 font-medium text-slate-900 dark:text-slate-100" colSpan={3}>
                    {config.teacherName}
                  </td>
                </tr>
                <tr className="border-b border-slate-300 dark:border-slate-700">
                  <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                    2. Grade Level:
                  </th>
                  <td className="p-2.5 font-semibold text-slate-900 dark:text-slate-100 border-r border-slate-300 dark:border-slate-700">
                    {gradeLabel}
                  </td>
                  <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700 w-1/4">
                    3. CEFR Level:
                  </th>
                  <td className="p-2.5 font-bold text-[#004080] dark:text-sky-400">{cefrLevel}</td>
                </tr>
                <tr className="border-b border-slate-300 dark:border-slate-700">
                  <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                    4. Trimester:
                  </th>
                  <td className="p-2.5 font-semibold text-slate-900 dark:text-slate-100 border-r border-slate-300 dark:border-slate-700">
                    {config.trimester}
                  </td>
                  <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                    5. Weekly Periods:
                  </th>
                  <td className="p-2.5 font-semibold text-slate-900 dark:text-slate-100">
                    {getWeeklyScheduleLabel(config.weeklyHours)} • 5 Lessons/Theme
                  </td>
                </tr>
                <tr className="border-b border-slate-300 dark:border-slate-700">
                  <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                    6. Weeks Range:
                  </th>
                  <td className="p-2.5 font-medium text-slate-900 dark:text-slate-100 border-r border-slate-300 dark:border-slate-700">
                    {config.weeks}
                  </td>
                  <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                    7. School Year:
                  </th>
                  <td className="p-2.5 font-medium text-slate-900 dark:text-slate-100">{config.year}</td>
                </tr>
                <tr className="border-b border-slate-300 dark:border-slate-700 bg-blue-50/50 dark:bg-blue-950/20">
                  <th className="bg-blue-100/60 dark:bg-[#004080]/30 text-[#004080] dark:text-sky-300 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                    8. Scenario ({scenario.id}):
                  </th>
                  <td className="p-2.5 font-black text-[#004080] dark:text-sky-200 text-sm" colSpan={3}>
                    {scenario.nombre}
                  </td>
                </tr>
                <tr className="bg-sky-50/50 dark:bg-sky-950/20">
                  <th className="bg-sky-100/60 dark:bg-sky-900/30 text-sky-900 dark:text-sky-300 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                    9. Theme #{themeIndex + 1}:
                  </th>
                  <td className="p-2.5 font-black text-slate-900 dark:text-white text-sm" colSpan={3}>
                    📖 {themeName}{" "}
                    <span className="ml-2 text-[11px] font-bold text-[#004080] dark:text-sky-300">
                      ({themeModes.themeSummary})
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Specific Standards and Learning Outcomes */}
        <div className="mb-6">
          <h4 className="text-xs font-black uppercase text-[#004080] dark:text-sky-300 tracking-wider mb-2 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-1">
            <AOAIcon className="w-4 h-4 text-[#004080] dark:text-sky-400" />
            2. Specific Standards & Expected Learning Outcomes
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
              <thead>
                <tr className="bg-[#004080] text-white font-bold text-center dark:bg-slate-800">
                  <th className="p-2.5 border-r border-blue-800 dark:border-slate-700 w-1/5">Skill & Mode</th>
                  <th className="p-2.5 border-r border-blue-800 dark:border-slate-700 w-2/5">Specific Curriculum Standard</th>
                  <th className="p-2.5 w-2/5">Expected Learning Outcome ("Students can...")</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300 dark:divide-slate-700">
                {skillOutcomes.map((item) => {
                  const stdMap = {
                    listening: scenario.listen_std || "Follow clear instructions and execute oral directions in structured contexts.",
                    reading: scenario.read_std || `Show comprehension of short visual or written texts related to "${themeName}".`,
                    speaking: scenario.speak_std || "Participate in short, guided spoken exchanges appropriate to grade level.",
                    writing: scenario.write_std || "Express thematic ideas using age-appropriate visuals, word banks, or modeled frames.",
                    mediation: scenario.med_std || "Simplify meaning and support peers using non-verbal, visual, and simple English cues.",
                  };
                  return (
                    <tr key={item.skillKey}>
                      <td className="p-2.5 font-bold bg-slate-50 dark:bg-slate-800/60 border-r border-slate-300 dark:border-slate-700">
                        <div>{item.skillLabel}</div>
                        <span className="mt-1 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-sky-950/60 text-[#004080] dark:text-sky-300">
                          {item.mode}
                        </span>
                      </td>
                      <td className="p-2.5 border-r border-slate-300 dark:border-slate-700">{stdMap[item.skillKey]}</td>
                      <td className="p-2.5 font-medium">{item.outcome}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {scenario.std_codes && (
            <div className="mt-2 text-[11px] text-slate-600 dark:text-slate-400 font-mono flex items-center gap-2">
              <span className="font-bold text-[#004080] dark:text-sky-300">MEDUCA Curriculum Codes:</span>
              <span>{scenario.std_codes}</span>
            </div>
          )}
        </div>

        {/* Understanding by Design (UbD) Framework */}
        {scenario.ubd && (
          <div className="mb-6 p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-black uppercase text-[#004080] dark:text-sky-300 tracking-wider mb-2">
              <OverviewModuleIcon className="w-4 h-4 text-[#004080] dark:text-sky-400" />
              <span>Understanding by Design (UbD) Curriculum Architecture</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-white dark:bg-slate-900/90 p-3 rounded-xl border border-blue-100 dark:border-slate-800 shadow-xs">
                <span className="font-bold text-[#004080] dark:text-sky-300 block mb-1">💡 Big Idea / Enduring Understanding:</span>
                <p className="text-slate-700 dark:text-slate-300 italic">{scenario.ubd.bigIdea || scenario.ubd.big_idea || "Developing communicative competence through real-world language tasks."}</p>
              </div>
              <div className="bg-white dark:bg-slate-900/90 p-3 rounded-xl border border-blue-100 dark:border-slate-800 shadow-xs">
                <span className="font-bold text-[#004080] dark:text-sky-300 block mb-1">❓ Essential Questions:</span>
                <p className="text-slate-700 dark:text-slate-300">
                  {Array.isArray(scenario.ubd.essentialQuestions)
                    ? scenario.ubd.essentialQuestions.join(" • ")
                    : scenario.ubd.essential_qs || scenario.ubd.essentialQuestions || "How does English empower our communication and collaboration?"}
                </p>
              </div>
            </div>
            {scenario.ubd.grasps && (
              <div className="mt-3 bg-white dark:bg-slate-900/90 p-3.5 rounded-xl border border-blue-100 dark:border-slate-800 text-xs shadow-xs">
                <span className="font-bold text-[#004080] dark:text-sky-300 block mb-2 text-xs">🎯 GRASPS Culminating Performance Assessment:</span>
                {typeof scenario.ubd.grasps === "string" ? (
                  <p className="text-slate-700 dark:text-slate-300">{scenario.ubd.grasps}</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-[11px]">
                    <div className="bg-blue-50/60 dark:bg-slate-800/60 p-2.5 rounded-xl border border-blue-100 dark:border-slate-700">
                      <strong className="text-[#004080] dark:text-sky-300 block font-bold mb-0.5">Goal (Objetivo):</strong>
                      <span className="text-slate-700 dark:text-slate-300">{scenario.ubd.grasps.goal}</span>
                    </div>
                    <div className="bg-blue-50/60 dark:bg-slate-800/60 p-2.5 rounded-xl border border-blue-100 dark:border-slate-700">
                      <strong className="text-[#004080] dark:text-sky-300 block font-bold mb-0.5">Role (Rol):</strong>
                      <span className="text-slate-700 dark:text-slate-300">{scenario.ubd.grasps.role}</span>
                    </div>
                    <div className="bg-blue-50/60 dark:bg-slate-800/60 p-2.5 rounded-xl border border-blue-100 dark:border-slate-700">
                      <strong className="text-[#004080] dark:text-sky-300 block font-bold mb-0.5">Audience (Audiencia):</strong>
                      <span className="text-slate-700 dark:text-slate-300">{scenario.ubd.grasps.audience}</span>
                    </div>
                    <div className="bg-blue-50/60 dark:bg-slate-800/60 p-2.5 rounded-xl border border-blue-100 dark:border-slate-700">
                      <strong className="text-[#004080] dark:text-sky-300 block font-bold mb-0.5">Situation (Situación):</strong>
                      <span className="text-slate-700 dark:text-slate-300">{scenario.ubd.grasps.situation}</span>
                    </div>
                    <div className="bg-blue-50/60 dark:bg-slate-800/60 p-2.5 rounded-xl border border-blue-100 dark:border-slate-700">
                      <strong className="text-[#004080] dark:text-sky-300 block font-bold mb-0.5">Product (Producto):</strong>
                      <span className="text-slate-700 dark:text-slate-300">{scenario.ubd.grasps.product}</span>
                    </div>
                    <div className="bg-blue-50/60 dark:bg-slate-800/60 p-2.5 rounded-xl border border-blue-100 dark:border-slate-700">
                      <strong className="text-[#004080] dark:text-sky-300 block font-bold mb-0.5">Standards (Criterios):</strong>
                      <span className="text-slate-700 dark:text-slate-300">{scenario.ubd.grasps.standards}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Educational Neuroscience & Universal Design */}
        {scenario.neuroscience && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-black uppercase text-emerald-900 dark:text-emerald-300 tracking-wider mb-2">
              <NeuroscienceIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Neurociencia Educativa & Andamiaje DUA Inclusivo</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-white dark:bg-slate-900/90 p-3 rounded-xl border border-emerald-100 dark:border-slate-800 shadow-xs">
                <strong className="text-emerald-900 dark:text-emerald-300 block text-[11px] mb-0.5 font-black">
                  🧠 Dopamine Hook:
                </strong>
                <p className="text-slate-700 dark:text-slate-300 text-[11px]">{scenario.neuroscience.dopamineHook || scenario.neuroscience.dopamine_hook || "Interactive gamified hook"}</p>
              </div>
              <div className="bg-white dark:bg-slate-900/90 p-3 rounded-xl border border-emerald-100 dark:border-slate-800 shadow-xs">
                <strong className="text-emerald-900 dark:text-emerald-300 block text-[11px] mb-0.5 font-black">
                  🧘 Lowering Affective Filter:
                </strong>
                <p className="text-slate-700 dark:text-slate-300 text-[11px]">{scenario.neuroscience.affectiveFilterStrategy || scenario.neuroscience.affective_filter || "Choral and low-stakes participation"}</p>
              </div>
              <div className="bg-white dark:bg-slate-900/90 p-3 rounded-xl border border-emerald-100 dark:border-slate-800 shadow-xs">
                <strong className="text-emerald-900 dark:text-emerald-300 block text-[11px] mb-0.5 font-black">
                  🤝 DUA Inclusivity:
                </strong>
                <p className="text-slate-700 dark:text-slate-300 text-[11px]">{scenario.neuroscience.duaAccommodations || scenario.neuroscience.dua_inclusivity || "Multimodal visual and tactile materials"}</p>
              </div>
              {(scenario.neuroscience.brainBreak || scenario.neuroscience.brain_break) && (
                <div className="bg-white dark:bg-slate-900/90 p-3 rounded-xl border border-emerald-100 dark:border-slate-800 sm:col-span-2 lg:col-span-1 shadow-xs">
                  <strong className="text-emerald-900 dark:text-emerald-300 block text-[11px] mb-0.5 font-black">
                    ⚡ Brain Break:
                  </strong>
                  <p className="text-slate-700 dark:text-slate-300 text-[11px]">{scenario.neuroscience.brainBreak || scenario.neuroscience.brain_break}</p>
                </div>
              )}
              {(scenario.neuroscience.cognitiveLoadStrategy || scenario.neuroscience.cognitive_load) && (
                <div className="bg-white dark:bg-slate-900/90 p-3 rounded-xl border border-emerald-100 dark:border-slate-800 sm:col-span-2 lg:col-span-2 shadow-xs">
                  <strong className="text-emerald-900 dark:text-emerald-300 block text-[11px] mb-0.5 font-black">
                    🧩 Cognitive Load Management:
                  </strong>
                  <p className="text-slate-700 dark:text-slate-300 text-[11px]">{scenario.neuroscience.cognitiveLoadStrategy || scenario.neuroscience.cognitive_load}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. Communicative Competences */}
        <div className="mb-6">
          <h4 className="text-xs font-black uppercase text-[#004080] dark:text-sky-300 tracking-wider mb-2 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-1">
            <AOAIcon className="w-4 h-4 text-[#004080] dark:text-sky-400" />
            3. Communicative Competences (Action-Oriented Framework)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50 dark:bg-slate-900/60 shadow-xs">
              <h5 className="font-bold text-[#004080] dark:text-sky-300 mb-1.5 flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 pb-1">
                <span>Linguistic Competence</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">(Know)</span>
              </h5>
              <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
                <p>
                  <strong className="text-slate-900 dark:text-slate-100">Grammar:</strong> {scenario.gramatica}
                </p>
                <p>
                  <strong className="text-slate-900 dark:text-slate-100">Vocabulary:</strong> {scenario.vocabulario}
                </p>
                <p>
                  <strong className="text-slate-900 dark:text-slate-100">Phonetics:</strong> {scenario.pronunciacion}
                </p>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50 dark:bg-slate-900/60 shadow-xs">
              <h5 className="font-bold text-[#004080] dark:text-sky-300 mb-1.5 flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 pb-1">
                <span>Pragmatic Competence</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">(Do)</span>
              </h5>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-slate-100">Communicative Functions:</strong>
                <br />
                {scenario.funciones}
              </p>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50 dark:bg-slate-900/60 shadow-xs">
              <h5 className="font-bold text-[#004080] dark:text-sky-300 mb-1.5 flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 pb-1">
                <span>Sociolinguistic Competence</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">(Be)</span>
              </h5>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {sociolinguisticText}
              </p>
            </div>
          </div>

          {/* 21st Century Skills Project Banner */}
          <div className="mt-3 p-3.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-700/50 rounded-xl flex items-center gap-3 shadow-xs">
            <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div className="text-xs">
              <strong className="text-amber-950 dark:text-amber-300 font-black uppercase">
                21st-Century Skills Unit Project:
              </strong>{" "}
              <span className="text-slate-900 dark:text-slate-100 font-bold">{scenario.proyecto}</span>
            </div>
          </div>
        </div>

        {/* 4. Specific SMART Objectives (5 Official Skills) */}
        <div className="mb-6">
          <h4 className="text-xs font-black uppercase text-[#004080] dark:text-sky-300 tracking-wider mb-2 border-b border-slate-200 dark:border-slate-700 pb-1">
            4. Five SMART Lesson Objectives (Listening, Reading, Speaking, Writing & Mediation)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            {fiveLessonPlans.map((plan) => (
              <div
                key={plan.lessonNum}
                className="p-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 flex items-start gap-2.5 shadow-xs"
              >
                <div className="w-6 h-6 rounded-full bg-[#004080] text-white font-bold flex items-center justify-center text-[11px] shrink-0 mt-0.5 dark:bg-sky-500 dark:text-slate-950">
                  L{plan.lessonNum}
                </div>
                <div>
                  <strong className="text-[#004080] dark:text-sky-300 font-bold">{plan.focus}:</strong>
                  <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-snug">
                    By the end of Lesson {plan.lessonNum} ({plan.periodsRange}), students will be able to {plan.objetivo}.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Materials and Differentiated Instruction */}
        <div className="mb-6">
          <h4 className="text-xs font-black uppercase text-[#004080] dark:text-sky-300 tracking-wider mb-2 border-b border-slate-200 dark:border-slate-700 pb-1">
            5. Materials & Differentiated Instruction (DUA / DLN Adaptaciones Curriculares)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/60 shadow-xs space-y-1">
              <strong className="text-slate-900 dark:text-slate-100 block font-bold mb-1">
                Teaching Materials & Supports ({supports.cefr}):
              </strong>
              <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-700 dark:text-slate-300">
                {supports.visualMaterials.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/60 shadow-xs space-y-1">
              <strong className="text-slate-900 dark:text-slate-100 block font-bold mb-1">
                Accommodations for Students with DLN:
              </strong>
              <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-700 dark:text-slate-300">
                {supports.duaSupports.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              {config.dlnNotes && config.dlnNotes.trim() && (
                <p className="pt-1.5 text-[11px] font-semibold text-purple-700 dark:text-purple-300 border-t border-slate-200 dark:border-slate-800">
                  Nota específica del grupo: {config.dlnNotes.trim()}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 6. Learning Sequence Schedule (Official 5-Lesson Table with Date & Microtasks) */}
        <div className="mb-8">
          <h4 className="text-xs font-black uppercase text-[#004080] dark:text-sky-300 tracking-wider mb-2 border-b border-slate-200 dark:border-slate-700 pb-1">
            6. Learning Sequence Schedule — 5 Official Lessons (Cronograma con Fecha y Microtareas)
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
              <thead>
                <tr className="bg-[#004080] text-white font-bold text-left dark:bg-slate-800">
                  <th className="p-2.5 border-r border-blue-800 dark:border-slate-700 w-[16%]">Fecha / Date</th>
                  <th className="p-2.5 border-r border-blue-800 dark:border-slate-700 w-[17%]">Lesson & Periods</th>
                  <th className="p-2.5 border-r border-blue-800 dark:border-slate-700 w-[25%]">Skill & Mode</th>
                  <th className="p-2.5 w-[42%]">Microtask & Expected Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300 dark:divide-slate-700 text-slate-800 dark:text-slate-200">
                {leccionesBaseData.map((lec, idx) => {
                  const plan = fiveLessonPlans[idx];
                  return (
                    <tr key={lec.num} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="p-2 border-r border-slate-300 dark:border-slate-700 align-top">
                        <input
                          type="text"
                          value={lessonDates[lec.num] || ""}
                          onChange={(e) => handleLessonDateChange(lec.num, e.target.value)}
                          placeholder="Ej: 12–14 May"
                          className="w-full bg-transparent border-b border-dashed border-slate-300 dark:border-slate-600 focus:border-[#004080] dark:focus:border-sky-400 text-[11px] py-0.5 outline-none"
                        />
                      </td>
                      <td className="p-2.5 border-r border-slate-300 dark:border-slate-700 align-top">
                        <div className="font-bold text-[#004080] dark:text-sky-300">Lesson {lec.num}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{lec.defaultPeriods}</div>
                      </td>
                      <td className="p-2.5 font-semibold border-r border-slate-300 dark:border-slate-700 align-top">
                        <div>{plan.focus}</div>
                        <span className="mt-0.5 inline-block text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          {lec.skillEs}
                        </span>
                      </td>
                      <td className="p-2.5 text-[11px] align-top">
                        <span className="inline-block font-bold text-[#004080] dark:text-sky-300 mr-1">
                          [{lec.microtaskLabel}]
                        </span>
                        {plan.outcome || plan.objetivo}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Official Signatures Line */}
        <div className="pt-8 border-t-2 border-slate-900 dark:border-slate-700 mt-10">
          <div className="grid grid-cols-2 gap-8 text-center text-xs text-slate-700 dark:text-slate-300">
            <div>
              <div className="border-b-2 border-dashed border-slate-400 dark:border-slate-600 w-3/4 mx-auto mb-2 h-10" />
              <p className="font-bold text-slate-900 dark:text-slate-100">{config.teacherName}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Teacher's Signature</p>
            </div>
            <div>
              <div className="border-b-2 border-dashed border-slate-400 dark:border-slate-600 w-3/4 mx-auto mb-2 h-10" />
              <p className="font-bold text-slate-900 dark:text-slate-100">Principal / Academic Supervisor</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Supervisor's Signature & Stamp</p>
            </div>
          </div>
        </div>
      </div>

      <PacingGuideModal
        isOpen={showPacingGuide}
        onClose={() => setShowPacingGuide(false)}
        weeklyHours={config.weeklyHours}
      />
    </div>
  );
};

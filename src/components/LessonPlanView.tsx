import React, { useState, useEffect } from "react";
import { PlannerConfig, Scenario, LessonStageDetail, GRADE_CEFR_MAP, GRADE_LABELS } from "../types";
import { OFFICIAL_LESSONS_PER_THEME, leccionesBaseData, getStageDurationForBlock, getWeeklyScheduleLabel } from "../data/curriculumData";
import { generateLessonPlan, getStudentLearningSupports } from "../data/lessonGenerator";
import { getScenarioMaterials } from "../data/lessonDatabase";
import { exportSingleLessonToDocx, exportAllLessonsToDocx, exportStudentWorksheetToDocx } from "../utils/docxExport";
import { PacingGuideModal } from "./PacingGuideModal";
import {
  getLessonPlannedDate,
  setLessonPlannedDate,
  STORAGE_SYNC_EVENT,
} from "../utils/localBackup";
import {
  Sparkles,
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
  ClipboardList,
  AlertTriangle,
  ShieldCheck,
  Loader2,
  X,
  Clock,
} from "lucide-react";
import {
  MeducaLogoIcon,
  LessonModuleIcon,
  NeuroscienceIcon,
} from "./ModuleIcons";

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
  const [isExportingDocx, setIsExportingDocx] = useState<boolean>(false);
  const [showPacingGuide, setShowPacingGuide] = useState<boolean>(false);
  const [sessionBlock, setSessionBlock] = useState<40 | 80>(() => {
    try {
      const saved = localStorage.getItem("meduca_session_block");
      return saved === "40" ? 40 : 80;
    } catch {
      return 80;
    }
  });

  const handleSessionBlockChange = (block: 40 | 80) => {
    setSessionBlock(block);
    try {
      localStorage.setItem("meduca_session_block", String(block));
    } catch {
      // ignore storage errors
    }
  };

  // Official MEDUCA Theme Planner: always 5 lessons (decoupled from weeklyHours)
  const totalLessonsCount = OFFICIAL_LESSONS_PER_THEME;
  const availableLessonNums = Array.from({ length: totalLessonsCount }, (_, i) => i + 1);
  const isPreschoolGrade = config.gradeLevel === "pre-k" || config.gradeLevel === "kinder";

  const themeName = scenario.temas?.[themeIndex] || scenario.temas?.[0] || scenario.nombre || "Unit Theme";
  const defaultLessonPlan = generateLessonPlan(
    activeLessonNum,
    themeName,
    scenario,
    config.gradeLevel,
    totalLessonsCount,
    themeIndex
  );

  const [plannedDate, setPlannedDate] = useState<string>(() =>
    getLessonPlannedDate(config.gradeLevel, scenario.id, themeIndex, activeLessonNum)
  );

  useEffect(() => {
    const refreshDate = () => {
      setPlannedDate(
        getLessonPlannedDate(config.gradeLevel, scenario.id, themeIndex, activeLessonNum)
      );
    };
    refreshDate();
    window.addEventListener(STORAGE_SYNC_EVENT, refreshDate);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, refreshDate);
  }, [config.gradeLevel, scenario.id, themeIndex, activeLessonNum]);

  const handlePlannedDateChange = (val: string) => {
    setPlannedDate(val);
    setLessonPlannedDate(config.gradeLevel, scenario.id, themeIndex, activeLessonNum, val);
  };

  // Custom edited stages & calibrated meta per lesson
  const storageKey = `meduca_custom_stages_${config.gradeLevel}_${scenario.id}_${themeIndex}_${activeLessonNum}`;
  const metaStorageKey = `meduca_calibrated_meta_${config.gradeLevel}_${scenario.id}_${themeIndex}_${activeLessonNum}`;

  type CalibrationPatches = {
    objetivo?: string;
    homework?: string;
    formativeAssessment?: string;
    stages?: Array<{ index: number; description?: string; neuroscienceTip?: string }>;
  };

  type CalibrationResult = {
    warnings: string[];
    patches: CalibrationPatches;
  };

  const [editedStages, setEditedStages] = useState<LessonStageDetail[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : defaultLessonPlan.stages;
    } catch {
      return defaultLessonPlan.stages;
    }
  });

  const [patchedMeta, setPatchedMeta] = useState<{ objetivo?: string; homework?: string; formativeAssessment?: string }>(() => {
    try {
      const saved = localStorage.getItem(metaStorageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [calibrationResult, setCalibrationResult] = useState<CalibrationResult | null>(null);
  const [calibrationError, setCalibrationError] = useState<string | null>(null);

  // Re-sync stages & meta when lesson, scenario, grade, or weekly hours change
  useEffect(() => {
    if (activeLessonNum > totalLessonsCount) {
      setActiveLessonNum(totalLessonsCount);
    }
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setEditedStages(JSON.parse(saved));
      } else {
        setEditedStages(defaultLessonPlan.stages);
      }
      const savedMeta = localStorage.getItem(metaStorageKey);
      setPatchedMeta(savedMeta ? JSON.parse(savedMeta) : {});
    } catch {
      setEditedStages(defaultLessonPlan.stages);
      setPatchedMeta({});
    }
    setCalibrationResult(null);
    setCalibrationError(null);
  }, [storageKey, metaStorageKey, activeLessonNum, scenario.id, themeIndex, config.gradeLevel, totalLessonsCount]);

  const lessonPlan = {
    ...defaultLessonPlan,
    ...(patchedMeta.objetivo ? { objetivo: patchedMeta.objetivo } : {}),
    ...(patchedMeta.homework ? { homework: patchedMeta.homework } : {}),
    ...(patchedMeta.formativeAssessment ? { formativeAssessment: patchedMeta.formativeAssessment } : {}),
    stages: editedStages,
  };

  const materials = getScenarioMaterials(config.gradeLevel, scenario, themeName);
  const gradeLabel = GRADE_LABELS[config.gradeLevel] || `${config.gradeLevel} Grade (${GRADE_CEFR_MAP[config.gradeLevel]})`;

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
      localStorage.removeItem(metaStorageKey);
      setEditedStages(defaultLessonPlan.stages);
      setPatchedMeta({});
      setCalibrationResult(null);
      setCalibrationError(null);
    } catch (err) {
      console.error("Failed to reset stage edits", err);
    }
  };

  const handleAuditAndCalibrate = async () => {
    setIsCalibrating(true);
    setCalibrationError(null);
    setCalibrationResult(null);
    try {
      const response = await fetch("/api/gemini/calibrate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade: config.gradeLevel,
          cefr: GRADE_CEFR_MAP[config.gradeLevel],
          totalLessons: totalLessonsCount,
          scenario: {
            id: scenario.id,
            nombre: scenario.nombre,
            vocabulario: scenario.vocabulario,
            gramatica: scenario.gramatica,
            funciones: scenario.funciones,
            proyecto: scenario.proyecto,
          },
          theme: themeName,
          plan: lessonPlan,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setCalibrationError(
          response.status === 429 || data?.code === "QUOTA_EXCEEDED"
            ? "Cuota gratuita alcanzada, manteniendo versión local calibrada"
            : data?.error || "Cuota gratuita alcanzada, manteniendo versión local calibrada"
        );
        return;
      }

      const warnings: string[] = Array.isArray(data?.warnings) ? data.warnings : [];
      const patches: CalibrationPatches = data?.patches && typeof data.patches === "object" ? data.patches : {};
      setCalibrationResult({ warnings, patches });
    } catch {
      setCalibrationError("Cuota gratuita alcanzada, manteniendo versión local calibrada");
    } finally {
      setIsCalibrating(false);
    }
  };

  const handleApplyCalibrationPatches = () => {
    if (!calibrationResult?.patches) return;
    const { objetivo, homework, formativeAssessment, stages } = calibrationResult.patches;

    const nextStages = [...editedStages];
    if (Array.isArray(stages)) {
      for (const p of stages) {
        if (typeof p.index === "number" && p.index >= 0 && p.index < nextStages.length) {
          nextStages[p.index] = {
            ...nextStages[p.index],
            ...(p.description ? { description: p.description } : {}),
            ...(p.neuroscienceTip ? { neuroscienceTip: p.neuroscienceTip } : {}),
          };
        }
      }
    }

    const nextMeta = {
      ...patchedMeta,
      ...(objetivo ? { objetivo } : {}),
      ...(homework ? { homework } : {}),
      ...(formativeAssessment ? { formativeAssessment } : {}),
    };

    setEditedStages(nextStages);
    setPatchedMeta(nextMeta);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextStages));
      localStorage.setItem(metaStorageKey, JSON.stringify(nextMeta));
    } catch {
      // ignore storage errors
    }
    setCalibrationResult(null);
  };

  const countProposedPatches = (patches?: CalibrationPatches): number => {
    if (!patches) return 0;
    let count = 0;
    if (patches.objetivo) count++;
    if (patches.homework) count++;
    if (patches.formativeAssessment) count++;
    if (Array.isArray(patches.stages)) {
      count += patches.stages.filter((s) => s.description || s.neuroscienceTip).length;
    }
    return count;
  };

  const handleCopyPlan = () => {
    const textToCopy = `
MINISTRY OF EDUCATION • DIRECTORATE OF ${config.region.toUpperCase()}
SCHOOL: ${config.schoolName} | GRADE: ${gradeLabel} | TEACHER: ${config.teacherName}
LESSON PLAN #${activeLessonNum} — ${themeName} (${lessonPlan.themeModeSummary || ""})
MODE: ${lessonPlan.communicationMode || ""} | BLOCK: ${sessionBlock === 80 ? "2 periods (80 min)" : "1 period (40 min)"}${plannedDate ? ` | DATE(S): ${plannedDate}` : ""}
SCHEDULE: ${getWeeklyScheduleLabel(config.weeklyHours)}
--------------------------------------------------
SCENARIO: ${scenario.id} - ${scenario.nombre}
FOCUS: ${lessonPlan.focus}
OBJECTIVE: By the end of this lesson sequence, students will be able to ${lessonPlan.objetivo}
LEARNING OUTCOME: ${lessonPlan.outcome || ""}

STAGES (${sessionBlock} MINUTES — ${sessionBlock === 80 ? "DOUBLE PERIOD: 2×40 MIN" : "SINGLE PERIOD: 1×40 MIN"}):
${lessonPlan.stages.map((st, i) => `${i + 1}. ${st.title} (${getStageDurationForBlock(i, sessionBlock)}): ${st.description}\n   [Neuroscience Insight]: ${st.neuroscienceTip}`).join('\n\n')}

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

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Lesson Selector & Actions Bar */}
      <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5 shadow-sm transition-colors">
        <div className="flex flex-wrap items-center gap-1.5">
          {availableLessonNums.map((num) => {
            const meta = leccionesBaseData.find((l) => l.num === num);
            const shortSkill = num === 4 && isPreschoolGrade ? "Pre-Lit" : meta?.skillEn || `L${num}`;
            return (
              <button
                key={num}
                onClick={() => {
                  setActiveLessonNum(num);
                  setActiveSubView("plan");
                }}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs whitespace-nowrap ${
                  activeLessonNum === num
                    ? "bg-[#004080] text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-black/20 text-[11px] flex items-center justify-center font-mono">
                  {num}
                </span>
                <span>L{num} · {shortSkill}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs xl:border-l border-slate-200 dark:border-slate-800 xl:pl-3">
          <button
            onClick={() => setShowPacingGuide(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#004080] dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-sky-300 border border-slate-300 dark:border-slate-700 transition-colors flex items-center gap-1.5 font-bold"
            title="Cómo dividir una lección en 2, 3 o 4 períodos y modelos anuales MEDUCA"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Guía Períodos</span>
          </button>
          <button
            onClick={handleAuditAndCalibrate}
            disabled={isCalibrating}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all flex items-center gap-1.5 shadow-xs active:scale-98 disabled:opacity-60"
            title="Audita el plan actual en memoria (edad, CEFR, 5 habilidades, contaminación y coherencia de periodos) sin regenerar ni tocar DOCX/PDF"
          >
            {isCalibrating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5" />
            )}
            <span>{isCalibrating ? "Auditando..." : "Auditar y Calibrar Pedagogía (IA)"}</span>
          </button>

          {onOpenAiCheck && (
            <button
              onClick={onOpenAiCheck}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black transition-all flex items-center gap-1.5 shadow-xs active:scale-98"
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
                await exportSingleLessonToDocx(config, scenario, themeIndex, activeLessonNum);
              } finally {
                setIsExportingDocx(false);
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#004080] border border-blue-200 dark:bg-[#004080]/30 dark:hover:bg-[#004080]/50 dark:text-sky-300 dark:border-sky-500/40 transition-colors flex items-center gap-1.5 font-bold shadow-xs disabled:opacity-50"
            title={`Descargar documento oficial Word (.docx) de la Lección #${activeLessonNum}`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExportingDocx ? "Generando..." : `Word L${activeLessonNum} (.docx)`}</span>
          </button>

          <button
            disabled={isExportingDocx}
            onClick={async () => {
              try {
                setIsExportingDocx(true);
                await exportAllLessonsToDocx(config, scenario, themeIndex);
              } finally {
                setIsExportingDocx(false);
              }
            }}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#004080] dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-sky-300 border border-slate-300 dark:border-slate-700 transition-colors font-bold shadow-xs disabled:opacity-50"
            title={`Descargar paquete completo de ${totalLessonsCount} lecciones en Word (.docx)`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Todas ({totalLessonsCount})</span>
          </button>

          <button
            disabled={isExportingDocx}
            onClick={async () => {
              try {
                setIsExportingDocx(true);
                await exportStudentWorksheetToDocx(config, scenario, themeIndex, {
                  mode: activeLessonNum,
                  includeAnswerKey: false,
                });
              } finally {
                setIsExportingDocx(false);
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 dark:text-amber-300 dark:border-amber-500/40 transition-colors flex items-center gap-1.5 font-bold shadow-xs disabled:opacity-50"
            title={`Descargar Hoja de Trabajo del Estudiante para la Lección #${activeLessonNum} (.docx)`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Worksheet L{activeLessonNum}</span>
          </button>

          <button
            onClick={handleCopyPlan}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors flex items-center gap-1.5 font-semibold"
            title="Copiar plan al portapapeles"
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
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* Independent Pedagogical Audit & Calibration Feedback Panel */}
      {calibrationError && (
        <div className="no-print rounded-2xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/40 p-4 flex items-start justify-between gap-3 text-xs text-amber-900 dark:text-amber-200 shadow-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">{calibrationError}</p>
              <p className="text-[11px] opacity-85 mt-0.5">
                Tu plan actual cargado en memoria no ha sido modificado ni borrado.
              </p>
            </div>
          </div>
          <button
            onClick={() => setCalibrationError(null)}
            className="p-1 rounded-lg hover:bg-amber-200/50 dark:hover:bg-amber-800/40"
            aria-label="Cerrar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {calibrationResult && (
        <div className="no-print rounded-2xl border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/80 dark:bg-emerald-950/30 p-4 space-y-3 text-xs text-slate-800 dark:text-slate-100 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Auditoría Pedagógica (IA) — {config.gradeLevel} ({GRADE_CEFR_MAP[config.gradeLevel]})</span>
            </h4>
            <button
              onClick={() => setCalibrationResult(null)}
              className="p-1 rounded-lg hover:bg-emerald-200/60 dark:hover:bg-emerald-900/50 text-slate-600 dark:text-slate-300"
              aria-label="Cerrar auditoría"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {calibrationResult.warnings.length > 0 ? (
            <div className="space-y-1">
              <p className="font-bold text-amber-800 dark:text-amber-300">
                Desajustes detectados ({calibrationResult.warnings.length}):
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-200">
                {calibrationResult.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-emerald-700 dark:text-emerald-300 font-semibold">
              Sin desajustes críticos: el plan cumple con edad, CEFR, 5 habilidades, mediación y coherencia de periodos.
            </p>
          )}

          {countProposedPatches(calibrationResult.patches) > 0 && (
            <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 border border-emerald-200 dark:border-emerald-800 p-3 space-y-1.5 text-[11px]">
              <p className="font-bold text-slate-700 dark:text-slate-200">
                Ajustes propuestos ({countProposedPatches(calibrationResult.patches)} campos):
              </p>
              {calibrationResult.patches.objetivo && (
                <p><span className="font-bold text-[#004080] dark:text-sky-300">Objetivo:</span> {calibrationResult.patches.objetivo}</p>
              )}
              {calibrationResult.patches.stages?.map((s, idx) => (
                <p key={idx}>
                  <span className="font-bold text-[#004080] dark:text-sky-300">Etapa {s.index + 1}:</span>{" "}
                  {s.description || s.neuroscienceTip}
                </p>
              ))}
              {calibrationResult.patches.formativeAssessment && (
                <p><span className="font-bold text-[#004080] dark:text-sky-300">Evaluación:</span> {calibrationResult.patches.formativeAssessment}</p>
              )}
              {calibrationResult.patches.homework && (
                <p><span className="font-bold text-[#004080] dark:text-sky-300">Tarea:</span> {calibrationResult.patches.homework}</p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              onClick={() => setCalibrationResult(null)}
              className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Descartar
            </button>
            {countProposedPatches(calibrationResult.patches) > 0 && (
              <button
                onClick={handleApplyCalibrationPatches}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors shadow-xs"
              >
                Aplicar ajustes
              </button>
            )}
          </div>
        </div>
      )}

      {/* Sub-view toggle */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubView("plan")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs ${
              activeSubView === "plan"
                ? "bg-[#004080] text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            }`}
          >
            <LessonModuleIcon className="w-3.5 h-3.5" />
            <span>Plan Oficial de 6 Etapas</span>
          </button>

          <button
            onClick={() => setActiveSubView("materials")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs ${
              activeSubView === "materials"
                ? "bg-[#004080] text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            }`}
          >
            {activeLessonNum === 1 && <Headphones className="w-3.5 h-3.5" />}
            {activeLessonNum === 2 && <FileText className="w-3.5 h-3.5" />}
            {activeLessonNum === 3 && <MessageSquare className="w-3.5 h-3.5" />}
            {activeLessonNum === 4 && <PenTool className="w-3.5 h-3.5" />}
            {activeLessonNum === 5 && <Award className="w-3.5 h-3.5" />}
            <span>Guiones y Materiales de Aula</span>
          </button>
        </div>

        <button
          onClick={() => setActiveSubView(activeSubView === "edit" ? "plan" : "edit")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubView === "edit"
              ? "bg-purple-600 text-white shadow-xs"
              : "bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700"
          }`}
        >
          <Edit3 className="w-3.5 h-3.5 text-purple-500" />
          <span>{activeSubView === "edit" ? "Cerrar Editor" : "Personalizar Etapas"}</span>
        </button>
      </div>

      {/* 1. EDIT STAGES MODE */}
      {activeSubView === "edit" && (
        <div className="bg-white dark:bg-[#0b1329] border border-purple-300 dark:border-purple-500/40 rounded-2xl p-6 shadow-sm space-y-6 text-slate-800 dark:text-slate-100">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-purple-700 dark:text-purple-300 flex items-center gap-2">
                <Edit3 className="w-4 h-4" />
                <span>Personalizador de Etapas — Lección #{activeLessonNum}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Ajuste la descripción de las etapas y las justificaciones neurocientíficas para su grupo escolar.
              </p>
            </div>
            <button
              onClick={handleResetStageEdits}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 flex items-center gap-1.5 border border-slate-300 dark:border-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer MEDUCA Original</span>
            </button>
          </div>

          <div className="space-y-4">
            {editedStages.map((st, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#004080] dark:text-sky-300">
                    Etapa {idx + 1}: {st.title} ({st.duration})
                  </span>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Descripción de Actividades:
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
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#004080] dark:focus:border-sky-400 font-sans shadow-xs"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Fundamentación Neurocientífica:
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
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#004080] dark:focus:border-sky-400 font-sans shadow-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={handleSaveStageEdits}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#004080] hover:bg-[#003366] text-white shadow-sm flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Cambios al Plan</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. CLASSROOM MATERIALS STUDIO VIEW */}
      {activeSubView === "materials" && (
        <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6 text-slate-800 dark:text-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/30 rounded-xl p-3">
            <div className="text-xs">
              <span className="font-bold text-amber-900 dark:text-amber-200">
                Hoja de Trabajo Imprimible (Lesson #{activeLessonNum})
              </span>
              <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
                Genera un archivo Word (.docx) listo para repartir en clase con Banco de Vocabulario y ejercicios.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={isExportingDocx}
                onClick={async () => {
                  try {
                    setIsExportingDocx(true);
                    await exportStudentWorksheetToDocx(config, scenario, themeIndex, {
                      mode: activeLessonNum,
                      includeAnswerKey: true,
                    });
                  } finally {
                    setIsExportingDocx(false);
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Worksheet L{activeLessonNum} + Clave (.docx)</span>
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
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unidad Completa (.docx)</span>
              </button>
            </div>
          </div>
          {activeLessonNum === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-[#004080] dark:text-sky-300 flex items-center gap-2">
                    <Headphones className="w-4 h-4 text-[#004080] dark:text-sky-400" />
                    <span>Guion de Comprensión Auditiva: {materials.listening.title}</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Utilice este diálogo para lectura del docente o simulación de audio en clase.
                  </p>
                </div>

                <button
                  onClick={() =>
                    handlePlayTTS(
                      materials.listening.lines.map((l) => `${l.speaker} says: ${l.text}`).join(". ")
                    )
                  }
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs ${
                    isPlayingAudio
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-[#004080] hover:bg-[#003366] text-white"
                  }`}
                >
                  {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isPlayingAudio ? "Detener Audio" : "Escuchar en Inglés"}</span>
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/80 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                {materials.listening.lines.map((l, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-[#004080] dark:text-sky-400 font-bold shrink-0">{l.speaker}:</span>
                    <span className="text-slate-800 dark:text-slate-200 font-sans">"{l.text}"</span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 rounded-xl space-y-2">
                <span className="text-xs font-bold text-[#004080] dark:text-sky-300">
                  Acciones Kinestésicas TPR (Total Physical Response):
                </span>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {materials.listening.tprActions.map((a, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-[#004080] dark:text-sky-400">👉</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeLessonNum === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-[#004080] dark:text-sky-300 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#004080] dark:text-sky-400" />
                    <span>Lectura Guiada: {materials.reading.title}</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Texto para lectura compartida y hoja de trabajo.
                  </p>
                </div>

                <button
                  onClick={() => handlePlayTTS(materials.reading.storyText)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs ${
                    isPlayingAudio
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-[#004080] hover:bg-[#003366] text-white"
                  }`}
                >
                  {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isPlayingAudio ? "Detener" : "Lectura en Voz Alta"}</span>
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/80 rounded-xl p-5 border border-slate-200 dark:border-slate-800 text-xs md:text-sm text-slate-800 dark:text-slate-200 leading-relaxed space-y-3">
                <p className="font-bold text-[#004080] dark:text-sky-300">{materials.reading.title}</p>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">{materials.reading.storyText}</p>
              </div>
            </div>
          )}

          {activeLessonNum === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-[#004080] dark:text-sky-300 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#004080] dark:text-sky-400" />
                    <span>Diálogo de Práctica Oral en Parejas</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {materials.speaking.scenarioContext}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {materials.speaking.lines.map((l, i) => (
                  <div
                    key={i}
                    className="p-3 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-xs"
                  >
                    <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-[#004080]/40 text-[#004080] dark:text-sky-300 font-bold shrink-0">
                      {l.speaker}
                    </span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium">"{l.text}"</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeLessonNum === 4 && (
            <div className="space-y-4">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-[#004080] dark:text-sky-300 flex items-center gap-2">
                  <PenTool className="w-4 h-4 text-[#004080] dark:text-sky-400" />
                  <span>Modelo de Producción Escrita</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {materials.writing.prompt}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/80 rounded-xl p-4 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 font-mono whitespace-pre-line leading-relaxed">
                {materials.writing.writingModel}
              </div>
            </div>
          )}

          {activeLessonNum >= 5 && (
            <div className="space-y-4">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-[#004080] dark:text-sky-300 flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#004080] dark:text-sky-400" />
                  <span>Proyecto Culminante & Mediación Lingüística</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {materials.project.title}
                </p>
              </div>

              <div className="p-4 bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 rounded-xl space-y-2">
                <span className="text-xs font-bold text-[#004080] dark:text-sky-300">
                  Frases Guía para la Mediación entre Pares:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {materials.project.mediationPhrases.map((m, i) => (
                    <div key={i} className="p-2.5 bg-white dark:bg-slate-900 rounded-lg text-xs text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 italic shadow-xs">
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
      <div className="meduca-page bg-white dark:bg-[#0c142b] text-slate-900 dark:text-slate-100 rounded-2xl p-6 md:p-10 shadow-md border border-slate-200 dark:border-slate-800 font-sans transition-all">
        {/* Header Header */}
        <div className="border-b-2 border-[#004080] dark:border-sky-500/60 pb-4 mb-6">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <span className="text-[10px] font-black tracking-widest text-[#004080] dark:text-sky-300 uppercase flex items-center gap-1.5">
                <MeducaLogoIcon className="w-4 h-4 text-[#004080] dark:text-sky-400 inline" />
                MINISTERIO DE EDUCACIÓN • DIRECCIÓN DE {config.region.toUpperCase()}
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                LESSON PLANNER — LECCIÓN #{activeLessonNum} OF {totalLessonsCount}
              </h2>
              <p className="text-xs font-bold text-[#004080] dark:text-sky-300 mt-0.5 flex flex-wrap items-center gap-2">
                <span>
                  Primary Skill Focus: <span className="underline">{lessonPlan.focus}</span>
                </span>
                {lessonPlan.communicationMode && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-sky-950/60 text-[#004080] dark:text-sky-300">
                    Mode: {lessonPlan.communicationMode}
                  </span>
                )}
              </p>
            </div>
            <div className="text-right text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs">
              <p>{config.schoolName}</p>
              <p className="text-[#004080] dark:text-sky-300">{gradeLabel}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {lessonPlan.themeModeSummary || `Theme ${themeIndex + 1}`}
              </p>
            </div>
          </div>
        </div>

        {/* Lesson Overview Table */}
        <div className="mb-6 overflow-x-auto">
          <table className="w-full text-xs border-collapse border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
            <tbody>
              <tr className="border-b border-slate-300 dark:border-slate-700">
                <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left w-1/4 border-r border-slate-300 dark:border-slate-700">
                  Scenario ({scenario.id}):
                </th>
                <td className="p-2.5 font-bold text-slate-900 dark:text-slate-100 border-r border-slate-300 dark:border-slate-700">
                  {scenario.nombre}
                </td>
                <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700 w-1/6">
                  Theme #{themeIndex + 1}:
                </th>
                <td className="p-2.5 font-bold text-[#004080] dark:text-sky-300">{themeName}</td>
              </tr>
              <tr className="border-b border-slate-300 dark:border-slate-700">
                <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                  Fecha(s) prevista(s):
                </th>
                <td className="p-2 border-r border-slate-300 dark:border-slate-700">
                  <input
                    type="text"
                    value={plannedDate}
                    onChange={(e) => handlePlannedDateChange(e.target.value)}
                    placeholder="Ej: 12–14 de mayo (según períodos)"
                    className="w-full bg-transparent border-b border-dashed border-slate-300 dark:border-slate-600 focus:border-[#004080] dark:focus:border-sky-400 text-xs py-0.5 outline-none text-slate-900 dark:text-slate-100"
                  />
                </td>
                <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                  Tiempo de Sesión:
                </th>
                <td className="p-2.5 font-semibold text-slate-900 dark:text-slate-100">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-[#004080] dark:text-sky-300">
                      {sessionBlock === 80 ? "2 periods · 80 min" : "1 period · 40 min"}
                    </span>
                    <div className="no-print inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-[10px]">
                      <button
                        type="button"
                        onClick={() => handleSessionBlockChange(40)}
                        className={`px-2 py-0.5 font-bold transition-colors ${
                          sessionBlock === 40
                            ? "bg-[#004080] text-white"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        1×40m
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSessionBlockChange(80)}
                        className={`px-2 py-0.5 font-bold transition-colors ${
                          sessionBlock === 80
                            ? "bg-[#004080] text-white"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        2×40m (80m)
                      </button>
                    </div>
                  </div>
                  <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                    {lessonPlan.periodsRange || "2 periods (×40 min)"} • 40 min/period
                  </div>
                </td>
              </tr>
              <tr className="border-b border-slate-300 dark:border-slate-700">
                <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                  Specific Objective:
                </th>
                <td className="p-2.5 font-medium text-slate-900 dark:text-slate-100" colSpan={3}>
                  By the end of this lesson sequence, students will be able to {lessonPlan.objetivo}.
                </td>
              </tr>
              <tr className="bg-blue-50/40 dark:bg-blue-950/20">
                <th className="bg-blue-100/60 dark:bg-[#004080]/30 text-[#004080] dark:text-sky-300 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                  Learning Outcome:
                </th>
                <td className="p-2.5 font-semibold text-slate-900 dark:text-slate-100" colSpan={3}>
                  {lessonPlan.outcome || `By the end of this lesson sequence, students will be able to ${lessonPlan.objetivo}.`}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 6 Action-Oriented Lesson Stages */}
        <div className="mb-6 space-y-4">
          <h3 className="text-xs font-black uppercase text-[#004080] dark:text-sky-300 tracking-wider flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#004080] dark:border-sky-500/60 pb-1">
            <span>Las Seis Etapas Orientadas a la Acción (6-Stage Action-Oriented Sequence)</span>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 normal-case">
              Bloque activo: {sessionBlock === 80 ? "80 min (2 × 40 min)" : "40 min (1 × 40 min)"} — {config.weeklyHours === 7 ? "2 días dobles + 3 sencillos/sem" : `${config.weeklyHours} períodos × 40 min/sem`}
            </span>
          </h3>

          <div className="space-y-3">
            {lessonPlan.stages.map((stage, idx) => {
              const hasEmc =
                idx === 0 &&
                /Engage:/i.test(stage.description) &&
                /Model:/i.test(stage.description) &&
                /Clarify:/i.test(stage.description);

              const renderStageDescription = () => {
                if (!hasEmc) return stage.description;
                const parts = stage.description
                  .split(/(?=(?:Engage|Model|Clarify):)/i)
                  .map((p) => p.trim())
                  .filter(Boolean);
                return (
                  <ul className="space-y-1.5">
                    {parts.map((part, pIdx) => {
                      const match = part.match(/^(Engage|Model|Clarify):\s*(.*)$/i);
                      if (!match) return <li key={pIdx}>{part}</li>;
                      const labelMap: Record<string, string> = {
                        engage: "Engage (Involucrar)",
                        model: "Model (Modelar)",
                        clarify: "Clarify (Aclarar)",
                      };
                      const label = labelMap[match[1].toLowerCase()] || match[1];
                      return (
                        <li key={pIdx} className="flex items-start gap-2">
                          <span className="font-bold text-[#004080] dark:text-sky-300 shrink-0">
                            • {label}:
                          </span>
                          <span>{match[2]}</span>
                        </li>
                      );
                    })}
                  </ul>
                );
              };

              return (
                <div
                  key={idx}
                  className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs bg-slate-50/50 dark:bg-slate-900/50 transition-colors"
                >
                  {/* Stage Header */}
                  <div className="bg-[#004080] dark:bg-slate-800 text-white px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-bold">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-white text-[#004080] dark:bg-sky-400 dark:text-slate-950 text-[10px] flex items-center justify-center font-black shrink-0">
                        {idx + 1}
                      </span>
                      <span>{stage.title}</span>
                    </div>
                    <span className="bg-black/20 text-white px-2 py-0.5 rounded text-[10px] font-mono shrink-0">
                      ⏱️ {getStageDurationForBlock(idx, sessionBlock)}
                    </span>
                  </div>

                  {/* Stage Description Body */}
                  <div className="p-3.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed border-b border-slate-200 dark:border-slate-800">
                    {renderStageDescription()}
                  </div>

                {/* Neuroscience Tip Block */}
                <div className="p-3 bg-blue-50/50 dark:bg-[#004080]/15 border-t border-blue-100 dark:border-slate-800 flex items-start gap-2.5 text-[11px]">
                  <NeuroscienceIcon className="w-4 h-4 text-[#004080] dark:text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#004080] dark:text-sky-300 font-black">
                      Fundamento Neurocientífico:
                    </strong>{" "}
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{stage.neuroscienceTip}</span>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        </div>

        {/* Comments and Assessment Section */}
        <div className="mb-8">
          <h3 className="text-xs font-black uppercase text-[#004080] dark:text-sky-300 tracking-wider mb-2 border-b border-slate-200 dark:border-slate-700 pb-1">
            Evaluación Formativa, Tareas y Observaciones
          </h3>

          <table className="w-full text-xs border-collapse border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
            <tbody>
              <tr className="border-b border-slate-300 dark:border-slate-700">
                <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left w-1/3 border-r border-slate-300 dark:border-slate-700">
                  Estrategia de Evaluación Formativa:
                </th>
                <td className="p-2.5 text-slate-800 dark:text-slate-200 font-medium">{lessonPlan.formativeAssessment}</td>
              </tr>
              <tr className="border-b border-slate-300 dark:border-slate-700">
                <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                  Actividad de Refuerzo / Homework:
                </th>
                <td className="p-2.5 text-slate-800 dark:text-slate-200 font-medium">{lessonPlan.homework}</td>
              </tr>
              <tr>
                <th className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold p-2.5 text-left border-r border-slate-300 dark:border-slate-700">
                  Teacher Comments / ¿Dónde quedé y qué retomar?:
                </th>
                <td className="p-2.5 text-slate-600 dark:text-slate-400 italic">
                  {lessonPlan.teacherComments}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Student Learning Supports, Materials & DUA/DLN Calibration */}
        {(() => {
          const supports = getStudentLearningSupports(config.gradeLevel, activeLessonNum, scenario, themeName);
          return (
            <div className="mb-8 rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/80 dark:border-emerald-800/60 pb-2">
                <h3 className="text-xs font-black uppercase text-emerald-800 dark:text-emerald-300 tracking-wider">
                  Recursos, Andamiaje y Apoyos Cognitivos para el Estudiante
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                  {supports.ageBandLabel} • {supports.cefr} • {supports.attentionWindow}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] text-slate-800 dark:text-slate-200">
                <div className="rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                  <p className="font-bold text-[#004080] dark:text-sky-300">Materiales y Apoyos Visuales/Sensoriales</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {supports.visualMaterials.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                  <p className="font-bold text-[#004080] dark:text-sky-300">Andamiaje Lingüístico y Mediación</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {supports.languageScaffolds.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                  <p className="font-bold text-[#004080] dark:text-sky-300">Carga Cognitiva y Ritmo de Aprendizaje</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {supports.cognitivePacing.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                  <p className="font-bold text-[#004080] dark:text-sky-300">Inclusión DUA / Adaptaciones DLN</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {supports.duaSupports.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                  {config.dlnNotes && (
                    <p className="pt-1 text-[10.5px] font-semibold text-purple-700 dark:text-purple-300">
                      Nota del grupo: {config.dlnNotes}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-white dark:bg-slate-900/70 border border-emerald-200 dark:border-emerald-800/60 p-3 text-[11px]">
                <p className="font-bold text-emerald-800 dark:text-emerald-300 mb-1">
                  Metas Claras para el Estudiante ("Yo puedo..."):
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {supports.iCanChecks.map((check, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-200">
                      <span className="text-emerald-600 dark:text-emerald-400 font-black">✓</span>
                      <span>{check}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Signatures */}
        <div className="pt-6 border-t-2 border-slate-900 dark:border-slate-700 mt-8">
          <div className="grid grid-cols-2 gap-8 text-center text-xs text-slate-700 dark:text-slate-300">
            <div>
              <div className="border-b-2 border-dashed border-slate-400 dark:border-slate-600 w-3/4 mx-auto mb-2 h-8" />
              <p className="font-bold text-slate-900 dark:text-slate-100">{config.teacherName}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Firma del Docente de Inglés</p>
            </div>
            <div>
              <div className="border-b-2 border-dashed border-slate-400 dark:border-slate-600 w-3/4 mx-auto mb-2 h-8" />
              <p className="font-bold text-slate-900 dark:text-slate-100">Coordinación / Dirección Escolar</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Sello y Aprobación</p>
            </div>
          </div>
        </div>
      </div>

      <PacingGuideModal
        isOpen={showPacingGuide}
        onClose={() => setShowPacingGuide(false)}
        weeklyHours={config.weeklyHours}
        lessonNum={activeLessonNum}
      />
    </div>
  );
};

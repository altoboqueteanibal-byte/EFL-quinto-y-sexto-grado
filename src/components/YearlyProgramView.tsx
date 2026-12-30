import React, { useEffect, useMemo, useState } from "react";
import {
  PlannerConfig,
  Scenario,
  YearlyProgramState,
  YearlyQuarterId,
  YearlyQuarterMeta,
  YearlyScenarioChoice,
  GRADE_LABELS,
  GRADE_CEFR_MAP,
} from "../types";
import { OFFICIAL_LESSONS_PER_THEME, PERIOD_DURATION_MINUTES } from "../data/curriculumData";
import { cleanThemeLabel, exportYearlyProgramToDocx } from "../utils/docxExport";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Download,
  Printer,
  RotateCcw,
  BookOpen,
  FileText,
  Layers,
  Clock,
  ChevronDown,
  ChevronUp,
  Check,
} from "lucide-react";

interface YearlyProgramViewProps {
  config: PlannerConfig;
  scenarios: Scenario[];
  onOpenThemePlan: (scenario: Scenario, themeIndex: number) => void;
  onOpenLessonPlan: (scenario: Scenario, themeIndex: number) => void;
}

const QUARTER_ORDER: YearlyQuarterId[] = ["Q1", "Q2", "Q3"];

const DEFAULT_QUARTERS: Record<YearlyQuarterId, YearlyQuarterMeta> = {
  Q1: {
    id: "Q1",
    title: "1ST QUARTER",
    dateRange: "March 2nd – May 29th",
    bigIdea: "Expressing Ourselves and Connecting with Others",
  },
  Q2: {
    id: "Q2",
    title: "2ND QUARTER",
    dateRange: "June 8th – September 4th",
    bigIdea: "Expressing Ourselves and Connecting with Others",
  },
  Q3: {
    id: "Q3",
    title: "3RD QUARTER",
    dateRange: "September 14th – December 11th",
    bigIdea: "Nature and Wellness",
  },
};

function getDefaultQuarterForIndex(index: number): YearlyQuarterId {
  if (index <= 1) return "Q1";
  if (index <= 3) return "Q2";
  return "Q3";
}

function buildDefaultState(scenarios: Scenario[], year: string): YearlyProgramState {
  const choices: Record<string, YearlyScenarioChoice> = {};
  scenarios.forEach((scenario, idx) => {
    const allThemeIndices = (scenario.temas || []).map((_, tIdx) => tIdx);
    const isCoreSix = idx < 6 && !scenario.isCustom;
    choices[scenario.id] = {
      selected: isCoreSix,
      quarter: getDefaultQuarterForIndex(idx),
      selectedThemes: allThemeIndices,
    };
  });
  return {
    year,
    quarters: {
      Q1: { ...DEFAULT_QUARTERS.Q1 },
      Q2: { ...DEFAULT_QUARTERS.Q2 },
      Q3: { ...DEFAULT_QUARTERS.Q3 },
    },
    choices,
  };
}

function mergeWithCurrentScenarios(
  saved: Partial<YearlyProgramState> | null,
  scenarios: Scenario[],
  fallbackYear: string
): YearlyProgramState {
  const base = buildDefaultState(scenarios, saved?.year || fallbackYear);
  if (!saved) return base;

  const mergedQuarters: Record<YearlyQuarterId, YearlyQuarterMeta> = {
    Q1: { ...base.quarters.Q1, ...(saved.quarters?.Q1 || {}) },
    Q2: { ...base.quarters.Q2, ...(saved.quarters?.Q2 || {}) },
    Q3: { ...base.quarters.Q3, ...(saved.quarters?.Q3 || {}) },
  };

  const mergedChoices: Record<string, YearlyScenarioChoice> = { ...base.choices };
  if (saved.choices) {
    scenarios.forEach((scenario) => {
      const existing = saved.choices?.[scenario.id];
      if (!existing) return;
      const totalThemes = scenario.temas?.length || 0;
      const validThemes = Array.isArray(existing.selectedThemes)
        ? existing.selectedThemes.filter((i) => Number.isInteger(i) && i >= 0 && i < totalThemes)
        : Array.from({ length: totalThemes }, (_, i) => i);
      const safeQuarter: YearlyQuarterId =
        existing.quarter === "Q1" || existing.quarter === "Q2" || existing.quarter === "Q3"
          ? existing.quarter
          : mergedChoices[scenario.id].quarter;

      mergedChoices[scenario.id] = {
        selected: Boolean(existing.selected) && validThemes.length > 0,
        quarter: safeQuarter,
        selectedThemes:
          validThemes.length > 0
            ? validThemes
            : Array.from({ length: totalThemes }, (_, i) => i),
      };
    });
  }

  return {
    year: saved.year || fallbackYear,
    quarters: mergedQuarters,
    choices: mergedChoices,
  };
}

function getStorageKey(grade: string, year: string): string {
  return `meduca_yearly_program_${grade}_${year}`;
}

function loadSavedState(grade: string, year: string, scenarios: Scenario[]): YearlyProgramState {
  try {
    const raw = localStorage.getItem(getStorageKey(grade, year));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<YearlyProgramState>;
      return mergeWithCurrentScenarios(parsed, scenarios, year);
    }
  } catch {
    // Ignore storage read errors
  }
  return buildDefaultState(scenarios, year);
}

export const YearlyProgramView: React.FC<YearlyProgramViewProps> = ({
  config,
  scenarios,
  onOpenThemePlan,
  onOpenLessonPlan,
}) => {
  const [selectedYear, setSelectedYear] = useState<string>(() => config.year || "2027");
  const [state, setState] = useState<YearlyProgramState>(() =>
    loadSavedState(config.gradeLevel, config.year || "2027", scenarios)
  );
  const [showQuarterEditor, setShowQuarterEditor] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Sync when grade, year, or scenario list (e.g. custom units) changes
  useEffect(() => {
    setState(loadSavedState(config.gradeLevel, selectedYear, scenarios));
  }, [config.gradeLevel, selectedYear, scenarios.map((s) => `${s.id}:${(s.temas || []).length}`).join("|")]);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(config.gradeLevel, selectedYear), JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state, config.gradeLevel, selectedYear]);

  const gradeLabel = GRADE_LABELS[config.gradeLevel] || config.gradeLevel;
  const cefrLevel = GRADE_CEFR_MAP[config.gradeLevel] || "A1";
  const weeklyPeriods = Math.max(1, config.weeklyHours || 7);

  const summary = useMemo(() => {
    const selectedScenarios = scenarios.filter((s) => state.choices[s.id]?.selected);
    const totalThemesAvailable = scenarios.reduce((acc, s) => acc + (s.temas?.length || 0), 0);
    const totalThemesSelected = selectedScenarios.reduce((acc, s) => {
      const validCount = (state.choices[s.id]?.selectedThemes || []).filter(
        (idx) => idx >= 0 && idx < (s.temas?.length || 0)
      ).length;
      return acc + validCount;
    }, 0);
    const periodsPerTheme = weeklyPeriods >= 7 ? 14 : weeklyPeriods * 2;
    const totalPlannedLessons = totalThemesSelected * OFFICIAL_LESSONS_PER_THEME;
    const totalPeriodsNeeded = totalThemesSelected * periodsPerTheme;
    const estimatedWeeks = weeklyPeriods > 0 ? Math.round((totalPeriodsNeeded / weeklyPeriods) * 10) / 10 : 0;

    return {
      selectedCount: selectedScenarios.length,
      totalScenarios: scenarios.length,
      totalThemesSelected,
      totalThemesAvailable,
      totalPlannedLessons,
      totalPeriodsNeeded,
      estimatedWeeks,
      periodsPerTheme,
    };
  }, [scenarios, state.choices, weeklyPeriods]);

  const handleToggleScenario = (scenario: Scenario) => {
    setState((prev) => {
      const current = prev.choices[scenario.id] || {
        selected: false,
        quarter: "Q3" as YearlyQuarterId,
        selectedThemes: (scenario.temas || []).map((_, i) => i),
      };
      const allIndices = (scenario.temas || []).map((_, i) => i);
      const nextSelected = !current.selected;
      return {
        ...prev,
        choices: {
          ...prev.choices,
          [scenario.id]: {
            ...current,
            selected: nextSelected,
            selectedThemes:
              nextSelected && current.selectedThemes.length === 0
                ? allIndices
                : current.selectedThemes.length > 0
                ? current.selectedThemes
                : allIndices,
          },
        },
      };
    });
  };

  const handleToggleTheme = (scenario: Scenario, themeIdx: number) => {
    setState((prev) => {
      const current = prev.choices[scenario.id] || {
        selected: false,
        quarter: "Q3" as YearlyQuarterId,
        selectedThemes: [],
      };
      const isActive = current.selected && current.selectedThemes.includes(themeIdx);
      let nextThemes: number[];
      if (isActive) {
        nextThemes = current.selectedThemes.filter((i) => i !== themeIdx);
      } else if (!current.selected) {
        nextThemes = [themeIdx];
      } else {
        nextThemes = [...current.selectedThemes, themeIdx].sort((a, b) => a - b);
      }

      const nextSelected = nextThemes.length > 0;
      const fallbackAll = (scenario.temas || []).map((_, i) => i);
      return {
        ...prev,
        choices: {
          ...prev.choices,
          [scenario.id]: {
            ...current,
            selected: nextSelected,
            selectedThemes: nextSelected ? nextThemes : fallbackAll,
          },
        },
      };
    });
  };

  const handleChangeQuarter = (scenarioId: string, quarter: YearlyQuarterId) => {
    setState((prev) => {
      const current = prev.choices[scenarioId];
      if (!current) return prev;
      return {
        ...prev,
        choices: {
          ...prev.choices,
          [scenarioId]: { ...current, quarter },
        },
      };
    });
  };

  const handleUpdateQuarterMeta = (
    quarterId: YearlyQuarterId,
    field: "dateRange" | "bigIdea",
    value: string
  ) => {
    setState((prev) => ({
      ...prev,
      quarters: {
        ...prev.quarters,
        [quarterId]: {
          ...prev.quarters[quarterId],
          [field]: value,
        },
      },
    }));
  };

  const applyPreset = (mode: "core6" | "all" | "model3" | "model4" | "clear") => {
    setState((prev) => {
      const nextChoices: Record<string, YearlyScenarioChoice> = {};
      scenarios.forEach((s, idx) => {
        const allIndices = (s.temas || []).map((_, i) => i);
        const existingQuarter = prev.choices[s.id]?.quarter || getDefaultQuarterForIndex(idx);
        let selected = false;
        let quarter: YearlyQuarterId = existingQuarter;

        if (mode === "core6") {
          selected = idx < 6 && !s.isCustom;
          quarter = getDefaultQuarterForIndex(idx);
        } else if (mode === "all") {
          selected = true;
          quarter = getDefaultQuarterForIndex(idx);
        } else if (mode === "model3") {
          selected = idx < 3 && !s.isCustom;
          quarter = idx === 0 ? "Q1" : idx === 1 ? "Q2" : "Q3";
        } else if (mode === "model4") {
          selected = idx < 4 && !s.isCustom;
          quarter = idx <= 1 ? "Q1" : idx === 2 ? "Q2" : "Q3";
        } else {
          selected = false;
        }

        nextChoices[s.id] = {
          selected,
          quarter,
          selectedThemes: allIndices,
        };
      });
      return { ...prev, choices: nextChoices };
    });
  };

  const handleReset = () => {
    setState(buildDefaultState(scenarios, selectedYear));
  };

  const handleExportDocx = async () => {
    setIsExporting(true);
    try {
      await exportYearlyProgramToDocx(config, scenarios, { ...state, year: selectedYear });
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Interactive Configuration Panel (Hidden on Print) */}
      <section className="no-print bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-5">
        {/* Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#004080]/30 border border-blue-200 dark:border-sky-500/30 flex items-center justify-center text-[#004080] dark:text-sky-400 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Plan Anual / Yearly Program — {gradeLabel}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Escoge exactamente qué <strong>escenarios</strong> y qué <strong>temas individuales</strong> impartirás en cada trimestre, sin numeraciones duplicadas y en <strong>1 sola página horizontal</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Año:</span>
              <input
                type="text"
                value={selectedYear}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
                  setSelectedYear(val || "2027");
                }}
                aria-label="Año lectivo del plan anual"
                className="w-14 bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none text-center"
              />
            </div>

            <button
              type="button"
              onClick={handleExportDocx}
              disabled={isExporting}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#004080] hover:bg-[#003366] text-white transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? "Generando..." : "Descargar Word (.docx)"}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Restablecer selección por defecto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/30 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Escenarios Activos
            </div>
            <div className="text-xl font-black text-emerald-900 dark:text-emerald-200 mt-0.5">
              {summary.selectedCount} <span className="text-xs font-semibold opacity-75">de {summary.totalScenarios}</span>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/30 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#004080] dark:text-sky-400">
              Temas Elegidos
            </div>
            <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
              {summary.totalThemesSelected}{" "}
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                de {summary.totalThemesAvailable}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Layers className="w-3 h-3" /> Theme Planners
            </div>
            <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
              {summary.totalThemesSelected}{" "}
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                ({summary.totalPlannedLessons} lecc.)
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/30 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-400 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Ritmo ({weeklyPeriods} × {PERIOD_DURATION_MINUTES}m)
            </div>
            <div className="text-xl font-black text-amber-950 dark:text-amber-200 mt-0.5">
              ~{summary.estimatedWeeks}{" "}
              <span className="text-xs font-semibold opacity-80">sem. ({summary.totalPeriodsNeeded}p)</span>
            </div>
          </div>
        </div>

        {/* Presets Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
              Selección rápida:
            </span>
            {[
              { id: "core6", label: "6 Fundamentales (S1–S6)" },
              { id: "all", label: "Todos" },
              { id: "model3", label: "Modelo 3 (S1–S3)" },
              { id: "model4", label: "Modelo 4 (S1–S4)" },
              { id: "clear", label: "Limpiar" },
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id as "core6" | "all" | "model3" | "model4" | "clear")}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-[#004080]/50 text-slate-700 hover:text-[#004080] dark:text-slate-200 dark:hover:text-sky-300 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowQuarterEditor((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#004080] dark:text-sky-400 hover:underline cursor-pointer"
          >
            {showQuarterEditor ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{showQuarterEditor ? "Ocultar fechas y Big Ideas" : "Editar fechas y Big Ideas"}</span>
          </button>
        </div>

        {/* Editable Quarter Metadata */}
        {showQuarterEditor && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            {QUARTER_ORDER.map((qId) => {
              const qMeta = state.quarters[qId];
              return (
                <div
                  key={qId}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-3 space-y-2"
                >
                  <div className="text-xs font-extrabold text-[#004080] dark:text-sky-400">
                    {qMeta.title}
                  </div>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                      Fechas
                    </span>
                    <input
                      type="text"
                      value={qMeta.dateRange}
                      onChange={(e) => handleUpdateQuarterMeta(qId, "dateRange", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#004080]/40"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                      Big Idea
                    </span>
                    <input
                      type="text"
                      value={qMeta.bigIdea}
                      onChange={(e) => handleUpdateQuarterMeta(qId, "bigIdea", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#004080]/40"
                    />
                  </label>
                </div>
              );
            })}
          </div>
        )}

        {/* Per-Scenario & Individual Theme Selector Cards */}
        <div className="space-y-3">
          {scenarios.map((scenario) => {
            const choice = state.choices[scenario.id] || {
              selected: false,
              quarter: "Q3" as YearlyQuarterId,
              selectedThemes: (scenario.temas || []).map((_, i) => i),
            };
            const isSelected = choice.selected;
            const themeList = scenario.temas || [];

            return (
              <div
                key={scenario.id}
                className={`rounded-xl border transition-all p-3.5 ${
                  isSelected
                    ? "border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/35 dark:bg-emerald-950/15"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/35"
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Scenario Toggle */}
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleToggleScenario(scenario)}
                      className="mt-0.5 shrink-0 cursor-pointer"
                      aria-label={isSelected ? `Desmarcar ${scenario.nombre}` : `Seleccionar ${scenario.nombre}`}
                    >
                      {isSelected ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleToggleScenario(scenario)}
                          className="text-left text-sm font-bold text-slate-900 dark:text-white hover:text-[#004080] dark:hover:text-sky-400 cursor-pointer"
                        >
                          {scenario.id} — {scenario.nombre}
                        </button>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isSelected
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                              : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {isSelected ? "SELECCIONADO" : "Opcional"}
                        </span>
                        {scenario.isCustom && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">
                            Personalizado
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Marca o desmarca temas individuales abajo. Al elegir un tema, el escenario se activa automáticamente.
                      </p>
                    </div>
                  </div>

                  {/* Quarter Selector */}
                  <div className="flex items-center gap-1.5 shrink-0 pl-7 md:pl-0">
                    <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mr-1">
                      Trimestre:
                    </span>
                    {QUARTER_ORDER.map((qId) => (
                      <button
                        key={qId}
                        type="button"
                        onClick={() => handleChangeQuarter(scenario.id, qId)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          choice.quarter === qId
                            ? "bg-[#004080] text-white shadow-xs"
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                        }`}
                      >
                        {qId}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Individual Themes Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3 pl-7">
                  {themeList.map((rawTheme, tIdx) => {
                    const cleanName = cleanThemeLabel(rawTheme);
                    const isThemeChecked = isSelected && choice.selectedThemes.includes(tIdx);
                    return (
                      <div
                        key={`${scenario.id}_t_${tIdx}`}
                        className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 transition-colors ${
                          isThemeChecked
                            ? "border-[#004080]/40 dark:border-sky-500/40 bg-white dark:bg-slate-950/70"
                            : "border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/30 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleTheme(scenario, tIdx)}
                          className="flex items-center gap-2 text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                              isThemeChecked
                                ? "bg-[#004080] border-[#004080] text-white"
                                : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                            }`}
                          >
                            {isThemeChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                            <strong className="text-[#004080] dark:text-sky-400">{tIdx + 1}.</strong> {cleanName}
                          </span>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenThemePlan(scenario, tIdx)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-[#004080] hover:bg-blue-50 dark:hover:bg-slate-800 dark:hover:text-sky-400 transition-colors cursor-pointer"
                            title="Abrir Theme Plan"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenLessonPlan(scenario, tIdx)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-[#004080] hover:bg-blue-50 dark:hover:bg-slate-800 dark:hover:text-sky-400 transition-colors cursor-pointer"
                            title="Abrir Lecciones (L1–L5)"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Official Single-Page Landscape Printable Preview */}
      <article className="meduca-page yearly-print-canvas bg-white text-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm p-5 sm:p-7 space-y-3">
        {/* Official MEDUCA Header */}
        <header className="text-center border-b-2 border-[#004080] pb-2 space-y-0.5">
          <p className="text-[11px] font-extrabold tracking-wide text-[#004080] uppercase">
            República de Panamá • Ministerio de Educación
          </p>
          <p className="text-[10px] font-bold text-slate-800 uppercase">
            Dirección Regional de Educación de {config.region || "Panamá"}
          </p>
          <p className="text-[10px] font-semibold text-slate-600 uppercase">
            {config.schoolName || "Centro Educativo"}
          </p>
          <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight pt-0.5">
            YEARLY PROGRAM {selectedYear} • PLANIFICACIÓN ANUAL
          </h1>
          <p className="text-[10px] text-slate-500 font-medium">
            Asignatura: English as a Foreign Language (EFL) • Nivel: {gradeLabel} ({cefrLevel}) • Horario: {weeklyPeriods} × {PERIOD_DURATION_MINUTES} min/sem
          </p>
        </header>

        {/* Metadata Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-300 divide-y sm:divide-y-0 sm:divide-x divide-slate-300 bg-slate-50">
          <div className="px-2.5 py-1.5">
            <div className="text-[8.5px] font-bold uppercase text-slate-500">Centro Educativo:</div>
            <div className="text-[10.5px] font-bold text-slate-900">{config.schoolName || "—"}</div>
          </div>
          <div className="px-2.5 py-1.5">
            <div className="text-[8.5px] font-bold uppercase text-slate-500">Docente:</div>
            <div className="text-[10.5px] font-bold text-slate-900">{config.teacherName || "—"}</div>
          </div>
          <div className="px-2.5 py-1.5">
            <div className="text-[8.5px] font-bold uppercase text-slate-500">Grado / Nivel:</div>
            <div className="text-[10.5px] font-bold text-slate-900">
              {gradeLabel} ({cefrLevel})
            </div>
          </div>
          <div className="px-2.5 py-1.5">
            <div className="text-[8.5px] font-bold uppercase text-slate-500">Selección Anual:</div>
            <div className="text-[10.5px] font-bold text-slate-900">
              {summary.selectedCount}/{summary.totalScenarios} escenarios • {summary.totalThemesSelected}/{summary.totalThemesAvailable} temas
            </div>
          </div>
        </div>

        {/* Quarters & Tables */}
        <div className="space-y-2.5">
          {QUARTER_ORDER.map((qId) => {
            const qMeta = state.quarters[qId];
            const qScenarios = scenarios.filter((s) => (state.choices[s.id]?.quarter || "Q3") === qId);

            return (
              <div key={qId} className="page-break-inside-avoid space-y-1">
                <div>
                  <h2 className="text-[11.5px] font-extrabold text-[#004080]">
                    {qMeta.title} ({qMeta.dateRange})
                  </h2>
                  <p className="text-[9.5px] italic text-slate-600">
                    <span className="font-semibold">Big Idea:</span> {qMeta.bigIdea}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-slate-300 text-[10px]">
                    <thead>
                      <tr className="bg-[#004080] text-white">
                        <th className="border border-slate-300 px-2 py-1 text-center font-bold w-32">
                          Estado
                        </th>
                        <th className="border border-slate-300 px-2 py-1 text-left font-bold w-64">
                          Escenario MEDUCA
                        </th>
                        <th className="border border-slate-300 px-2 py-1 text-left font-bold">
                          Temas Curriculares Seleccionados (Themes)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {qScenarios.length > 0 ? (
                        qScenarios.map((scenario, rowIdx) => {
                          const choice = state.choices[scenario.id] || {
                            selected: false,
                            quarter: qId,
                            selectedThemes: [],
                          };
                          const isSelected = choice.selected;
                          const totalThemes = scenario.temas?.length || 0;
                          const validSelected = (choice.selectedThemes || [])
                            .filter((idx) => idx >= 0 && idx < totalThemes)
                            .sort((a, b) => a - b);

                          const displayThemes =
                            isSelected && validSelected.length > 0
                              ? validSelected
                                  .map((idx) => `${idx + 1}. ${cleanThemeLabel(scenario.temas[idx])}`)
                                  .join("   ")
                              : (scenario.temas || [])
                                  .map((t, idx) => `${idx + 1}. ${cleanThemeLabel(t)}`)
                                  .join("   ");

                          const isPartial =
                            isSelected && totalThemes > 1 && validSelected.length > 0 && validSelected.length < totalThemes;

                          return (
                            <tr
                              key={scenario.id}
                              className={rowIdx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}
                            >
                              <td
                                className={`border border-slate-300 px-2 py-1 text-center align-middle ${
                                  isSelected
                                    ? "bg-emerald-50 text-emerald-800 font-bold"
                                    : "bg-slate-50 text-slate-500"
                                }`}
                              >
                                <div>{isSelected ? "✓ SELECCIONADO" : "Opcional"}</div>
                                {isPartial && (
                                  <div className="text-[8.5px] font-semibold text-sky-700">
                                    ({validSelected.length} de {totalThemes} temas)
                                  </div>
                                )}
                              </td>
                              <td
                                className={`border border-slate-300 px-2 py-1 align-middle ${
                                  isSelected ? "font-bold text-slate-900" : "text-slate-500"
                                }`}
                              >
                                {scenario.id} — {scenario.nombre}
                              </td>
                              <td
                                className={`border border-slate-300 px-2 py-1 align-middle ${
                                  isSelected ? "text-slate-900" : "italic text-slate-500"
                                }`}
                              >
                                {displayThemes || "—"}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={3}
                            className="border border-slate-300 px-2 py-2 text-center italic text-slate-500"
                          >
                            Sin escenarios asignados a este trimestre.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>

        {/* Signatures Block */}
        <footer className="pt-6 pb-1 grid grid-cols-2 gap-12 sm:gap-24 page-break-inside-avoid">
          <div className="text-center border-t border-slate-800 pt-1">
            <div className="text-[10.5px] font-bold text-slate-900">
              {config.teacherName || "Docente de Inglés"}
            </div>
            <div className="text-[9px] text-slate-600">Docente de Inglés (EFL)</div>
          </div>
          <div className="text-center border-t border-slate-800 pt-1">
            <div className="text-[10.5px] font-bold text-slate-900">
              Dirección / Supervisión Escolar
            </div>
            <div className="text-[9px] text-slate-600">
              {config.schoolName || "Centro Educativo"}
            </div>
          </div>
        </footer>
      </article>
    </div>
  );
};

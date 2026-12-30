import React, { useState } from "react";
import { X, Clock, Calendar, BookOpen, CheckCircle2 } from "lucide-react";

interface PacingGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  weeklyHours: number;
  lessonNum?: number;
}

const WEEKLY_40_MIN_MAP = [
  {
    week: "Semana 1 (7 períodos × 40 min = 280 min)",
    days: [
      {
        day: "Día 1 · Doble (80 min)",
        plan: "L1 — Listening: ciclo completo de 6 etapas (12 + 12 + 16 + 20 + 12 + 8 min).",
      },
      {
        day: "Día 2 · Sencillo (40 min)",
        plan: "L2 — Reading & Phonemic Awareness (Parte 1): Stages 1–2 + cierre breve (2–3 min).",
      },
      {
        day: "Día 3 · Sencillo (40 min)",
        plan: "L2 — Reading & Phonemic Awareness (Parte 2): Repaso (3–5 min) + Stages 3–6.",
      },
      {
        day: "Día 4 · Doble (80 min)",
        plan: "L3 — Speaking: ciclo completo de 6 etapas (12 + 12 + 16 + 20 + 12 + 8 min).",
      },
      {
        day: "Día 5 · Sencillo (40 min)",
        plan: "L4 — Writing / Project Prep (Parte 1): Stages 1–2 + mapa de ideas y banco de palabras.",
      },
    ],
  },
  {
    week: "Semana 2 (7 períodos × 40 min = 280 min)",
    days: [
      {
        day: "Día 1 · Doble (80 min)",
        plan: "L4 — Writing / Project Prep (Parte 2): Repaso + Stages 3–6 (borrador y pieza del proyecto).",
      },
      {
        day: "Día 2 · Sencillo (40 min)",
        plan: "L5 — Project & Mediation (Parte 1): Stages 1–2 + roles y ensayo de mediación.",
      },
      {
        day: "Día 3 · Sencillo (40 min)",
        plan: "L5 — Project & Mediation (Parte 2): Repaso + ensayo guiado (Stage 3).",
      },
      {
        day: "Día 4 · Doble (80 min)",
        plan: "L5 — Project Showcase & Mediation (Final): Stages 4–6 (presentaciones, rúbrica y reflexión).",
      },
      {
        day: "Día 5 · Sencillo (40 min)",
        plan: "Consolidación / DUA / Portafolio: refuerzo fonémico, recuperación o cierre del Tema.",
      },
    ],
  },
];

const PERIOD_SPLITS = [
  {
    id: "double",
    title: "Bloque Doble (2 × 40 min = 80 min)",
    bestFor: "Ideal para los 2 días dobles semanales — completa las 6 etapas sin apresurar.",
    periods: [
      {
        label: "1er período (40 min)",
        blocks: [
          "Stage 1 — Warm-up / Pre-task (Engage, Model & Clarify): 12 min",
          "Stage 2 — Presentation (input principal y fonema clave): 12 min",
          "Stage 3 — Preparation (andamiaje y práctica guiada): 16 min",
        ],
      },
      {
        label: "2do período (40 min)",
        blocks: [
          "Stage 4 — Performance (Microtarea / Proyecto): 20 min",
          "Stage 5 — Assessment / Post-task (retroalimentación): 12 min",
          "Stage 6 — Reflection (metacognición y puente a la siguiente lección): 8 min",
        ],
      },
    ],
  },
  {
    id: "single",
    title: "2 Días Sencillos (2 × 40 min)",
    bestFor: "Ideal para los días de 1 período (40 min) sin recortar tareas comunicativas.",
    periods: [
      {
        label: "Día A (40 min)",
        blocks: [
          "Stage 1 — Warm-up / Pre-task (Engage, Model & Clarify): 12 min",
          "Stage 2 — Presentation (ejemplos y vocabulario en contexto): 14 min",
          "Inicio suave de Stage 3 o práctica rápida: 10 min",
          "Cierre breve + anotar en Teacher Comments dónde retomar: 4 min",
        ],
      },
      {
        label: "Día B (40 min)",
        blocks: [
          "Repaso rápido de tarjetas/ejemplo del Día A: 4 min",
          "Stage 3 / 4 — Preparation & Performance: 22 min",
          "Stage 5 — Assessment / Post-task: 8 min",
          "Stage 6 — Reflection: 6 min",
        ],
      },
    ],
  },
  {
    id: "compact",
    title: "1 Período Compacto (40 min)",
    bestFor: "Solo cuando se necesita completar una microtarea breve en un solo período de 40 min.",
    periods: [
      {
        label: "Único período (40 min exactos)",
        blocks: [
          "Stage 1 (6 min) + Stage 2 (6 min)",
          "Stage 3 (8 min) + Stage 4 (10 min)",
          "Stage 5 (6 min) + Stage 6 (4 min) — Total exacto: 40 min",
        ],
      },
    ],
  },
];

const ANNUAL_MODELS = [
  {
    title: "Modelo 1: 3 Escenarios / Año (1 por Trimestre)",
    subtitle: "Transición gradual con amplio tiempo para consolidación",
    rows: [
      "3 escenarios × 2 temas = 6 Theme Planners / año",
      "5 lecciones por tema = 30 lecciones anuales",
      "Con 7 períodos × 40 min/sem: aprox. 3 semanas por tema",
    ],
    note: "Permite consolidar rutinas AoA sin apresurar tareas comunicativas.",
  },
  {
    title: "Modelo 2: 4 Escenarios / Año",
    subtitle: "Ritmo equilibrado con espacio para proyectos y refuerzo",
    rows: [
      "4 escenarios × 2 temas = 8 Theme Planners / año",
      "5 lecciones por tema = 40 lecciones anuales",
      "Con 7 períodos × 40 min/sem: aprox. 2.5 semanas por tema",
    ],
    note: "Equilibra cobertura temática con tiempo real para mediación y proyecto.",
  },
  {
    title: "Modelo 3: 6 Escenarios Fundamentales / Año",
    subtitle: "Ideal para 7 períodos × 40 min/semana (280 min/sem)",
    rows: [
      "6 escenarios fundamentales × 2 temas = 12 Theme Planners / año",
      "5 lecciones por tema = 60 lecciones anuales",
      "Con 7 períodos × 40 min/sem: 2 semanas (14 períodos × 40 min = 560 min) por tema",
    ],
    note: "Cubre los 6 escenarios fundamentales con espacio para consolidación y evaluación.",
  },
];

export const PacingGuideModal: React.FC<PacingGuideModalProps> = ({
  isOpen,
  onClose,
  weeklyHours,
  lessonNum,
}) => {
  const [tab, setTab] = useState<"weekly" | "splits" | "annual">("weekly");
  const [splitId, setSplitId] = useState<string>("double");

  if (!isOpen) return null;

  const activeSplit = PERIOD_SPLITS.find((s) => s.id === splitId) || PERIOD_SPLITS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4 no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-700 shadow-2xl p-5 sm:p-6 space-y-5 text-slate-800 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-black text-[#004080] dark:text-sky-300 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Guía de Períodos de 40 Minutos (MEDUCA)</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Horario configurado:{" "}
              <strong className="text-[#004080] dark:text-sky-300">
                {weeklyHours === 7
                  ? "7 períodos × 40 min/sem (2 días dobles de 80 min + 3 días sencillos de 40 min)"
                  : `${weeklyHours} períodos × 40 min/sem (${weeklyHours * 40} min/sem)`}
              </strong>
              {lessonNum ? ` • Lección #${lessonNum}` : ""}.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            aria-label="Cerrar guía"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("weekly")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              tab === "weekly"
                ? "bg-[#004080] text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Mi Horario (7 × 40m)</span>
          </button>
          <button
            onClick={() => setTab("splits")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              tab === "splits"
                ? "bg-[#004080] text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Bloques 40m / 80m</span>
          </button>
          <button
            onClick={() => setTab("annual")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              tab === "annual"
                ? "bg-[#004080] text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Modelos Anuales</span>
          </button>
        </div>

        {tab === "weekly" ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 p-3 text-xs">
              <strong>Distribución sugerida de 1 Tema (5 Lecciones) en 2 Semanas:</strong>{" "}
              <span className="text-slate-700 dark:text-slate-300">
                14 períodos × 40 min = 560 min (sin bloques de 60 min). Use el selector{" "}
                <strong>1×40m / 2×40m (80m)</strong> dentro del plan diario para ver los tiempos exactos.
              </span>
            </div>

            {WEEKLY_40_MIN_MAP.map((wk) => (
              <div
                key={wk.week}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-2.5"
              >
                <h4 className="text-xs font-black text-[#004080] dark:text-sky-300">{wk.week}</h4>
                <div className="space-y-1.5">
                  {wk.days.map((d) => (
                    <div
                      key={d.day}
                      className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3 text-[11px] bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-2.5"
                    >
                      <span className="font-bold text-[#004080] dark:text-sky-300 shrink-0 sm:w-44">
                        {d.day}
                      </span>
                      <span className="text-slate-700 dark:text-slate-300">{d.plan}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : tab === "splits" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {PERIOD_SPLITS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSplitId(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    splitId === s.id
                      ? "border-[#004080] bg-blue-50 text-[#004080] dark:border-sky-400 dark:bg-sky-950/50 dark:text-sky-300"
                      : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 p-3 text-xs">
              <strong className="text-[#004080] dark:text-sky-300">{activeSplit.title}:</strong>{" "}
              <span className="text-slate-700 dark:text-slate-300">{activeSplit.bestFor}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeSplit.periods.map((p) => (
                <div
                  key={p.label}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 space-y-2"
                >
                  <h4 className="text-xs font-black text-[#004080] dark:text-sky-300 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{p.label}</span>
                  </h4>
                  <ul className="space-y-1.5 text-[11px] text-slate-700 dark:text-slate-300">
                    {p.blocks.map((b, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-slate-600 dark:text-slate-400 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/50 rounded-xl p-3">
              <strong>Consejo práctico (MEDUCA p. 19):</strong> Si en un período de 40 min no se completa toda la lección, anote en{" "}
              <em>Teacher Comments</em> exactamente en qué etapa quedó y retome con un repaso breve de 3–5 min al día siguiente.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {ANNUAL_MODELS.map((m) => (
              <div
                key={m.title}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-2"
              >
                <div>
                  <h4 className="text-xs font-black text-[#004080] dark:text-sky-300">{m.title}</h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">{m.subtitle}</p>
                </div>
                <ul className="space-y-1 text-[11px] text-slate-800 dark:text-slate-200">
                  {m.rows.map((r, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] italic text-slate-600 dark:text-slate-400">{m.note}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

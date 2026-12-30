import { Scenario, GradeLevel, LessonBase } from "../types";
import { preKScenarios, kinderScenarios } from "./preKAndKinderData";
import { grade1Scenarios, grade2Scenarios } from "./grade1And2Data";
import { grade3Scenarios, grade4Scenarios } from "./grade3And4Data";
import { grade5Scenarios, grade6Scenarios } from "./grades5And6Data";

export const escenariosData: Record<GradeLevel, Scenario[]> = {
  "pre-k": preKScenarios,
  "kinder": kinderScenarios,
  "1st": grade1Scenarios,
  "2nd": grade2Scenarios,
  "3rd": grade3Scenarios,
  "4th": grade4Scenarios,
  "5th": grade5Scenarios,
  "6th": grade6Scenarios,
};

export const OFFICIAL_LESSONS_PER_THEME = 5;
export const PERIOD_DURATION_MINUTES = 40;
export const SINGLE_PERIOD_MINUTES = 40;
export const DOUBLE_PERIOD_MINUTES = 80;

export function getWeeklyScheduleLabel(weeklyHours: number = 7): string {
  if (weeklyHours === 7) {
    return "7 periods/wk × 40 min (2 days × 80 min · 3 days × 40 min = 280 min/wk)";
  }
  const totalMin = weeklyHours * PERIOD_DURATION_MINUTES;
  return `${weeklyHours} periods/wk × 40 min (${totalMin} min/wk)`;
}

// Exact stage allocations summing to 40 min (1 period) or 80 min (2 periods) — never 60 min
export const STAGE_MINUTES_40 = [6, 6, 8, 10, 6, 4]; // sum = 40 min
export const STAGE_MINUTES_80 = [12, 12, 16, 20, 12, 8]; // sum = 80 min

export function getStageDurationForBlock(stageIndex: number, block: 40 | 80): string {
  const arr = block === 80 ? STAGE_MINUTES_80 : STAGE_MINUTES_40;
  const mins = arr[stageIndex] ?? arr[0];
  return `${mins} min`;
}

export interface ThemeCommunicationModes {
  themeNumber: number;
  themeSummary: string;
  listening: string;
  reading: string;
  speaking: string;
  writing: string;
  mediation: string;
  mediationTypes: string;
}

export function getThemeCommunicationModes(themeIndex: number = 0): ThemeCommunicationModes {
  if (themeIndex === 0) {
    return {
      themeNumber: 1,
      themeSummary: "Theme 1 — Receptive & Productive Focus",
      listening: "Receptive",
      reading: "Reading & Phonemic Awareness",
      speaking: "Productive",
      writing: "Productive",
      mediation: "Text / Concept",
      mediationTypes: "Mediación de Texto / Concepto",
    };
  }
  return {
    themeNumber: themeIndex + 1,
    themeSummary: `Theme ${themeIndex + 1} — Interactive Focus`,
    listening: "Interactive",
    reading: "Reading & Phonemic Awareness",
    speaking: "Interactive",
    writing: "Interactive",
    mediation: "Communication / Concept",
    mediationTypes: "Mediación de Comunicación / Concepto",
  };
}

export const leccionesBaseData: LessonBase[] = [
  {
    num: 1,
    focus: "Listening & Language Foundations",
    skillEn: "Listening",
    skillEs: "Comprensión Oral y Fundamentos del Lenguaje",
    objetivo: "identify key vocabulary and main ideas from spoken input using visual supports and gestures",
    defaultPeriods: "2 periods (80 min) or 2×40 min",
    microtaskLabel: "Microtarea 1",
    stageTimings: ["12 min (80m) / 6 min (40m)", "12 min (80m) / 6 min (40m)", "16 min (80m) / 8 min (40m)", "20 min (80m) / 10 min (40m)", "12 min (80m) / 6 min (40m)", "8 min (80m) / 4 min (40m)"],
  },
  {
    num: 2,
    focus: "Reading & Phonemic Awareness",
    skillEn: "Reading",
    skillEs: "Comprensión de Lectura y Conceptos en Textos",
    objetivo: "identify key words, sounds, and main ideas from contextualized visual/written texts",
    defaultPeriods: "2 periods (2×40 min) or 1×80 min",
    microtaskLabel: "Microtarea 2",
    stageTimings: ["12 min (80m) / 6 min (40m)", "12 min (80m) / 6 min (40m)", "16 min (80m) / 8 min (40m)", "20 min (80m) / 10 min (40m)", "12 min (80m) / 6 min (40m)", "8 min (80m) / 4 min (40m)"],
  },
  {
    num: 3,
    focus: "Speaking: Productive & Interactive Tasks",
    skillEn: "Speaking",
    skillEs: "Tareas de Expresión Oral",
    objetivo: "produce short, intelligible utterances using target sentence frames in guided exchanges",
    defaultPeriods: "2–3 periods (80–120 min)",
    microtaskLabel: "Microtarea 3",
    stageTimings: ["12 min (80m) / 6 min (40m)", "12 min (80m) / 6 min (40m)", "16 min (80m) / 8 min (40m)", "20 min (80m) / 10 min (40m)", "12 min (80m) / 6 min (40m)", "8 min (80m) / 4 min (40m)"],
  },
  {
    num: 4,
    focus: "Writing & Project Preparation",
    skillEn: "Writing",
    skillEs: "Expresión Escrita y Preparación del Proyecto",
    objetivo: "organize target vocabulary and structures into a scaffolded written artifact preparing the 21st-century project",
    defaultPeriods: "2–3 periods (80–120 min)",
    microtaskLabel: "Microtarea 4",
    stageTimings: ["12 min (80m) / 6 min (40m)", "12 min (80m) / 6 min (40m)", "16 min (80m) / 8 min (40m)", "20 min (80m) / 10 min (40m)", "12 min (80m) / 6 min (40m)", "8 min (80m) / 4 min (40m)"],
  },
  {
    num: 5,
    focus: "21st-Century Project Showcase & Mediation",
    skillEn: "Mediation",
    skillEs: "Finalización del Proyecto con Énfasis en Mediación",
    objetivo: "collaborate to finalize and present the 21st-century project applying communicative mediation strategies",
    defaultPeriods: "2–3 periods (80–120 min)",
    microtaskLabel: "Proyecto + Mediación",
    stageTimings: ["12 min (80m) / 6 min (40m)", "12 min (80m) / 6 min (40m)", "16 min (80m) / 8 min (40m)", "20 min (80m) / 10 min (40m)", "12 min (80m) / 6 min (40m)", "8 min (80m) / 4 min (40m)"],
  },
];

export const stageTitles = [
  "Stage 1 - Warm-up / Pre-task (Engage, Model & Clarify)",
  "Stage 2 - Presentation",
  "Stage 3 - Preparation",
  "Stage 4 - Performance",
  "Stage 5 - Assessment / Post-task",
  "Stage 6 - Reflection",
];



import { ALL_GRADES, GradeLevel, PlannerConfig, Scenario } from "../types";

export const CONFIG_STORAGE_KEY = "meduca_config";
export const THEME_STORAGE_KEY = "meduca_theme";
export const SIDEBAR_STORAGE_KEY = "meduca_sidebar_collapsed";
export const SESSION_BLOCK_STORAGE_KEY = "meduca_session_block";
export const STORAGE_SYNC_EVENT = "meduca-storage-updated";

export const DEFAULT_PLANNER_CONFIG: PlannerConfig = {
  schoolName: "Escuela Cerro Iglesia",
  teacherName: "Aníbal Castillo / English Department",
  region: "San Miguelito",
  gradeLevel: "5th",
  trimester: "II TRIMESTRE",
  weeklyHours: 7,
  weeks: "Week 8 - Week 12",
  year: "2026",
};

export interface MeducaBackupSummary {
  customScenariosCount: number;
  yearlyProgramsCount: number;
  editedLessonsCount: number;
  calibratedLessonsCount: number;
  plannedDatesCount: number;
  estimatedBytes: number;
}

export interface MeducaBackupSnapshot {
  app: "meduca-efl-planner";
  version: 1;
  exportedAt: string;
  userEmail?: string;
  config: PlannerConfig;
  preferences: {
    theme?: string;
    sidebarCollapsed?: string;
    sessionBlock?: string;
  };
  customScenariosByGrade: Partial<Record<GradeLevel, Scenario[]>>;
  entries: Record<string, string>;
  summary: MeducaBackupSummary;
}

export function notifyStorageUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(STORAGE_SYNC_EVENT));
  }
}

function normalizeTrimester(val: unknown): PlannerConfig["trimester"] {
  if (val === "I TRIMESTRE" || val === "I TRIMESTER") return "I TRIMESTRE";
  if (val === "III TRIMESTRE" || val === "III TRIMESTER") return "III TRIMESTRE";
  return "II TRIMESTRE";
}

export function loadPlannerConfig(): PlannerConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_PLANNER_CONFIG;
    const parsed = JSON.parse(raw) as Partial<PlannerConfig>;
    return {
      ...DEFAULT_PLANNER_CONFIG,
      ...parsed,
      trimester: normalizeTrimester(parsed.trimester),
      weeklyHours:
        typeof parsed.weeklyHours === "number" && parsed.weeklyHours >= 1 && parsed.weeklyHours <= 20
          ? parsed.weeklyHours
          : DEFAULT_PLANNER_CONFIG.weeklyHours,
    };
  } catch {
    return DEFAULT_PLANNER_CONFIG;
  }
}

export function savePlannerConfig(config: PlannerConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore localStorage quota errors
  }
}

export function loadCustomScenariosFromLocal(): Record<GradeLevel, Scenario[]> {
  const result: Record<GradeLevel, Scenario[]> = {
    "pre-k": [],
    kinder: [],
    "1st": [],
    "2nd": [],
    "3rd": [],
    "4th": [],
    "5th": [],
    "6th": [],
  };
  for (const grade of ALL_GRADES) {
    try {
      const raw = localStorage.getItem(`meduca_custom_${grade}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          result[grade] = parsed;
        }
      }
    } catch {
      // Fallback to empty array
    }
  }
  return result;
}

// Unified date helpers keeping LessonPlanView & ThemePlanOverview synchronized
export function getLessonPlannedDate(
  grade: GradeLevel,
  scenarioId: string,
  themeIndex: number,
  lessonNum: number
): string {
  try {
    const directKey = `meduca_lesson_date_${grade}_${scenarioId}_${themeIndex}_${lessonNum}`;
    const directVal = localStorage.getItem(directKey);
    if (directVal) return directVal;

    const themeKey = `meduca_theme_dates_${grade}_${scenarioId}_${themeIndex}`;
    const themeRaw = localStorage.getItem(themeKey);
    if (themeRaw) {
      const map = JSON.parse(themeRaw) as Record<number, string>;
      return map?.[lessonNum] || "";
    }
  } catch {
    // Ignore read errors
  }
  return "";
}

export function setLessonPlannedDate(
  grade: GradeLevel,
  scenarioId: string,
  themeIndex: number,
  lessonNum: number,
  value: string
): void {
  try {
    const directKey = `meduca_lesson_date_${grade}_${scenarioId}_${themeIndex}_${lessonNum}`;
    if (value) {
      localStorage.setItem(directKey, value);
    } else {
      localStorage.removeItem(directKey);
    }

    const themeKey = `meduca_theme_dates_${grade}_${scenarioId}_${themeIndex}`;
    const themeRaw = localStorage.getItem(themeKey);
    const themeMap: Record<number, string> = themeRaw ? JSON.parse(themeRaw) : {};
    if (value) {
      themeMap[lessonNum] = value;
    } else {
      delete themeMap[lessonNum];
    }
    if (Object.keys(themeMap).length > 0) {
      localStorage.setItem(themeKey, JSON.stringify(themeMap));
    } else {
      localStorage.removeItem(themeKey);
    }
    notifyStorageUpdated();
  } catch {
    // Ignore write errors
  }
}

export function getThemePlannedDates(
  grade: GradeLevel,
  scenarioId: string,
  themeIndex: number,
  totalLessons = 5
): Record<number, string> {
  const merged: Record<number, string> = {};
  try {
    const themeKey = `meduca_theme_dates_${grade}_${scenarioId}_${themeIndex}`;
    const themeRaw = localStorage.getItem(themeKey);
    if (themeRaw) {
      const parsed = JSON.parse(themeRaw) as Record<number, string>;
      Object.entries(parsed).forEach(([k, v]) => {
        if (v) merged[Number(k)] = String(v);
      });
    }
    for (let num = 1; num <= totalLessons; num++) {
      const direct = localStorage.getItem(
        `meduca_lesson_date_${grade}_${scenarioId}_${themeIndex}_${num}`
      );
      if (direct) {
        merged[num] = direct;
      }
    }
  } catch {
    // Ignore read errors
  }
  return merged;
}

export function cleanupScenarioLocalStorage(grade: GradeLevel, scenarioId: string): void {
  try {
    const prefixes = [
      `meduca_custom_stages_${grade}_${scenarioId}_`,
      `meduca_calibrated_meta_${grade}_${scenarioId}_`,
      `meduca_lesson_date_${grade}_${scenarioId}_`,
      `meduca_theme_dates_${grade}_${scenarioId}_`,
    ];
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && prefixes.some((p) => key.startsWith(p))) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore cleanup errors
  }
}

export function buildLocalBackupSnapshot(
  currentConfig: PlannerConfig,
  userEmail?: string
): MeducaBackupSnapshot {
  const entries: Record<string, string> = {};
  const customScenariosByGrade: Partial<Record<GradeLevel, Scenario[]>> = {};

  let customScenariosCount = 0;
  let yearlyProgramsCount = 0;
  let editedLessonsCount = 0;
  let calibratedLessonsCount = 0;
  let plannedDatesCount = 0;
  let estimatedBytes = 0;

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith("meduca_")) continue;
      const val = localStorage.getItem(key);
      if (val === null) continue;
      entries[key] = val;
      estimatedBytes += (key.length + val.length) * 2;

      if (key.startsWith("meduca_custom_stages_")) {
        editedLessonsCount++;
      } else if (key.startsWith("meduca_calibrated_meta_")) {
        calibratedLessonsCount++;
      } else if (key.startsWith("meduca_yearly_program_")) {
        yearlyProgramsCount++;
      } else if (key.startsWith("meduca_lesson_date_") && val.trim()) {
        plannedDatesCount++;
      }
    }
  } catch {
    // Ignore storage enumeration errors
  }

  for (const grade of ALL_GRADES) {
    try {
      const raw = localStorage.getItem(`meduca_custom_${grade}`);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list) && list.length > 0) {
          customScenariosByGrade[grade] = list;
          customScenariosCount += list.length;
        }
      }
    } catch {
      // Ignore parse errors
    }
  }

  // Ensure latest config in memory is persisted in the snapshot
  const serializedConfig = JSON.stringify(currentConfig);
  entries[CONFIG_STORAGE_KEY] = serializedConfig;

  return {
    app: "meduca-efl-planner",
    version: 1,
    exportedAt: new Date().toISOString(),
    userEmail,
    config: currentConfig,
    preferences: {
      theme: localStorage.getItem(THEME_STORAGE_KEY) || undefined,
      sidebarCollapsed: localStorage.getItem(SIDEBAR_STORAGE_KEY) || undefined,
      sessionBlock: localStorage.getItem(SESSION_BLOCK_STORAGE_KEY) || undefined,
    },
    customScenariosByGrade,
    entries,
    summary: {
      customScenariosCount,
      yearlyProgramsCount,
      editedLessonsCount,
      calibratedLessonsCount,
      plannedDatesCount,
      estimatedBytes,
    },
  };
}

export function isValidBackupSnapshot(data: unknown): data is MeducaBackupSnapshot {
  if (!data || typeof data !== "object") return false;
  const candidate = data as Partial<MeducaBackupSnapshot>;
  return (
    candidate.app === "meduca-efl-planner" &&
    candidate.version === 1 &&
    Boolean(candidate.config) &&
    typeof candidate.config === "object" &&
    Boolean(candidate.entries) &&
    typeof candidate.entries === "object"
  );
}

export function restoreLocalBackupSnapshot(snapshot: MeducaBackupSnapshot): {
  config: PlannerConfig;
  customScenarios: Record<GradeLevel, Scenario[]>;
} {
  // Remove existing meduca_* keys cleanly before writing restored snapshot
  const existingKeys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("meduca_")) {
      existingKeys.push(key);
    }
  }
  existingKeys.forEach((k) => localStorage.removeItem(k));

  // Restore all string entries
  Object.entries(snapshot.entries || {}).forEach(([key, val]) => {
    if (key.startsWith("meduca_") && typeof val === "string") {
      localStorage.setItem(key, val);
    }
  });

  // Restore config
  const restoredConfig: PlannerConfig = {
    ...DEFAULT_PLANNER_CONFIG,
    ...snapshot.config,
    trimester: normalizeTrimester(snapshot.config?.trimester),
  };
  savePlannerConfig(restoredConfig);

  // Ensure customScenariosByGrade is synced even if entries only had summary
  for (const grade of ALL_GRADES) {
    const list = snapshot.customScenariosByGrade?.[grade];
    if (Array.isArray(list)) {
      localStorage.setItem(`meduca_custom_${grade}`, JSON.stringify(list));
    }
  }

  notifyStorageUpdated();

  return {
    config: restoredConfig,
    customScenarios: loadCustomScenariosFromLocal(),
  };
}

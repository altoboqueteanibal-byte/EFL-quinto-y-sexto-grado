export type GradeLevel = "pre-k" | "kinder" | "1st" | "2nd" | "3rd" | "4th" | "5th" | "6th";

export const ALL_GRADES: GradeLevel[] = [
  "pre-k",
  "kinder",
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
];

export type Trimester = "I TRIMESTRE" | "II TRIMESTRE" | "III TRIMESTRE";

export const GRADE_CEFR_MAP: Record<GradeLevel, string> = {
  "pre-k": "Pre A1.1",
  "kinder": "Pre A1.2",
  "1st": "Pre A1.3",
  "2nd": "Pre A1.4",
  "3rd": "A1.1",
  "4th": "A1.2",
  "5th": "A1.3",
  "6th": "A2.1",
};

export const GRADE_LABELS: Record<GradeLevel, string> = {
  "pre-k": "Pre-Kínder (Pre-K / 4 años)",
  "kinder": "Kínder (Kindergarten / 5 años)",
  "1st": "1er Grado (First Grade)",
  "2nd": "2do Grado (Second Grade)",
  "3rd": "3er Grado (Third Grade)",
  "4th": "4to Grado (Fourth Grade)",
  "5th": "5to Grado (Fifth Grade)",
  "6th": "6to Grado (Sixth Grade)",
};

export const GRADE_SHORT_LABELS: Record<GradeLevel, string> = {
  "pre-k": "Pre-K",
  "kinder": "Kinder",
  "1st": "1st",
  "2nd": "2nd",
  "3rd": "3rd",
  "4th": "4th",
  "5th": "5th",
  "6th": "6th",
};

export interface PlannerConfig {
  schoolName: string;
  teacherName: string;
  region: string;
  gradeLevel: GradeLevel;
  trimester: Trimester;
  weeklyHours: number;
  weeks: string;
  year: string;
  section?: string;
  dlnNotes?: string;
}

export interface UbdGrasps {
  goal: string;
  role: string;
  audience: string;
  situation: string;
  product: string;
  standards: string;
}

export interface UbdMetadata {
  bigIdea?: string;
  big_idea?: string;
  essentialQuestions?: string[];
  essential_qs?: string;
  transferGoal?: string;
  transfer_goal?: string;
  grasps?: UbdGrasps | string;
}

export interface NeuroscienceMetadata {
  dopamineHook?: string;
  dopamine_hook?: string;
  cognitiveLoadStrategy?: string;
  cognitive_load?: string;
  brainBreak?: string;
  brain_break?: string;
  affectiveFilterStrategy?: string;
  affective_filter?: string;
  duaAccommodations?: string;
  dua_inclusivity?: string;
}

export interface ScenarioSkills {
  listen_std?: string;
  read_std?: string;
  speak_std?: string;
  write_std?: string;
  med_std?: string;
  listen_code?: string;
  read_code?: string;
  speak_code?: string;
  write_code?: string;
  med_code?: string;
  std_codes?: string;
}

export interface Scenario extends ScenarioSkills {
  id: string;
  grade?: GradeLevel;
  cefr?: string;
  nombre: string;
  temas: [string, string] | string[];
  gramatica: string;
  vocabulario: string;
  pronunciacion: string;
  funciones: string;
  proyecto: string;
  trimesterDefault?: string;
  isCustom?: boolean;
  ubd?: UbdMetadata;
  neuroscience?: NeuroscienceMetadata;
}

export interface LessonBase {
  num: number;
  focus: string;
  skillEn?: string;
  skillEs?: string;
  objetivo: string;
  defaultPeriods?: string;
  microtaskLabel?: string;
  stageTimings: string[];
}

export interface LessonStageDetail {
  title: string;
  description: string;
  duration: string;
  neuroscienceTip?: string;
}

export interface FullLessonPlan {
  lessonNum: number;
  focus: string;
  badge?: string;
  objetivo: string;
  outcome?: string;
  periodsRange?: string;
  communicationMode?: string;
  themeModeSummary?: string;
  mediationType?: string;
  stages: LessonStageDetail[];
  stageDurations?: number[];
  homework: string;
  formativeAssessment: string;
  teacherComments: string;
  aoaAction?: string;
  wheretoCode?: string;
  neuroStrategy?: string;
  brainBreakActivity?: string;
}

export interface Flashcard {
  id?: string;
  escenario?: string;
  palabra?: string;
  word: string;
  pronunciation?: string;
  definition: string;
  translation?: string;
  exampleSentence: string;
  category: string;
  partOfSpeech?: string;
  tprAction?: string;
  foto?: string;
  audio?: string;
}

export type ActiveTab =
  | "yearly"
  | "overview"
  | "lessons"
  | "gamification"
  | "vocabulary"
  | "ai_assistant"
  | "toolkit"
  | "print_preview"
  | "database";

export type YearlyQuarterId = "Q1" | "Q2" | "Q3";

export interface YearlyQuarterMeta {
  id: YearlyQuarterId;
  title: string;
  dateRange: string;
  bigIdea: string;
}

export interface YearlyScenarioChoice {
  selected: boolean;
  quarter: YearlyQuarterId;
  selectedThemes: number[]; // indices of selected themes (e.g. [0], [1], or [0, 1])
}

export interface YearlyProgramState {
  year: string;
  quarters: Record<YearlyQuarterId, YearlyQuarterMeta>;
  choices: Record<string, YearlyScenarioChoice>;
}

export type MissionStatus = "pending" | "in-progress" | "completed";

export interface MissionProgress {
  id: number;
  title: string;
  badge: string;
  focus: string;
  status: MissionStatus;
  completedDate?: string;
  notes?: string;
}

export interface ListeningScriptData {
  title: string;
  speakers: string[];
  lines: { speaker: string; text: string }[];
  questions: { question: string; answer: string; options?: string[] }[];
  tprActions: string[];
}

export interface ReadingPassageData {
  title: string;
  storyText: string;
  comprehensionQuestions: { question: string; answer: string; type: "mc" | "open"; options?: string[] }[];
  vocabularySpotlight: { word: string; meaning: string }[];
}

export interface SpeakingDialogueData {
  scenarioContext: string;
  lines: { speaker: string; text: string; audioHint?: string }[];
  phonemeDrill: { sound: string; words: string[]; minimalPair: string };
}

export interface WritingTaskData {
  prompt: string;
  writingModel: string;
  sentenceStarters: string[];
  graphicOrganizerType: string;
}

export interface ProjectGuideData {
  title: string;
  steps: string[];
  mediationPhrases: string[];
  rubricCriteria: { criterion: string; level5: string; level3: string; level1: string }[];
}

export interface LessonMaterialData {
  listening?: ListeningScriptData;
  reading?: ReadingPassageData;
  speaking?: SpeakingDialogueData;
  writing?: WritingTaskData;
  project?: ProjectGuideData;
}


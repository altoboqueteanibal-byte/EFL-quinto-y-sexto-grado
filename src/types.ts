export type GradeLevel = "5th" | "6th";

export type Trimester = "I TRIMESTER" | "II TRIMESTER" | "III TRIMESTER";

export interface PlannerConfig {
  schoolName: string;
  teacherName: string;
  region: string;
  gradeLevel: GradeLevel;
  trimester: Trimester;
  weeklyHours: number;
  weeks: string;
  year: string;
}

export interface Scenario {
  id: string;
  nombre: string;
  temas: [string, string];
  gramatica: string;
  vocabulario: string;
  pronunciacion: string;
  funciones: string;
  proyecto: string;
  isCustom?: boolean;
}

export interface LessonBase {
  num: number;
  focus: string;
  objetivo: string;
  stageTimings: string[];
}

export interface LessonStageDetail {
  title: string;
  description: string;
  duration: string;
  neuroscienceTip: string;
}

export interface FullLessonPlan {
  lessonNum: number;
  focus: string;
  objetivo: string;
  stages: LessonStageDetail[];
  homework: string;
  formativeAssessment: string;
  teacherComments: string;
}

export interface Flashcard {
  word: string;
  pronunciation?: string;
  definition: string;
  exampleSentence: string;
  category: string;
}

export type ActiveTab = "overview" | "lessons" | "database" | "ai_assistant" | "toolkit";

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

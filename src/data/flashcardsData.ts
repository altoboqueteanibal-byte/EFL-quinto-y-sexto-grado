import { Flashcard, GradeLevel, ALL_GRADES, Scenario } from "../types";
import { escenariosData } from "./curriculumData";
import { detailedLessonDatabase } from "./lessonDatabase";
import { VOCAB_DICTIONARY } from "./vocabDictionary";

/**
 * Splits a comma-separated vocabulary string without breaking commas inside parentheses.
 * Example: "classroom, colors (red, blue, yellow), listen" -> ["classroom", "colors (red, blue, yellow)", "listen"]
 */
export function parseScenarioVocab(vocabulario: string): string[] {
  if (!vocabulario || typeof vocabulario !== "string") return [];
  const items: string[] = [];
  let buffer = "";
  let depth = 0;

  for (const ch of vocabulario) {
    if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);

    if (ch === "," && depth === 0) {
      const cleaned = buffer.trim().replace(/[.;]+$/, "");
      if (cleaned) items.push(cleaned);
      buffer = "";
    } else {
      buffer += ch;
    }
  }

  const tail = buffer.trim().replace(/[.;]+$/, "");
  if (tail) items.push(tail);

  // Deduplicate within the same scenario (case-insensitive)
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const item of items) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }
  return unique;
}

/**
 * Lookup map of existing vocabularySpotlight definitions from detailedLessonDatabase.
 * Normalizes keys so both legacy ("5th-S1") and official ("5th-5th_S1") IDs resolve.
 */
function buildExistingSpotlightMap(): Map<string, { meaning: string; rawWord: string }> {
  const map = new Map<string, { meaning: string; rawWord: string }>();

  for (const [dbKey, bank] of Object.entries(detailedLessonDatabase)) {
    const normalizedScenarioId =
      bank.scenarioId.includes("_")
        ? bank.scenarioId
        : `${bank.grade}_${bank.scenarioId}`;

    for (const spot of bank.reading.vocabularySpotlight || []) {
      // Strip part-of-speech parenthetical like "Hello (greeting)" -> "hello"
      const baseWord = spot.word.replace(/\s*\([^)]*\)\s*/g, "").trim().toLowerCase();
      if (baseWord) {
        map.set(`${normalizedScenarioId}::${baseWord}`, {
          meaning: spot.meaning,
          rawWord: spot.word,
        });
        map.set(`${dbKey}::${baseWord}`, {
          meaning: spot.meaning,
          rawWord: spot.word,
        });
      }
    }
  }

  return map;
}

const EXISTING_SPOTLIGHT_MAP = buildExistingSpotlightMap();

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function getScenarioPhoto(scenario: Scenario): string | undefined {
  const s = scenario as Scenario & { foto?: string; imageUrl?: string; photo?: string };
  return s.foto || s.imageUrl || s.photo || undefined;
}

function getScenarioAudio(scenario: Scenario): string | undefined {
  const s = scenario as Scenario & { audio?: string; audioUrl?: string };
  return s.audio || s.audioUrl || undefined;
}

/**
 * Creates a single structured Flashcard matching the existing Flashcard interface
 * plus the requested metadata fields (id, escenario, palabra, foto, audio).
 */
export function createVocabFlashcard(
  scenario: Scenario,
  word: string,
  themeName?: string
): Flashcard {
  const normalizedWord = word.trim().toLowerCase();
  const dictEntry = VOCAB_DICTIONARY[normalizedWord];
  const spotlight =
    EXISTING_SPOTLIGHT_MAP.get(`${scenario.id}::${normalizedWord}`) ||
    EXISTING_SPOTLIGHT_MAP.get(`${scenario.grade || ""}-${scenario.id}::${normalizedWord}`);

  const activeTheme = themeName || scenario.temas?.[0] || scenario.nombre;
  const foto = getScenarioPhoto(scenario);
  const audio = getScenarioAudio(scenario);

  const definition =
    spotlight?.meaning ||
    dictEntry?.definition ||
    `Target vocabulary word for "${scenario.nombre}".`;

  const translation = dictEntry?.translation || word;
  const category = dictEntry?.category || `${scenario.nombre}`;
  const partOfSpeech = dictEntry?.partOfSpeech;
  const exampleSentence =
    dictEntry?.exampleSentence ||
    `We practice "${word}" in our "${activeTheme}" lesson.`;

  return {
    id: `${scenario.id}__${slugify(word)}`,
    escenario: scenario.id,
    palabra: word,
    word,
    definition,
    translation,
    exampleSentence,
    category,
    ...(partOfSpeech ? { partOfSpeech } : {}),
    ...(foto ? { foto } : {}),
    ...(audio ? { audio } : {}),
  };
}

/**
 * Generates any missing vocabulary flashcards for a given list of scenarios,
 * deduplicating strictly by (escenario, palabra.toLowerCase()).
 */
export function generateMissingFlashcards(
  existingCards: Flashcard[] = [],
  scenariosByGrade: Record<GradeLevel, Scenario[]> = escenariosData
): {
  cards: Flashcard[];
  created: Flashcard[];
  skippedExisting: number;
} {
  const existingKeys = new Set<string>();
  for (const card of existingCards) {
    const sc = (card.escenario || "").trim();
    const w = (card.palabra || card.word || "").trim().toLowerCase();
    if (sc && w) {
      existingKeys.add(`${sc}::${w}`);
    }
  }

  const created: Flashcard[] = [];
  let skippedExisting = 0;

  for (const grade of ALL_GRADES) {
    const list = scenariosByGrade[grade] || [];
    for (const scenario of list) {
      const words = parseScenarioVocab(scenario.vocabulario);
      for (const word of words) {
        const dedupeKey = `${scenario.id}::${word.toLowerCase()}`;
        if (existingKeys.has(dedupeKey)) {
          skippedExisting++;
          continue;
        }
        existingKeys.add(dedupeKey);
        created.push(createVocabFlashcard(scenario, word));
      }
    }
  }

  return {
    cards: [...existingCards, ...created],
    created,
    skippedExisting,
  };
}

/**
 * Builds the complete, deduplicated list of vocabulary flashcards for a single scenario
 * (works for both official MEDUCA scenarios and teacher-created custom scenarios).
 */
export function buildScenarioFlashcards(
  scenario: Scenario,
  themeName?: string
): Flashcard[] {
  const existingForScenario = flashcardsByScenario[scenario.id];
  if (existingForScenario && existingForScenario.length > 0 && !scenario.isCustom) {
    return existingForScenario;
  }

  const words = parseScenarioVocab(scenario.vocabulario);
  return words.map((word) => createVocabFlashcard(scenario, word, themeName));
}

// Pre-generated complete vocabulary flashcards across all 64 official scenarios
const generatedResult = generateMissingFlashcards([], escenariosData);
export const allVocabularyFlashcards: Flashcard[] = generatedResult.cards;

export const flashcardsByScenario: Record<string, Flashcard[]> = {};
for (const card of allVocabularyFlashcards) {
  const scId = card.escenario || "UNKNOWN";
  if (!flashcardsByScenario[scId]) {
    flashcardsByScenario[scId] = [];
  }
  flashcardsByScenario[scId].push(card);
}

export interface ScenarioFlashcardAudit {
  grade: GradeLevel;
  scenarioId: string;
  nombre: string;
  totalVocab: number;
  flashcardsCount: number;
  missingWords: string[];
  hadLegacySpotlight: boolean;
  hasFoto: boolean;
}

export function getFlashcardsAudit(
  cards: Flashcard[] = allVocabularyFlashcards,
  scenariosByGrade: Record<GradeLevel, Scenario[]> = escenariosData
) {
  const byScenarioWord = new Set<string>();
  for (const c of cards) {
    const sc = (c.escenario || "").trim();
    const w = (c.palabra || c.word || "").trim().toLowerCase();
    if (sc && w) byScenarioWord.add(`${sc}::${w}`);
  }

  const details: ScenarioFlashcardAudit[] = [];
  let totalVocab = 0;
  let totalMissing = 0;

  for (const grade of ALL_GRADES) {
    for (const scenario of scenariosByGrade[grade] || []) {
      const words = parseScenarioVocab(scenario.vocabulario);
      const missingWords = words.filter(
        (w) => !byScenarioWord.has(`${scenario.id}::${w.toLowerCase()}`)
      );
      const flashcardsCount = words.length - missingWords.length;
      const legacyKeyDirect = `${grade}-${scenario.id}`;
      const legacyKeyShort = `${grade}-${scenario.id.replace(`${grade}_`, "")}`;
      const hadLegacySpotlight = Boolean(
        detailedLessonDatabase[legacyKeyDirect] || detailedLessonDatabase[legacyKeyShort]
      );

      totalVocab += words.length;
      totalMissing += missingWords.length;

      details.push({
        grade,
        scenarioId: scenario.id,
        nombre: scenario.nombre,
        totalVocab: words.length,
        flashcardsCount,
        missingWords,
        hadLegacySpotlight,
        hasFoto: Boolean(getScenarioPhoto(scenario)),
      });
    }
  }

  return {
    escenarios: details.length,
    vocabulariosTotales: totalVocab,
    flashcardsCreadas: cards.length,
    faltantes: totalMissing,
    summary: `Escenarios: ${details.length} | Vocabularios totales: ${totalVocab} | Flashcards vocabulario creadas: ${cards.length} | Faltantes: ${totalMissing}`,
    details,
  };
}

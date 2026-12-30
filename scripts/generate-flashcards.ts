import { escenariosData } from "../src/data/curriculumData";
import {
  allVocabularyFlashcards,
  generateMissingFlashcards,
  getFlashcardsAudit,
  parseScenarioVocab,
} from "../src/data/flashcardsData";
import { ALL_GRADES } from "../src/types";

// 1. Verify deduplication (running generator a second time creates 0 duplicates)
const secondPass = generateMissingFlashcards(allVocabularyFlashcards, escenariosData);
if (secondPass.created.length !== 0) {
  throw new Error(`Deduplication failed: created ${secondPass.created.length} duplicates`);
}

// 2. Verify no dictionary gaps across all unique words
const missingTranslations = allVocabularyFlashcards.filter(
  (c) => !c.translation || c.translation === c.word
);

// 3. Full audit
const audit = getFlashcardsAudit(allVocabularyFlashcards, escenariosData);

console.log("=== VERIFICACIÓN FINAL DE FLASHCARDS DE VOCABULARIO ===");
console.log(audit.summary);
console.log(
  `Duplicados en segunda pasada: ${secondPass.created.length} | Omitidas por existir: ${secondPass.skippedExisting}`
);
console.log(`Palabras sin traducción propia (cognados/préstamos): ${missingTranslations.map((c) => c.word).filter((v, i, a) => a.indexOf(v) === i).join(", ")}`);

for (const grade of ALL_GRADES) {
  const gradeRows = audit.details.filter((d) => d.grade === grade);
  const vocabSum = gradeRows.reduce((s, r) => s + r.totalVocab, 0);
  const cardSum = gradeRows.reduce((s, r) => s + r.flashcardsCount, 0);
  const missingSum = gradeRows.reduce((s, r) => s + r.missingWords.length, 0);
  console.log(`- ${grade}: ${gradeRows.length} escenarios | vocab=${vocabSum} | flashcards=${cardSum} | faltantes=${missingSum}`);
}

// Double-check every single scenario word exists as a flashcard
for (const grade of ALL_GRADES) {
  for (const s of escenariosData[grade]) {
    const words = parseScenarioVocab(s.vocabulario);
    for (const w of words) {
      const found = allVocabularyFlashcards.some(
        (c) => c.escenario === s.id && (c.palabra || c.word).toLowerCase() === w.toLowerCase()
      );
      if (!found) {
        throw new Error(`Missing flashcard for ${s.id}: ${w}`);
      }
    }
  }
}

if (audit.faltantes !== 0) {
  process.exit(1);
}
console.log("OK: Cada escenario tiene TODAS sus palabras de vocabulario como flashcards.");

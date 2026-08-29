import React, { useState } from "react";
import { Scenario } from "../types";
import { Volume2, RotateCw, Layers, Sparkles, MessageSquare, Ticket, FileText, CheckCircle2, Award, Printer, Calculator, UserCheck } from "lucide-react";

interface InteractiveToolkitProps {
  scenario: Scenario;
  themeIndex: number;
}

export const InteractiveToolkit: React.FC<InteractiveToolkitProps> = ({
  scenario,
  themeIndex,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"flashcards" | "worksheet" | "rubric" | "scripts" | "tickets">("flashcards");
  const [flippedCard, setFlippedCard] = useState<number | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<number>(0.85);

  // Rubric Evaluator State
  const [studentName, setStudentName] = useState<string>("María Rodríguez");
  const [rubricScores, setRubricScores] = useState({
    vocabulary: 5,
    pronunciation: 4,
    grammar: 4,
    interaction: 5,
  });

  const themeName = scenario.temas[themeIndex];
  const vocabWords = scenario.vocabulario.split(", ").map((word) => word.trim());

  // Calculate Panamanian MEDUCA Grade (1.0 to 5.0 scale)
  const totalPoints = rubricScores.vocabulary + rubricScores.pronunciation + rubricScores.grammar + rubricScores.interaction;
  const meducaGrade = (1.0 + (totalPoints / 20) * 4.0).toFixed(1);

  const getGradeCategory = (gradeNum: number) => {
    if (gradeNum >= 4.5) return { label: "5.0 - EXCELENTE", color: "bg-emerald-900/80 text-emerald-300 border-emerald-500/50" };
    if (gradeNum >= 4.0) return { label: `${gradeNum} - BUENO`, color: "bg-cyan-900/80 text-cyan-300 border-cyan-500/50" };
    if (gradeNum >= 3.0) return { label: `${gradeNum} - REGULAR / SATISFECHO`, color: "bg-amber-900/80 text-amber-300 border-amber-500/50" };
    return { label: `${gradeNum} - NECESITA APOYO`, color: "bg-rose-900/80 text-rose-300 border-rose-500/50" };
  };

  // Text-to-Speech function
  const speakWord = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = audioSpeed;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Navigation Sub-Tabs Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 min-w-max">
          <button
            onClick={() => setActiveSubTab("flashcards")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === "flashcards"
                ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Flashcards ({vocabWords.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("worksheet")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === "worksheet"
                ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Student Worksheet</span>
          </button>

          <button
            onClick={() => setActiveSubTab("rubric")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === "rubric"
                ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Award className="w-4 h-4" />
            <span>1.0-5.0 Grade Rubric</span>
          </button>

          <button
            onClick={() => setActiveSubTab("scripts")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === "scripts"
                ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Role-Play Scripts</span>
          </button>

          <button
            onClick={() => setActiveSubTab("tickets")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === "tickets"
                ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Ticket className="w-4 h-4" />
            <span>Exit Tickets</span>
          </button>
        </div>

        <span className="text-xs text-cyan-400 font-semibold px-3 py-1 rounded-full bg-cyan-950 border border-cyan-500/30 hidden lg:inline shrink-0">
          Theme: "{themeName}"
        </span>
      </div>

      {/* Sub-Tab 1: Flashcard Studio */}
      {activeSubTab === "flashcards" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
            <span>Click any card to flip and reveal sentence in context. Click speaker icon for pronunciation.</span>
            
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-[11px]">Audio Speed:</span>
              <button
                onClick={() => setAudioSpeed(1.0)}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  audioSpeed === 1.0 ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400"
                }`}
              >
                1.0x Normal
              </button>
              <button
                onClick={() => setAudioSpeed(0.75)}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  audioSpeed === 0.75 ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400"
                }`}
              >
                0.75x Slow (EFL)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vocabWords.map((word, idx) => {
              const isFlipped = flippedCard === idx;

              return (
                <div
                  key={idx}
                  onClick={() => setFlippedCard(isFlipped ? null : idx)}
                  className="group relative h-48 rounded-3xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 p-5 flex flex-col justify-between cursor-pointer transition-all shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-1"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-cyan-400 border border-slate-700">
                      Card #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakWord(word);
                      }}
                      className="p-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-900 transition-colors flex items-center gap-1 text-[10px]"
                      title="Audio Pronunciation"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{audioSpeed}x</span>
                    </button>
                  </div>

                  {!isFlipped ? (
                    <div className="text-center py-4">
                      <h3 className="text-xl font-black capitalize bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                        {word}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">Tap card to see example sentence</p>
                    </div>
                  ) : (
                    <div className="text-center py-2 space-y-1">
                      <p className="text-xs text-cyan-300 font-semibold italic">
                        "{word}" in context:
                      </p>
                      <p className="text-xs text-slate-200 font-medium leading-snug">
                        We practice <span className="text-amber-300 font-bold">{word}</span> in our "{themeName}" lesson.
                      </p>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-800/80">
                    <span>{scenario.id} Vocabulary</span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <RotateCw className="w-3 h-3 text-cyan-400" />
                      {isFlipped ? "Show Word" : "Flip Card"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Printable Student Worksheet */}
      {activeSubTab === "worksheet" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100">Printable Student Worksheet Handout</h3>
              <p className="text-xs text-slate-400">Ready-to-print activity sheet with vocabulary, grammar, and creative production</p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-cyan-600/20"
            >
              <Printer className="w-4 h-4" />
              <span>Print Handout</span>
            </button>
          </div>

          <div className="meduca-page bg-white text-slate-900 p-6 md:p-8 rounded-2xl border border-slate-300 space-y-6 font-sans">
            {/* Handout Header */}
            <div className="border-b-2 border-slate-900 pb-3 text-xs space-y-2">
              <div className="flex justify-between items-center font-bold text-slate-900">
                <span>REPUBLIC OF PANAMA • MINISTRY OF EDUCATION</span>
                <span>ENGLISH WORKSHEET</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200 text-[11px]">
                <p><strong>Student Name:</strong> ________________________</p>
                <p><strong>Date:</strong> _______________</p>
                <p><strong>Grade:</strong> {scenario.id} ({themeName})</p>
                <p><strong>Score:</strong> _____ / 20 pts</p>
              </div>
            </div>

            {/* Exercise 1: Vocabulary Unscramble */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase text-slate-900 bg-slate-100 p-1.5 rounded border border-slate-200">
                Part A: Vocabulary Unscramble & Meaning (5 pts)
              </h4>
              <p className="text-xs text-slate-600">Unscramble the target vocabulary words from today's scenario:</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                {vocabWords.slice(0, 4).map((w, idx) => {
                  const scrambled = w.split("").sort(() => 0.5 - Math.random()).join("");
                  return (
                    <div key={idx} className="p-2 border border-slate-300 rounded flex justify-between items-center bg-slate-50">
                      <span>{idx + 1}. <strong className="uppercase font-mono tracking-wider text-cyan-900">{scrambled}</strong></span>
                      <span className="text-slate-400 font-mono">→ _______________</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Exercise 2: Grammar Sentence Complete */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase text-slate-900 bg-slate-100 p-1.5 rounded border border-slate-200">
                Part B: Target Structure Application (10 pts)
              </h4>
              <p className="text-xs text-slate-600">
                Complete the sentences using: <span className="font-mono bg-cyan-50 px-1 text-cyan-900 font-bold">{scenario.gramatica.split('(')[0]}</span>
              </p>

              <div className="space-y-2 text-xs pt-1">
                <p className="p-2 border border-slate-200 rounded">
                  1. ____________________ (First / Next), we need to check the classroom materials.
                </p>
                <p className="p-2 border border-slate-200 rounded">
                  2. Can you please help me ____________________ (clean / fold) the papers?
                </p>
                <p className="p-2 border border-slate-200 rounded">
                  3. We are ____________________ (working / work) together on our group project.
                </p>
              </div>
            </div>

            {/* Exercise 3: Creative Action / Drawing Box */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase text-slate-900 bg-slate-100 p-1.5 rounded border border-slate-200">
                Part C: Project Drawing & Action Sentence (5 pts)
              </h4>
              <p className="text-xs text-slate-600">Draw a simple sketch representing the unit project ({scenario.proyecto.split('-')[0]}) and write 1 complete sentence below:</p>
              
              <div className="h-28 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 text-xs italic">
                [ Student Drawing Area ]
              </div>
              <p className="text-xs pt-2">My sentence: __________________________________________________________________________</p>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 3: MEDUCA 1.0-5.0 Grade Rubric */}
      {activeSubTab === "rubric" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-100">MEDUCA 1.0 - 5.0 Oral & Project Grading Rubric</h3>
              <p className="text-xs text-slate-400">Official Panamanian 5-point evaluation scale for Stage 4 Performance & Stage 5 Projects</p>
            </div>
            
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print Rubric Card</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Interactive Score Selector */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-300 font-bold">Student Name:</span>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 flex-1 font-semibold"
                />
              </div>

              <div className="space-y-3 text-xs">
                {/* Criterion 1 */}
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">1. Vocabulary & Range (1-5 pts)</span>
                    <span className="text-cyan-400 font-bold">{rubricScores.vocabulary} pts</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Uses scenario vocabulary ({scenario.vocabulario.split(',').slice(0, 3).join(',')}) accurately in speech.</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((pts) => (
                      <button
                        key={pts}
                        onClick={() => setRubricScores({ ...rubricScores, vocabulary: pts })}
                        className={`flex-1 py-1 rounded-lg font-bold text-xs transition-all ${
                          rubricScores.vocabulary === pts ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Criterion 2 */}
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">2. Pronunciation & Intonation (1-5 pts)</span>
                    <span className="text-cyan-400 font-bold">{rubricScores.pronunciation} pts</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Clear articulation of phonemes ({scenario.pronunciacion}).</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((pts) => (
                      <button
                        key={pts}
                        onClick={() => setRubricScores({ ...rubricScores, pronunciation: pts })}
                        className={`flex-1 py-1 rounded-lg font-bold text-xs transition-all ${
                          rubricScores.pronunciation === pts ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Criterion 3 */}
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">3. Grammar & Sentence Structure (1-5 pts)</span>
                    <span className="text-cyan-400 font-bold">{rubricScores.grammar} pts</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Applies target grammar structure ({scenario.gramatica.split('(')[0]}).</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((pts) => (
                      <button
                        key={pts}
                        onClick={() => setRubricScores({ ...rubricScores, grammar: pts })}
                        className={`flex-1 py-1 rounded-lg font-bold text-xs transition-all ${
                          rubricScores.grammar === pts ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Criterion 4 */}
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">4. Task Completion & Interaction (1-5 pts)</span>
                    <span className="text-cyan-400 font-bold">{rubricScores.interaction} pts</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Participates actively in pair role-play or project presentation.</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((pts) => (
                      <button
                        key={pts}
                        onClick={() => setRubricScores({ ...rubricScores, interaction: pts })}
                        className={`flex-1 py-1 rounded-lg font-bold text-xs transition-all ${
                          rubricScores.interaction === pts ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Calculated Grade Display Box */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                  OFFICIAL MEDUCA GRADE
                </span>
                <h4 className="text-lg font-extrabold text-slate-100">{studentName || "Student"}</h4>
                <p className="text-xs text-slate-400">Scenario: {scenario.id} • {themeName}</p>
              </div>

              <div className="text-center py-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs text-slate-400">Raw Points: {totalPoints} / 20</span>
                <div className="text-4xl font-black text-cyan-400">{meducaGrade}</div>
                <div className={`text-xs font-bold px-3 py-1 rounded-full border inline-block ${getGradeCategory(parseFloat(meducaGrade)).color}`}>
                  {getGradeCategory(parseFloat(meducaGrade)).label}
                </div>
              </div>

              <div className="text-[11px] text-slate-400 space-y-1 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                <p><strong>Panama Formula:</strong> Grade = 1.0 + (Total Pts / 20) * 4.0</p>
                <p><strong>Passing Score:</strong> 3.0 / 5.0 minimum</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 4: Role-Play Scripts */}
      {activeSubTab === "scripts" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100">Classroom Pair Role-Play Scripts</h3>
              <p className="text-xs text-slate-400">Ready-to-use 3-line dialogue prompts for Stage 4 (Performance)</p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30">
              Target Functions: {scenario.funciones.split(',')[0]}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Dialogue Option 1 */}
            <div className="border border-slate-800 rounded-2xl p-4 bg-slate-950/60 space-y-3">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <strong className="text-xs font-bold text-cyan-300">Dialogue A (Standard Frame)</strong>
                <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                  A1.3 Basic Level
                </span>
              </div>
              <div className="space-y-2 text-xs text-slate-200">
                <p>
                  <strong className="text-cyan-400">Student A:</strong> Hello! Can you please help me with {vocabWords[0] || "this"}?
                </p>
                <p>
                  <strong className="text-pink-400">Student B:</strong> Yes, sure! First, we need to {scenario.gramatica.split('(')[0] || "do this"}.
                </p>
                <p>
                  <strong className="text-cyan-400">Student A:</strong> Thank you! This is very {vocabWords[1] || "nice"}.
                </p>
              </div>
            </div>

            {/* Dialogue Option 2 */}
            <div className="border border-slate-800 rounded-2xl p-4 bg-slate-950/60 space-y-3">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <strong className="text-xs font-bold text-purple-300">Dialogue B (Challenge Frame)</strong>
                <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                  A2.1 Expressive Level
                </span>
              </div>
              <div className="space-y-2 text-xs text-slate-200">
                <p>
                  <strong className="text-purple-400">Student A:</strong> Excuse me, how much is the {vocabWords[0] || "item"}?
                </p>
                <p>
                  <strong className="text-amber-400">Student B:</strong> It is fresh and costs two balboas. Would you like one?
                </p>
                <p>
                  <strong className="text-purple-400">Student A:</strong> Yes, please! Here you go.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 5: Printable Exit Tickets */}
      {activeSubTab === "tickets" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100">Stage 5 Exit Tickets (Printable Slips)</h3>
              <p className="text-xs text-slate-400">Quick 2-minute formative assessment for student self-check</p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all"
            >
              Print Slips
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((slipNum) => (
              <div
                key={slipNum}
                className="border-2 border-dashed border-slate-700 rounded-2xl p-4 bg-slate-950/80 text-slate-200 text-xs space-y-2"
              >
                <div className="flex justify-between items-center font-bold text-cyan-300 border-b border-slate-800 pb-1">
                  <span>🎟️ EXIT TICKET #00{slipNum}</span>
                  <span className="text-[10px] text-slate-400 font-normal">Name: _______________</span>
                </div>
                <p className="font-semibold text-slate-300">
                  Topic: {themeName} ({scenario.id})
                </p>
                <div className="space-y-1.5 pt-1 text-[11px] text-slate-300">
                  <p>1. Write ONE new word you learned today: ___________________</p>
                  <p>2. Complete the sentence: I can __________________________</p>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-800">
                  <span>Self Check: 🙂 I got it! | 😐 Need practice</span>
                  <span>MEDUCA EFL</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};


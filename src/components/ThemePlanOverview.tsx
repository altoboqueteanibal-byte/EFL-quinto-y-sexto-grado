import React, { useState } from "react";
import { PlannerConfig, Scenario } from "../types";
import { leccionesBaseData } from "../data/curriculumData";
import { exportThemeOverviewToWord } from "../utils/exportUtils";
import { CheckCircle, Award, Target, Sparkles, BookCheck, Copy, Check, Printer, Download } from "lucide-react";

interface ThemePlanOverviewProps {
  config: PlannerConfig;
  scenario: Scenario;
  themeIndex: number;
  onOpenAiCheck?: () => void;
}

export const ThemePlanOverview: React.FC<ThemePlanOverviewProps> = ({
  config,
  scenario,
  themeIndex,
  onOpenAiCheck,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const themeName = scenario.temas[themeIndex];
  const gradeLabel = config.gradeLevel === "6th" ? "6th Grade (A2.1)" : "5th Grade (A1.3)";
  const cefrLevel = config.gradeLevel === "6th" ? "A2.1" : "A1.3";

  const handleCopyThemeOverview = () => {
    const textToCopy = `
REPUBLIC OF PANAMA • MINISTRY OF EDUCATION
DIRECTORATE OF ${config.region.toUpperCase()} • SCHOOL: ${config.schoolName}
THEME PLANNER OVERVIEW: ${themeName}
--------------------------------------------------
TEACHER: ${config.teacherName} | GRADE: ${gradeLabel} | CEFR: ${cefrLevel}
TRIMESTER: ${config.trimester} | PERIODS/HOURS: ${config.weeklyHours} Periods/Wk | WEEKS: ${config.weeks} (${config.year})
SCENARIO ${scenario.id}: ${scenario.nombre}
THEME: ${themeName}

TARGET FUNCTIONS: ${scenario.funciones}
GRAMMAR STRUCTURES: ${scenario.gramatica}
KEY VOCABULARY: ${scenario.vocabulario}
PHONICS / PRONUNCIATION: ${scenario.pronunciacion}
INTEGRATED PROJECT: ${scenario.proyecto}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Top Action Bar */}
      <div className="no-print flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-2xl p-3">
        <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
          <BookCheck className="w-4 h-4 text-cyan-400" />
          <span>Official MEDUCA Unit Theme Document</span>
        </div>

        <div className="flex items-center gap-2 text-xs flex-wrap sm:flex-nowrap">
          {onOpenAiCheck && (
            <button
              onClick={onOpenAiCheck}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold transition-all flex items-center gap-1.5 shadow-md shadow-purple-600/20"
              title="Run AI MEDUCA & CEFR Quality & Alignment Check"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>AI Quality Check</span>
            </button>
          )}

          <button
            onClick={() => exportThemeOverviewToWord(config, scenario, themeIndex)}
            className="px-3 py-1.5 rounded-xl bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 transition-colors flex items-center gap-1.5 font-semibold"
            title="Download formatted Microsoft Word document (.doc)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Word (.doc)</span>
          </button>

          <button
            onClick={handleCopyThemeOverview}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5 font-semibold"
            title="Copy theme overview text to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-cyan-400" />
                <span>Copy Text</span>
              </>
            )}
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-cyan-600/20"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Overview</span>
          </button>
        </div>
      </div>

      <div className="meduca-page bg-white text-slate-900 rounded-3xl p-6 md:p-10 shadow-2xl border border-slate-200/80 transition-all font-sans">
        {/* Official MEDUCA Header */}
      <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex items-center justify-center gap-3 mb-1">
          <div className="text-center">
            <h1 className="text-xs font-black tracking-widest text-cyan-900 uppercase">
              REPUBLIC OF PANAMA • MINISTRY OF EDUCATION
            </h1>
            <h2 className="text-sm font-extrabold text-slate-900 uppercase">
              REGIONAL EDUCATION DIRECTORATE OF {config.region.toUpperCase()}
            </h2>
            <h3 className="text-xs font-bold text-slate-700 uppercase">
              SCHOOL: <span className="underline decoration-cyan-500 underline-offset-4">{config.schoolName}</span>
            </h3>
          </div>
        </div>
        <div className="mt-3 inline-block bg-gradient-to-r from-cyan-900 to-blue-900 text-white px-6 py-1.5 rounded-full font-black text-sm uppercase tracking-wider shadow-md">
          THEME PLANNER #1 — OVERVIEW
        </div>
      </div>

      {/* 1. General Information Table */}
      <div className="mb-6">
        <h4 className="text-xs font-black uppercase text-cyan-900 tracking-wider mb-2 flex items-center gap-2 border-b border-slate-300 pb-1">
          <BookCheck className="w-4 h-4 text-cyan-700" />
          1. General Information
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse border border-slate-300 rounded-xl overflow-hidden shadow-sm">
            <tbody>
              <tr className="border-b border-slate-300">
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left w-1/4 border-r border-slate-300">
                  1. Teacher(s):
                </th>
                <td className="p-2 font-medium text-slate-900" colSpan={3}>
                  {config.teacherName}
                </td>
              </tr>
              <tr className="border-b border-slate-300">
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300">
                  2. Grade Level:
                </th>
                <td className="p-2 font-semibold text-slate-900 border-r border-slate-300">
                  {gradeLabel}
                </td>
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300 w-1/4">
                  3. CEFR Level:
                </th>
                <td className="p-2 font-bold text-cyan-800">{cefrLevel}</td>
              </tr>
              <tr className="border-b border-slate-300">
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300">
                  4. Trimester:
                </th>
                <td className="p-2 font-semibold text-slate-900 border-r border-slate-300">
                  {config.trimester}
                </td>
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300">
                  5. Weekly Periods / Hours:
                </th>
                <td className="p-2 font-semibold text-slate-900">{config.weeklyHours} Periods (Horas) / Week</td>
              </tr>
              <tr className="border-b border-slate-300">
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300">
                  6. Weeks Range:
                </th>
                <td className="p-2 font-medium text-slate-900 border-r border-slate-300">
                  {config.weeks}
                </td>
                <th className="bg-slate-100 text-slate-800 font-bold p-2 text-left border-r border-slate-300">
                  7. School Year:
                </th>
                <td className="p-2 font-medium text-slate-900">{config.year}</td>
              </tr>
              <tr className="border-b border-slate-300 bg-cyan-50/50">
                <th className="bg-cyan-100/70 text-cyan-950 font-bold p-2 text-left border-r border-slate-300">
                  8. Scenario ({scenario.id}):
                </th>
                <td className="p-2 font-black text-cyan-950 text-sm" colSpan={3}>
                  {scenario.nombre}
                </td>
              </tr>
              <tr className="bg-sky-50/50">
                <th className="bg-sky-100/70 text-sky-950 font-bold p-2 text-left border-r border-slate-300">
                  9. Selected Theme:
                </th>
                <td className="p-2 font-black text-sky-900 text-sm" colSpan={3}>
                  📖 {themeName}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Specific Standards and Learning Outcomes */}
      <div className="mb-6">
        <h4 className="text-xs font-black uppercase text-cyan-900 tracking-wider mb-2 flex items-center gap-2 border-b border-slate-300 pb-1">
          <Target className="w-4 h-4 text-cyan-700" />
          2. Specific Standards & Learning Outcomes
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse border border-slate-300 rounded-xl overflow-hidden shadow-sm">
            <thead>
              <tr className="bg-slate-900 text-white font-bold text-center">
                <th className="p-2 border-r border-slate-700 w-1/5">Skill Area</th>
                <th className="p-2 border-r border-slate-700 w-2/5">Specific Curriculum Standard</th>
                <th className="p-2 w-2/5">Expected Learning Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              <tr>
                <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">1. Listening</td>
                <td className="p-2 border-r border-slate-300">
                  Follow clear instructions and execute multi-step oral directions in structured contexts.
                </td>
                <td className="p-2">
                  Identify key vocabulary and main ideas from audio inputs with ≥80% accuracy using visual supports.
                </td>
              </tr>
              <tr>
                <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">2. Reading</td>
                <td className="p-2 border-r border-slate-300">
                  Show comprehension of short written descriptions, stories, and simple procedures.
                </td>
                <td className="p-2">
                  Locate and list 3–5 specific facts from texts related to "{themeName}".
                </td>
              </tr>
              <tr>
                <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">3. Speaking</td>
                <td className="p-2 border-r border-slate-300">
                  Give simple directions and participate in short, guided conversational exchanges.
                </td>
                <td className="p-2">
                  Produce 2–3 coherent sentences using target frames in a role-play or peer dialogue.
                </td>
              </tr>
              <tr>
                <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">4. Writing</td>
                <td className="p-2 border-r border-slate-300">
                  Create short, organized texts using sentence starters and visual word banks.
                </td>
                <td className="p-2">
                  Write 3–5 correctly punctuated sentences for the unit project presentation.
                </td>
              </tr>
              <tr>
                <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">5. Mediation</td>
                <td className="p-2 border-r border-slate-300">
                  Simplify instructional content and assist peers using non-verbal and visual cues.
                </td>
                <td className="p-2">
                  Present the unit project collaboratively applying at least 2 mediation strategies.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Communicative Competences */}
      <div className="mb-6">
        <h4 className="text-xs font-black uppercase text-cyan-900 tracking-wider mb-2 flex items-center gap-2 border-b border-slate-300 pb-1">
          <Award className="w-4 h-4 text-cyan-700" />
          3. Communicative Competences (Action-Oriented Framework)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="border border-slate-300 rounded-xl p-3 bg-slate-50">
            <h5 className="font-bold text-cyan-900 mb-1.5 flex items-center gap-1 border-b border-slate-200 pb-1">
              <span>Linguistic Competence</span>
              <span className="text-[10px] text-slate-500">(Know)</span>
            </h5>
            <div className="space-y-1.5 text-slate-700">
              <p>
                <strong className="text-slate-900">Grammar:</strong> {scenario.gramatica}
              </p>
              <p>
                <strong className="text-slate-900">Vocabulary:</strong> {scenario.vocabulario}
              </p>
              <p>
                <strong className="text-slate-900">Phonetics:</strong> {scenario.pronunciacion}
              </p>
            </div>
          </div>

          <div className="border border-slate-300 rounded-xl p-3 bg-slate-50">
            <h5 className="font-bold text-cyan-900 mb-1.5 flex items-center gap-1 border-b border-slate-200 pb-1">
              <span>Pragmatic Competence</span>
              <span className="text-[10px] text-slate-500">(Do)</span>
            </h5>
            <p className="text-slate-700 leading-relaxed">
              <strong className="text-slate-900">Communicative Functions:</strong>
              <br />
              {scenario.funciones}
            </p>
          </div>

          <div className="border border-slate-300 rounded-xl p-3 bg-slate-50">
            <h5 className="font-bold text-cyan-900 mb-1.5 flex items-center gap-1 border-b border-slate-200 pb-1">
              <span>Sociolinguistic Competence</span>
              <span className="text-[10px] text-slate-500">(Be)</span>
            </h5>
            <p className="text-slate-700 leading-relaxed">
              Active teamwork, polite turn-taking, respectful peer feedback, cultural appreciation of Panamanian contexts, and active listening.
            </p>
          </div>
        </div>

        {/* 21st Century Skills Project Banner */}
        <div className="mt-3 p-3 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border border-amber-300 rounded-xl flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="text-xs">
            <strong className="text-amber-950 font-black uppercase">
              21st-Century Skills Unit Project:
            </strong>{" "}
            <span className="text-slate-900 font-bold">{scenario.proyecto}</span>
          </div>
        </div>
      </div>

      {/* 4. Specific Objectives */}
      <div className="mb-6">
        <h4 className="text-xs font-black uppercase text-cyan-900 tracking-wider mb-2 border-b border-slate-300 pb-1">
          4. Specific Lesson Objectives
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {leccionesBaseData.map((lec) => (
            <div
              key={lec.num}
              className="p-2.5 border border-slate-200 rounded-xl bg-slate-50/80 flex items-start gap-2"
            >
              <div className="w-5 h-5 rounded-full bg-cyan-900 text-white font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                L{lec.num}
              </div>
              <div>
                <strong className="text-cyan-950 font-bold">{lec.focus}:</strong>
                <p className="text-slate-700 text-[11px] leading-snug">
                  By the end of Lesson {lec.num}, students will be able to {lec.objetivo}.
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Materials and Differentiated Instruction */}
      <div className="mb-6">
        <h4 className="text-xs font-black uppercase text-cyan-900 tracking-wider mb-2 border-b border-slate-300 pb-1">
          5. Materials & Differentiated Instruction (DLN / Adaptaciones Curriculares)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 border border-slate-300 rounded-xl bg-slate-50">
            <strong className="text-slate-900 block font-bold mb-1">Teaching Materials & Resources:</strong>
            <p className="text-slate-700 leading-relaxed">
              Flashcards, realia, audio/video recordings, visual graphic organizers, sentence starters, color-coded word banks, poster sheets, markers, mini whiteboards, and interactive digital flashcards.
            </p>
          </div>
          <div className="p-3 border border-slate-300 rounded-xl bg-slate-50">
            <strong className="text-slate-900 block font-bold mb-1">Accommodations for Students with DLN:</strong>
            <p className="text-slate-700 leading-relaxed">
              Visual image prompts, chunked instruction steps, peer buddy pairing, physical TPR gestures, extended practice time, simplified sentence frames, and flexible response modes.
            </p>
          </div>
        </div>
      </div>

      {/* 6. Learning Sequence Matrix */}
      <div className="mb-8">
        <h4 className="text-xs font-black uppercase text-cyan-900 tracking-wider mb-2 border-b border-slate-300 pb-1">
          6. Learning Sequence Schedule
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse border border-slate-300 rounded-xl overflow-hidden shadow-sm">
            <thead>
              <tr className="bg-slate-900 text-white font-bold text-left">
                <th className="p-2 border-r border-slate-700 w-1/6">Lesson</th>
                <th className="p-2 border-r border-slate-700 w-2/6">Primary Skill Focus</th>
                <th className="p-2 w-3/6">Main Action & Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300 text-slate-800">
              {leccionesBaseData.map((lec) => (
                <tr key={lec.num} className="hover:bg-slate-50">
                  <td className="p-2 font-bold border-r border-slate-300 text-cyan-900">
                    Lesson {lec.num}
                  </td>
                  <td className="p-2 font-semibold border-r border-slate-300">{lec.focus}</td>
                  <td className="p-2 text-[11px]">{lec.objetivo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Signatures Line */}
      <div className="pt-8 border-t-2 border-slate-900 mt-10">
        <div className="grid grid-cols-2 gap-8 text-center text-xs text-slate-700">
          <div>
            <div className="border-b-2 border-dashed border-slate-400 w-3/4 mx-auto mb-2 h-10" />
            <p className="font-bold text-slate-900">{config.teacherName}</p>
            <p className="text-[10px] text-slate-500 uppercase">Teacher's Signature</p>
          </div>
          <div>
            <div className="border-b-2 border-dashed border-slate-400 w-3/4 mx-auto mb-2 h-10" />
            <p className="font-bold text-slate-900">Principal / Academic Supervisor</p>
            <p className="text-[10px] text-slate-500 uppercase">Supervisor's Signature & Stamp</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};

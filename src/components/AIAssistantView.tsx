import React, { useState } from "react";
import { PlannerConfig, Scenario, GRADE_CEFR_MAP, GRADE_LABELS } from "../types";
import { Sparkles, Brain, FileCheck, Users, HelpCircle, Send, Copy, Check, Loader2, BookOpen, ShieldCheck, Languages } from "lucide-react";
import { AIAssistantModuleIcon } from "./ModuleIcons";

interface AIAssistantViewProps {
  config: PlannerConfig;
  scenario: Scenario;
  themeIndex: number;
  initialAction?: "plan_compliance_check" | "dln_accommodations" | "quiz_builder" | "roleplay_script" | "neuroscience_boost" | "l1_spanish_bridge" | "custom_ideas";
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  config,
  scenario,
  themeIndex,
  initialAction = "plan_compliance_check",
}) => {
  const themeName = scenario.temas?.[themeIndex] || scenario.temas?.[0] || scenario.nombre || "Unit Theme";
  const gradeLabel = GRADE_LABELS[config.gradeLevel] || config.gradeLevel;
  const cefrLevel = GRADE_CEFR_MAP[config.gradeLevel] || scenario.cefr || "A1";
  const [selectedAction, setSelectedAction] = useState<
    "plan_compliance_check" | "dln_accommodations" | "quiz_builder" | "roleplay_script" | "neuroscience_boost" | "l1_spanish_bridge" | "custom_ideas"
  >(initialAction);

  const [customPrompt, setCustomPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (actionOverride?: typeof selectedAction) => {
    const action = actionOverride || selectedAction;
    setSelectedAction(action);
    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const response = await fetch("/api/gemini/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          scenario: scenario.nombre,
          theme: themeName,
          grade: config.gradeLevel,
          vocab: scenario.vocabulario,
          grammar: scenario.gramatica,
          funciones: scenario.funciones,
          proyecto: scenario.proyecto,
          pronunciacion: scenario.pronunciacion,
          dlnNotes: config.dlnNotes,
          weeklyHours: config.weeklyHours,
          customPrompt: action === "custom_ideas" || action === "plan_compliance_check" ? customPrompt : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Server returned error");
      }

      setResult(data.result);
    } catch (err: any) {
      console.error("AI Assistant call failed:", err);
      setError(err.message || "Failed to communicate with AI Teacher Assistant");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Institutional Header Banner */}
      <div className="bg-[#004080] text-white border border-blue-900 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3.5 mb-2">
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 shadow-xs">
            <AIAssistantModuleIcon className="w-7 h-7 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
                Asistente Pedagógico IA & Auditoría MEDUCA
              </h2>
              <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-xs">
                Gemini AI • {cefrLevel}
              </span>
            </div>
            <p className="text-xs text-blue-100 font-medium">
              Verificador curricular, alineación con estándares MEDUCA y CEFR, adaptaciones DUA/DLN y neurodidáctica
            </p>
          </div>
        </div>

        {/* Current Active Context Indicator */}
        <div className="mt-4 p-3 bg-black/20 border border-white/15 rounded-xl flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-300 shrink-0" />
            <span>
              Unidad Activa: <strong className="text-white">{scenario.nombre}</strong> ({scenario.id}) • Tema:{" "}
              <strong className="text-amber-200">"{themeName}"</strong>
            </span>
          </div>
          <span className="text-[11px] font-bold text-white bg-white/15 px-2.5 py-1 rounded-lg">
            {gradeLabel} ({cefrLevel}) • {config.weeklyHours} Periodos/Semana
          </span>
        </div>
      </div>

      {/* Generator Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {/* Plan Quality & MEDUCA Compliance Check */}
        <button
          onClick={() => {
            setSelectedAction("plan_compliance_check");
            handleGenerate("plan_compliance_check");
          }}
          className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden shadow-xs cursor-pointer ${
            selectedAction === "plan_compliance_check"
              ? "bg-blue-50 border-[#004080] text-slate-900 shadow-sm dark:bg-[#004080]/30 dark:border-sky-400 dark:text-white"
              : "bg-white dark:bg-[#0b1329] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[9px] uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-600/40 px-1.5 py-0.5 rounded font-bold">
              Auditoría
            </span>
          </div>
          <h3 className="font-bold text-xs mb-1 text-slate-900 dark:text-white">Auditoría MEDUCA</h3>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            Alineación CEFR y revisión de estándares oficiales
          </p>
        </button>

        {/* L1 Spanish Bridge & Contrastive Analysis */}
        <button
          onClick={() => {
            setSelectedAction("l1_spanish_bridge");
            handleGenerate("l1_spanish_bridge");
          }}
          className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden shadow-xs cursor-pointer ${
            selectedAction === "l1_spanish_bridge"
              ? "bg-blue-50 border-[#004080] text-slate-900 shadow-sm dark:bg-[#004080]/30 dark:border-sky-400 dark:text-white"
              : "bg-white dark:bg-[#0b1329] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Languages className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span className="text-[9px] uppercase tracking-wider bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-600/40 px-1.5 py-0.5 rounded font-bold">
              L1 Puente
            </span>
          </div>
          <h3 className="font-bold text-xs mb-1 text-slate-900 dark:text-white">Puente L1 Español</h3>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            Transferencia negativa, cognados y translanguaging
          </p>
        </button>

        <button
          onClick={() => {
            setSelectedAction("dln_accommodations");
            handleGenerate("dln_accommodations");
          }}
          className={`p-4 rounded-xl border text-left transition-all shadow-xs cursor-pointer ${
            selectedAction === "dln_accommodations"
              ? "bg-blue-50 border-[#004080] text-slate-900 shadow-sm dark:bg-[#004080]/30 dark:border-sky-400 dark:text-white"
              : "bg-white dark:bg-[#0b1329] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50"
          }`}
        >
          <Users className="w-5 h-5 text-[#004080] dark:text-sky-400 mb-2" />
          <h3 className="font-bold text-xs mb-1 text-slate-900 dark:text-white">Adaptaciones DLN</h3>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            Estrategias DUA para necesidades educativas diversas
          </p>
        </button>

        <button
          onClick={() => {
            setSelectedAction("quiz_builder");
            handleGenerate("quiz_builder");
          }}
          className={`p-4 rounded-xl border text-left transition-all shadow-xs cursor-pointer ${
            selectedAction === "quiz_builder"
              ? "bg-blue-50 border-[#004080] text-slate-900 shadow-sm dark:bg-[#004080]/30 dark:border-sky-400 dark:text-white"
              : "bg-white dark:bg-[#0b1329] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50"
          }`}
        >
          <FileCheck className="w-5 h-5 text-[#004080] dark:text-sky-400 mb-2" />
          <h3 className="font-bold text-xs mb-1 text-slate-900 dark:text-white">Evaluación / Quiz</h3>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            5 ítems adaptados a {cefrLevel} con guía docente
          </p>
        </button>

        <button
          onClick={() => {
            setSelectedAction("roleplay_script");
            handleGenerate("roleplay_script");
          }}
          className={`p-4 rounded-xl border text-left transition-all shadow-xs cursor-pointer ${
            selectedAction === "roleplay_script"
              ? "bg-blue-50 border-[#004080] text-slate-900 shadow-sm dark:bg-[#004080]/30 dark:border-sky-400 dark:text-white"
              : "bg-white dark:bg-[#0b1329] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50"
          }`}
        >
          <Sparkles className="w-5 h-5 text-amber-500 mb-2" />
          <h3 className="font-bold text-xs mb-1 text-slate-900 dark:text-white">Role-Play Diálogo</h3>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            Guiones en parejas con andamiaje contextualizado
          </p>
        </button>

        <button
          onClick={() => {
            setSelectedAction("neuroscience_boost");
            handleGenerate("neuroscience_boost");
          }}
          className={`p-4 rounded-xl border text-left transition-all shadow-xs cursor-pointer ${
            selectedAction === "neuroscience_boost"
              ? "bg-blue-50 border-[#004080] text-slate-900 shadow-sm dark:bg-[#004080]/30 dark:border-sky-400 dark:text-white"
              : "bg-white dark:bg-[#0b1329] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50"
          }`}
        >
          <Brain className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-2" />
          <h3 className="font-bold text-xs mb-1 text-slate-900 dark:text-white">Neurodidáctica</h3>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            Ganchos de dopamina y reducción de filtro afectivo
          </p>
        </button>
      </div>

      {/* Custom Prompt Box */}
      <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-sm">
        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#004080] dark:text-sky-400" />
          Consultar Cualquier Requerimiento Pedagógico Adicional
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Ej: Genera 3 dinámicas de warm-up basadas en tradiciones panameñas o juegos de patio..."
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-[#004080] dark:focus:border-sky-400 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 shadow-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setSelectedAction("custom_ideas");
                handleGenerate("custom_ideas");
              }
            }}
          />
          <button
            onClick={() => {
              setSelectedAction("custom_ideas");
              handleGenerate("custom_ideas");
            }}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-[#004080] hover:bg-[#003366] text-white text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50 shrink-0 shadow-xs cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Consultar IA</span>
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2 shadow-xs">
          <span>{error}</span>
        </div>
      )}

      {/* Result Display Box */}
      {result && (
        <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md space-y-4 text-slate-900 dark:text-slate-100">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#004080] dark:text-sky-300">
                Respuesta del Asistente MEDUCA
              </h3>
            </div>
            <button
              onClick={copyToClipboard}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-300 dark:border-slate-700 shadow-xs cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">¡Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
                  <span>Copiar al Portapapeles</span>
                </>
              )}
            </button>
          </div>

          <div className="prose prose-sm dark:prose-invert max-w-none text-xs leading-relaxed whitespace-pre-wrap font-sans text-slate-800 dark:text-slate-200">
            {result}
          </div>
        </div>
      )}
    </div>
  );
};

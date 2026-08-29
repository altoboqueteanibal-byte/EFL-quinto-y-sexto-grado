import React, { useState } from "react";
import { PlannerConfig, Scenario } from "../types";
import { Sparkles, Bot, Brain, FileCheck, Users, HelpCircle, Send, Copy, Check, Loader2, BookOpen, AlertCircle, ShieldCheck, RefreshCw } from "lucide-react";

interface AIAssistantViewProps {
  config: PlannerConfig;
  scenario: Scenario;
  themeIndex: number;
  initialAction?: "plan_compliance_check" | "dln_accommodations" | "quiz_builder" | "roleplay_script" | "neuroscience_boost" | "custom_ideas";
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  config,
  scenario,
  themeIndex,
  initialAction = "plan_compliance_check",
}) => {
  const themeName = scenario.temas[themeIndex];
  const [selectedAction, setSelectedAction] = useState<
    "plan_compliance_check" | "dln_accommodations" | "quiz_builder" | "roleplay_script" | "neuroscience_boost" | "custom_ideas"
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
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900/90 via-slate-900 to-indigo-900/90 border border-purple-500/30 rounded-3xl p-6 text-slate-100 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold bg-gradient-to-r from-purple-300 via-pink-200 to-amber-200 bg-clip-text text-transparent">
                EFL Teacher AI Co-Pilot & Quality Check
              </h2>
              <span className="bg-purple-950 text-purple-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-purple-500/40">
                Powered by Gemini
              </span>
            </div>
            <p className="text-xs text-purple-200/80">
              Curriculum validator, MEDUCA alignment checker, DLN accommodations, quizzes, and brain-friendly activities
            </p>
          </div>
        </div>

        {/* Current Active Context Indicator */}
        <div className="mt-4 p-3 bg-purple-950/60 border border-purple-500/30 rounded-2xl flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-purple-400 shrink-0" />
            <span>
              Active Unit: <strong className="text-pink-300">{scenario.nombre}</strong> ({scenario.id}) • Theme:{" "}
              <strong className="text-amber-300">"{themeName}"</strong>
            </span>
          </div>
          <span className="text-[11px] font-semibold text-purple-300 bg-purple-900/80 px-2.5 py-1 rounded-lg">
            Grade {config.gradeLevel} ({config.gradeLevel === "6th" ? "CEFR A2.1" : "CEFR A1.3"}) • {config.weeklyHours} Periods/Wk
          </span>
        </div>
      </div>

      {/* Generator Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Featured: Plan Quality & MEDUCA Compliance Check */}
        <button
          onClick={() => {
            setSelectedAction("plan_compliance_check");
            handleGenerate("plan_compliance_check");
          }}
          className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden ${
            selectedAction === "plan_compliance_check"
              ? "bg-gradient-to-b from-purple-900/90 to-indigo-950/90 border-purple-400 text-white shadow-lg shadow-purple-500/30 ring-1 ring-purple-400/50"
              : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-purple-500/40 hover:bg-slate-800/60"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="text-[9px] uppercase tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded font-bold">
              Check
            </span>
          </div>
          <h3 className="font-bold text-xs mb-1 text-slate-100">MEDUCA & CEFR Check</h3>
          <p className="text-[11px] text-slate-400 leading-snug">
            Full pedagogical validation and alignment scoring
          </p>
        </button>

        <button
          onClick={() => {
            setSelectedAction("dln_accommodations");
            handleGenerate("dln_accommodations");
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            selectedAction === "dln_accommodations"
              ? "bg-purple-950/80 border-purple-400 text-white shadow-lg shadow-purple-500/20"
              : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60"
          }`}
        >
          <Users className="w-5 h-5 text-purple-400 mb-2" />
          <h3 className="font-bold text-xs mb-1">DLN Accommodations</h3>
          <p className="text-[11px] text-slate-400 leading-snug">
            Differentiated strategies for diverse learning needs
          </p>
        </button>

        <button
          onClick={() => {
            setSelectedAction("quiz_builder");
            handleGenerate("quiz_builder");
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            selectedAction === "quiz_builder"
              ? "bg-purple-950/80 border-purple-400 text-white shadow-lg shadow-purple-500/20"
              : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60"
          }`}
        >
          <FileCheck className="w-5 h-5 text-pink-400 mb-2" />
          <h3 className="font-bold text-xs mb-1">Quiz & Assessment</h3>
          <p className="text-[11px] text-slate-400 leading-snug">
            5-question formative quiz with answer key
          </p>
        </button>

        <button
          onClick={() => {
            setSelectedAction("roleplay_script");
            handleGenerate("roleplay_script");
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            selectedAction === "roleplay_script"
              ? "bg-purple-950/80 border-purple-400 text-white shadow-lg shadow-purple-500/20"
              : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60"
          }`}
        >
          <Sparkles className="w-5 h-5 text-amber-400 mb-2" />
          <h3 className="font-bold text-xs mb-1">Pair Role-Play</h3>
          <p className="text-[11px] text-slate-400 leading-snug">
            Tiered student dialogue prompts with visual cues
          </p>
        </button>

        <button
          onClick={() => {
            setSelectedAction("neuroscience_boost");
            handleGenerate("neuroscience_boost");
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            selectedAction === "neuroscience_boost"
              ? "bg-purple-950/80 border-purple-400 text-white shadow-lg shadow-purple-500/20"
              : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60"
          }`}
        >
          <Brain className="w-5 h-5 text-cyan-400 mb-2" />
          <h3 className="font-bold text-xs mb-1">Neuroscience Boost</h3>
          <p className="text-[11px] text-slate-400 leading-snug">
            Brain-friendly techniques for dopamine & memory
          </p>
        </button>
      </div>

      {/* Custom Prompt Box */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
        <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-purple-400" />
          Ask AI Teacher Co-Pilot Anything Else
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="e.g. Generate 3 warm-up games using Panamanian local fruits or Fiestas Patrias..."
            className="flex-1 bg-slate-800 border border-slate-700 focus:border-purple-400 rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none transition-all placeholder:text-slate-500"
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
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50 shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Ask AI</span>
          </button>
        </div>
      </div>

      {/* Error Banner with Retry */}
      {error && (
        <div className="p-4 bg-rose-950/60 border border-rose-500/40 rounded-2xl text-rose-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => handleGenerate()}
            className="flex items-center gap-1 px-3 py-1 bg-rose-900/80 hover:bg-rose-800 text-white rounded-lg text-[11px] font-bold shrink-0 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {loading && (
        <div className="p-12 text-center bg-slate-900/80 border border-slate-800 rounded-3xl space-y-3">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin mx-auto" />
          <p className="text-xs font-semibold text-purple-300">
            AI Teacher Co-Pilot is validating and crafting your materials according to MEDUCA standards...
          </p>
        </div>
      )}

      {!loading && result && (
        <div className="bg-slate-900/90 border border-purple-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>
                {selectedAction === "plan_compliance_check"
                  ? "MEDUCA & CEFR Quality Check Report"
                  : "Generated EFL Pedagogical Material"}
              </span>
            </div>
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-purple-400" />}
              <span>{copied ? "Copied to Clipboard!" : "Copy Text"}</span>
            </button>
          </div>

          <div className="prose prose-invert prose-xs max-w-none text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
            {result}
          </div>
        </div>
      )}
    </div>
  );
};

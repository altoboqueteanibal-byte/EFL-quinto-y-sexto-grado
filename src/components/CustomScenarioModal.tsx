import React, { useState } from "react";
import { GradeLevel, Scenario } from "../types";
import {
  X,
  PlusCircle,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Bookmark,
  Trash2,
  Edit3,
} from "lucide-react";

interface CustomScenarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveScenario: (newScenario: Scenario, grade: GradeLevel) => void;
  initialGrade: GradeLevel;
  existingCustomScenarios: Scenario[];
  onDeleteScenario?: (id: string, grade: GradeLevel) => void;
}

interface PresetTemplate {
  name: string;
  grade: GradeLevel;
  data: Omit<Scenario, "id" | "isCustom">;
}

const PANAMA_PRESETS: PresetTemplate[] = [
  {
    name: "🇵🇦 Panama Canal Ecosystem & Transit",
    grade: "5th",
    data: {
      nombre: "The Wonders of the Panama Canal",
      temas: ["How Ships Cross the Locks.", "Protecting the Canal Watershed."],
      gramatica: "Sequencing words (first, next, then, finally), Present Simple for facts, Prepositions of place (through, across, into)",
      vocabulario: "canal, locks, ship, cargo, container, tugboat, water, gate, ocean, transit, rainforest, watershed, lake",
      pronunciacion: "/ʃ/ in 'ship', /k/ in 'canal', and /w/ in 'water'",
      funciones: "Explaining step-by-step canal transits, describing ship types, discussing environmental water protection",
      proyecto: "Panama Canal 3D Diorama & Transit Guide - Build an interactive illustrated canal model and orally explain ship transit",
    },
  },
  {
    name: "🇵🇦 Festival de la Mejorana & Folklore",
    grade: "6th",
    data: {
      nombre: "Panamanian Folklore and Traditions",
      temas: ["The Story of the Pollera.", "Dancing at the Folklore Festival."],
      gramatica: "Past Simple (danced, played, wore), Adjectives for traditional clothing (embroidered, colorful, gold), Wh-questions in the past",
      vocabulario: "pollera, montuno, drum, accordion, dance, festival, tradition, costume, music, jewelry, celebration, culture",
      pronunciacion: "/d/ in 'dance', /f/ in 'festival', and regular '-ed' past endings",
      funciones: "Describing cultural traditions, explaining traditional garment parts, narrating a community celebration experience",
      proyecto: "Panamanian Folklore Expo & Cultural Catalog - Create an illustrated cultural magazine showcasing regional dances and crafts",
    },
  },
  {
    name: "☕ Chiriquí Highland Agro-Tourism & Coffee",
    grade: "6th",
    data: {
      nombre: "Visiting the Highlands of Chiriquí",
      temas: ["Harvesting Coffee in Boquete.", "Hiking the Volcán Barú Trail."],
      gramatica: "Comparatives and Superlatives (colder than, highest), Modal 'should / must' for safety, Future with 'going to'",
      vocabulario: "mountain, coffee, harvest, volcano, trail, cold, forest, cloud, flower, farm, guide, hike, view, weather",
      pronunciacion: "/h/ in 'harvest', /v/ in 'volcano', and comparative '-er' endings",
      funciones: "Comparing highland climates, giving travel advice to tourists, describing coffee bean harvesting steps",
      proyecto: "Eco-Tourism Travel Brochure & Audio Guide - Design a tourist guide for the Boquete and Volcán highlands",
    },
  },
  {
    name: "🐢 Marine Wildlife in Bocas del Toro",
    grade: "5th",
    data: {
      nombre: "Protecting Marine Life in the Caribbean",
      temas: ["Sea Turtles Nesting on the Beach.", "Coral Reefs Under the Sea."],
      gramatica: "Modals 'must / must not' for rules, Present Continuous for animal actions (swimming, laying eggs), Quantifiers (many, few)",
      vocabulario: "sea turtle, coral reef, ocean, dolphin, beach, nest, protect, plastic, clean, diver, island, marine, swim",
      pronunciacion: "/t/ in 'turtle', /s/ in 'sea', and /d/ in 'dolphin'",
      funciones: "Expressing conservation rules, describing marine animals and their habitats, reporting environmental threats",
      proyecto: "Save Our Oceans Poster & Public Service Announcement - Create an advocacy poster and record a short 30-second speech",
    },
  },
];

export const CustomScenarioModal: React.FC<CustomScenarioModalProps> = ({
  isOpen,
  onClose,
  onSaveScenario,
  initialGrade,
  existingCustomScenarios,
  onDeleteScenario,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(initialGrade);
  const [scenarioId, setScenarioId] = useState<string>("CS1");
  const [nombre, setNombre] = useState<string>("");
  const [tema1, setTema1] = useState<string>("");
  const [tema2, setTema2] = useState<string>("");
  const [gramatica, setGramatica] = useState<string>("");
  const [vocabulario, setVocabulario] = useState<string>("");
  const [pronunciacion, setPronunciacion] = useState<string>("");
  const [funciones, setFunciones] = useState<string>("");
  const [proyecto, setProyecto] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: PresetTemplate) => {
    setSelectedGrade(preset.grade);
    setNombre(preset.data.nombre);
    setTema1(preset.data.temas[0]);
    setTema2(preset.data.temas[1]);
    setGramatica(preset.data.gramatica);
    setVocabulario(preset.data.vocabulario);
    setPronunciacion(preset.data.pronunciacion);
    setFunciones(preset.data.funciones);
    setProyecto(preset.data.proyecto);
    setError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nombre.trim()) {
      setError("Please enter a Scenario Name.");
      return;
    }
    if (!tema1.trim() || !tema2.trim()) {
      setError("Please specify both Theme #1 and Theme #2.");
      return;
    }
    if (!vocabulario.trim()) {
      setError("Please enter at least 4-6 target vocabulary words.");
      return;
    }
    if (!gramatica.trim()) {
      setError("Please define the target grammatical structure.");
      return;
    }

    const newScenario: Scenario = {
      id: scenarioId.trim().toUpperCase() || `CS${Date.now().toString().slice(-3)}`,
      nombre: nombre.trim(),
      temas: [tema1.trim(), tema2.trim()],
      gramatica: gramatica.trim(),
      vocabulario: vocabulario.trim(),
      pronunciacion: pronunciacion.trim() || "/s/, /t/, and /p/ phonemes in target words",
      funciones: funciones.trim() || "Expressing communicative intent and asking/answering questions in context",
      proyecto: proyecto.trim() || "Unit Culminating Project - Oral Presentation & Student Artifact",
      isCustom: true,
    };

    onSaveScenario(newScenario, selectedGrade);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-slate-100 my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-100">
                Custom Scenario & Theme Creator
              </h3>
              <p className="text-xs text-slate-400">
                Design custom regional Panamanian units with automated 5-lesson planning
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick-Load Panamanian Presets */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Quick-Load Panamanian Context Presets:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PANAMA_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="text-left p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 transition-all flex items-center justify-between text-xs group"
              >
                <span className="font-semibold text-slate-300 group-hover:text-cyan-300 truncate">
                  {preset.name}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-bold shrink-0 ml-2">
                  {preset.grade}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-300 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Custom Form */}
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          {/* Row 1: Target Grade & Scenario ID */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Target Grade</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedGrade("5th")}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
                    selectedGrade === "5th"
                      ? "bg-cyan-600 text-white"
                      : "bg-slate-950 text-slate-400 border border-slate-800"
                  }`}
                >
                  5th (A1.3)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedGrade("6th")}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
                    selectedGrade === "6th"
                      ? "bg-cyan-600 text-white"
                      : "bg-slate-950 text-slate-400 border border-slate-800"
                  }`}
                >
                  6th (A2.1)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Scenario Code / ID</label>
              <input
                type="text"
                value={scenarioId}
                onChange={(e) => setScenarioId(e.target.value)}
                placeholder="e.g. CS1, S7"
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Scenario Name</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="e.g. Exploring Our Local Mangroves"
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
              />
            </div>
          </div>

          {/* Row 2: Themes A & B */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Theme #1 Name</label>
              <input
                type="text"
                value={tema1}
                onChange={(e) => setTema1(e.target.value)}
                placeholder="e.g. We Plant Trees in Our School."
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Theme #2 Name</label>
              <input
                type="text"
                value={tema2}
                onChange={(e) => setTema2(e.target.value)}
                placeholder="e.g. Animals Living in the Mangrove."
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
              />
            </div>
          </div>

          {/* Row 3: Vocabulary & Grammar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Target Vocabulary (comma-separated)
              </label>
              <textarea
                value={vocabulario}
                onChange={(e) => setVocabulario(e.target.value)}
                placeholder="e.g. tree, plant, water, leaf, animal, protect, nature, green, river, seed"
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl p-2.5 text-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Target Grammar Structures
              </label>
              <textarea
                value={gramatica}
                onChange={(e) => setGramatica(e.target.value)}
                placeholder="e.g. Present Simple, Modal 'can / should', Imperatives for environmental protection"
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl p-2.5 text-slate-200 outline-none"
              />
            </div>
          </div>

          {/* Row 4: Functions & Phonemic Focus */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Communicative Functions
              </label>
              <input
                type="text"
                value={funciones}
                onChange={(e) => setFunciones(e.target.value)}
                placeholder="e.g. Expressing actions to protect nature, asking for classroom supplies"
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Pronunciation / Phonemic Focus
              </label>
              <input
                type="text"
                value={pronunciacion}
                onChange={(e) => setPronunciacion(e.target.value)}
                placeholder="e.g. /p/ in 'plant', /tr/ in 'tree', ending '-s' sounds"
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
              />
            </div>
          </div>

          {/* Row 5: 21st Century Project */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              21st Century Integrated Project
            </label>
            <input
              type="text"
              value={proyecto}
              onChange={(e) => setProyecto(e.target.value)}
              placeholder="e.g. School Tree Planting Poster & Oral Exhibition"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
            />
          </div>

          {/* Existing Custom Scenarios List (If any) */}
          {existingCustomScenarios.length > 0 && (
            <div className="border-t border-slate-800 pt-3 space-y-2">
              <span className="text-[11px] font-bold text-slate-400">
                Your Saved Custom Scenarios ({existingCustomScenarios.length}):
              </span>
              <div className="space-y-1.5 max-h-28 overflow-y-auto no-scrollbar">
                {existingCustomScenarios.map((sc) => (
                  <div
                    key={sc.id}
                    className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-[11px]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-400 font-mono font-bold">
                        {sc.id}
                      </span>
                      <span className="font-semibold text-slate-200">{sc.nombre}</span>
                    </div>
                    {onDeleteScenario && (
                      <button
                        type="button"
                        onClick={() => onDeleteScenario(sc.id, selectedGrade)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-900 transition-colors"
                        title="Delete Custom Scenario"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="border-t border-slate-800 pt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-600/25"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save & Generate Unit Plans</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

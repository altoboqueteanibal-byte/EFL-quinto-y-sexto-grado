import React, { useState, useEffect } from "react";
import { GradeLevel, Scenario, GRADE_CEFR_MAP, GRADE_LABELS, ALL_GRADES, GRADE_SHORT_LABELS } from "../types";
import {
  X,
  PlusCircle,
  Sparkles,
  CheckCircle2,
  Trash2,
  Edit3,
  ChevronDown,
  ChevronRight,
  RotateCcw,
} from "lucide-react";

interface CustomScenarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveScenario: (
    newScenario: Scenario,
    grade: GradeLevel,
    originalScenario?: { id: string; grade: GradeLevel }
  ) => void;
  initialGrade: GradeLevel;
  existingCustomScenarios: Scenario[];
  customScenariosByGrade?: Record<GradeLevel, Scenario[]>;
  onDeleteScenario?: (id: string, grade: GradeLevel) => void;
  editingScenario?: Scenario | null;
}

interface PresetTemplate {
  name: string;
  grade: GradeLevel;
  data: Omit<Scenario, "id" | "isCustom">;
}

const PANAMA_PRESETS: PresetTemplate[] = [
  {
    name: "🇵🇦 Grade 1: Panamanian Wildlife & Colors",
    grade: "1st",
    data: {
      nombre: "Colors and Animals of Panama",
      temas: ["Colors in the Rainforest.", "Animals We See in Panama."],
      gramatica: "Simple phrases: It is + color/animal (It is a green frog, It is a yellow toucan)",
      vocabulario: "frog, toucan, jaguar, monkey, green, red, yellow, blue, black, tree, big, small",
      pronunciacion: "/f/ in 'frog', /g/ in 'green', and /t/ in 'toucan'",
      funciones: "Naming jungle animals, identifying colors, responding to Total Physical Response animal action commands",
      proyecto: "Rainforest Animal Color Puppet - Create a stick puppet of a Panamanian animal and announce its color to the class",
    },
  },
  {
    name: "🇵🇦 Grade 2: My Family & Traditions in Panama",
    grade: "2nd",
    data: {
      nombre: "My Family and Our Home",
      temas: ["Meet My Family Members.", "Helping at Home in Panama."],
      gramatica: "This is my... (This is my mother / father), Possessive adjectives (my, your), He is / She is",
      vocabulario: "mother, father, brother, sister, grandmother, grandfather, home, room, kitchen, help, cook, clean",
      pronunciacion: "/m/ in 'mother', /f/ in 'father', and /b/ in 'brother'",
      funciones: "Introducing family members, describing rooms in a house, expressing everyday helpful actions",
      proyecto: "My Family Tree & House Mobile - Draw an illustrated family mobile and introduce members orally in English",
    },
  },
  {
    name: "🇵🇦 Grade 3: Community Helpers in My Town",
    grade: "3rd",
    data: {
      nombre: "Heroes in Our Community",
      temas: ["People Who Help Us.", "Places Where Helpers Work."],
      gramatica: "Subject + verb: She helps people / He drives an ambulance; Question: What does he do? He is a...",
      vocabulario: "doctor, teacher, police officer, firefighter, nurse, farmer, hospital, school, police station, fire station, help",
      pronunciacion: "/d/ in 'doctor', /t/ in 'teacher', and /n/ in 'nurse'",
      funciones: "Identifying professions in the community, asking what someone does, identifying community locations",
      proyecto: "Community Helpers Hero Badge & Role-Play - Make a helper badge and perform a mini rescue/assistance role-play",
    },
  },
  {
    name: "🇵🇦 Grade 4: Panamanian Tropical Fruits & Markets",
    grade: "4th",
    data: {
      nombre: "Visiting the Local Panamanian Market",
      temas: ["Tropical Fruits of Panama.", "Buying Healthy Food at the Market."],
      gramatica: "I would like... / How much is...? / Countable vs. uncountable: some pineapples, some rice",
      vocabulario: "mango, pineapple, papaya, banana, watermelon, market, vendor, price, coin, dollar, fresh, sweet, healthy",
      pronunciacion: "/m/ in 'mango', /p/ in 'papaya', and /b/ in 'banana'",
      funciones: "Ordering fruits at a market stand, asking prices, describing fruit taste and colors",
      proyecto: "Mini Fruit Market Role-Play Stand - Set up paper fruit cards and role-play buying tropical fruits in English",
    },
  },
  {
    name: "🇵🇦 Grade 5: Panama Canal Ecosystem & Transit",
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
    name: "🇵🇦 Grade 6: Festival de la Mejorana & Folklore",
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
];

export const CustomScenarioModal: React.FC<CustomScenarioModalProps> = ({
  isOpen,
  onClose,
  onSaveScenario,
  initialGrade,
  existingCustomScenarios,
  customScenariosByGrade,
  onDeleteScenario,
  editingScenario = null,
}) => {
  const [editingOrigin, setEditingOrigin] = useState<{ id: string; grade: GradeLevel } | null>(null);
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

  // Optional MEDUCA Standards, UbD & Neuroscience fields
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [listenStd, setListenStd] = useState<string>("");
  const [speakStd, setSpeakStd] = useState<string>("");
  const [readStd, setReadStd] = useState<string>("");
  const [writeStd, setWriteStd] = useState<string>("");
  const [medStd, setMedStd] = useState<string>("");
  const [stdCodes, setStdCodes] = useState<string>("");
  const [bigIdea, setBigIdea] = useState<string>("");
  const [essentialQs, setEssentialQs] = useState<string>("");
  const [transferGoal, setTransferGoal] = useState<string>("");
  const [graspsSummary, setGraspsSummary] = useState<string>("");
  const [dopamineHook, setDopamineHook] = useState<string>("");
  const [cognitiveLoadStrategy, setCognitiveLoadStrategy] = useState<string>("");
  const [brainBreak, setBrainBreak] = useState<string>("");
  const [affectiveFilterStrategy, setAffectiveFilterStrategy] = useState<string>("");
  const [duaAccommodations, setDuaAccommodations] = useState<string>("");

  const [error, setError] = useState<string | null>(null);

  const loadScenarioIntoForm = (sc: Scenario | null, fallbackGrade: GradeLevel) => {
    setError(null);
    if (!sc) {
      setEditingOrigin(null);
      setSelectedGrade(fallbackGrade);
      setScenarioId(`CS${Date.now().toString().slice(-3)}`);
      setNombre("");
      setTema1("");
      setTema2("");
      setGramatica("");
      setVocabulario("");
      setPronunciacion("");
      setFunciones("");
      setProyecto("");
      setListenStd("");
      setSpeakStd("");
      setReadStd("");
      setWriteStd("");
      setMedStd("");
      setStdCodes("");
      setBigIdea("");
      setEssentialQs("");
      setTransferGoal("");
      setGraspsSummary("");
      setDopamineHook("");
      setCognitiveLoadStrategy("");
      setBrainBreak("");
      setAffectiveFilterStrategy("");
      setDuaAccommodations("");
      setShowAdvanced(false);
      return;
    }

    const grade = sc.grade || fallbackGrade;
    setEditingOrigin({ id: sc.id, grade });
    setSelectedGrade(grade);
    setScenarioId(sc.id);
    setNombre(sc.nombre || "");
    setTema1(sc.temas?.[0] || "");
    setTema2(sc.temas?.[1] || "");
    setGramatica(sc.gramatica || "");
    setVocabulario(sc.vocabulario || "");
    setPronunciacion(sc.pronunciacion || "");
    setFunciones(sc.funciones || "");
    setProyecto(sc.proyecto || "");

    const lStd = sc.listen_std || "";
    const sStd = sc.speak_std || "";
    const rStd = sc.read_std || "";
    const wStd = sc.write_std || "";
    const mStd = sc.med_std || "";
    const sCodes = sc.std_codes || "";

    const bIdea = sc.ubd?.bigIdea || sc.ubd?.big_idea || "";
    const eQs = Array.isArray(sc.ubd?.essentialQuestions)
      ? sc.ubd.essentialQuestions.join(" | ")
      : sc.ubd?.essential_qs || sc.ubd?.essentialQuestions || "";
    const tGoal = sc.ubd?.transferGoal || sc.ubd?.transfer_goal || "";
    const grasps =
      typeof sc.ubd?.grasps === "string"
        ? sc.ubd.grasps
        : sc.ubd?.grasps
        ? `Goal: ${sc.ubd.grasps.goal} | Role: ${sc.ubd.grasps.role} | Audience: ${sc.ubd.grasps.audience} | Product: ${sc.ubd.grasps.product}`
        : "";

    const dHook = sc.neuroscience?.dopamineHook || sc.neuroscience?.dopamine_hook || "";
    const cLoad = sc.neuroscience?.cognitiveLoadStrategy || sc.neuroscience?.cognitive_load || "";
    const bBreak = sc.neuroscience?.brainBreak || sc.neuroscience?.brain_break || "";
    const aFilter = sc.neuroscience?.affectiveFilterStrategy || sc.neuroscience?.affective_filter || "";
    const dua = sc.neuroscience?.duaAccommodations || sc.neuroscience?.dua_inclusivity || "";

    setListenStd(lStd);
    setSpeakStd(sStd);
    setReadStd(rStd);
    setWriteStd(wStd);
    setMedStd(mStd);
    setStdCodes(sCodes);
    setBigIdea(bIdea);
    setEssentialQs(String(eQs));
    setTransferGoal(tGoal);
    setGraspsSummary(grasps);
    setDopamineHook(dHook);
    setCognitiveLoadStrategy(cLoad);
    setBrainBreak(bBreak);
    setAffectiveFilterStrategy(aFilter);
    setDuaAccommodations(dua);

    const hasOptional = Boolean(
      lStd || sStd || rStd || wStd || mStd || sCodes || bIdea || eQs || tGoal || grasps || dHook || cLoad || bBreak || aFilter || dua
    );
    setShowAdvanced(hasOptional);
  };

  useEffect(() => {
    if (isOpen) {
      loadScenarioIntoForm(editingScenario || null, initialGrade);
    }
  }, [isOpen, editingScenario, initialGrade]);

  if (!isOpen) return null;

  const displayedSavedScenarios =
    customScenariosByGrade?.[selectedGrade] ?? existingCustomScenarios;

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

    const rawId = editingOrigin
      ? editingOrigin.id
      : scenarioId.trim().toUpperCase() || `CS${Date.now().toString().slice(-3)}`;
    const cleanId = rawId.replace(/[^a-zA-Z0-9_-]/g, "_");

    const hasUbd = Boolean(
      bigIdea.trim() || essentialQs.trim() || transferGoal.trim() || graspsSummary.trim()
    );
    const hasNeuro = Boolean(
      dopamineHook.trim() ||
        cognitiveLoadStrategy.trim() ||
        brainBreak.trim() ||
        affectiveFilterStrategy.trim() ||
        duaAccommodations.trim()
    );

    const savedScenario: Scenario = {
      id: cleanId || `CS${Date.now().toString().slice(-3)}`,
      grade: selectedGrade,
      cefr: GRADE_CEFR_MAP[selectedGrade] || "A1",
      nombre: nombre.trim(),
      temas: [tema1.trim(), tema2.trim()],
      gramatica: gramatica.trim(),
      vocabulario: vocabulario.trim(),
      pronunciacion: pronunciacion.trim() || "/s/, /t/, and /p/ phonemes in target words",
      funciones: funciones.trim() || "Expressing communicative intent and asking/answering questions in context",
      proyecto: proyecto.trim() || "Unit Culminating Project - Oral Presentation & Student Artifact",
      ...(listenStd.trim() ? { listen_std: listenStd.trim() } : {}),
      ...(speakStd.trim() ? { speak_std: speakStd.trim() } : {}),
      ...(readStd.trim() ? { read_std: readStd.trim() } : {}),
      ...(writeStd.trim() ? { write_std: writeStd.trim() } : {}),
      ...(medStd.trim() ? { med_std: medStd.trim() } : {}),
      ...(stdCodes.trim() ? { std_codes: stdCodes.trim() } : {}),
      ...(hasUbd
        ? {
            ubd: {
              ...(bigIdea.trim() ? { bigIdea: bigIdea.trim() } : {}),
              ...(essentialQs.trim() ? { essential_qs: essentialQs.trim() } : {}),
              ...(transferGoal.trim() ? { transferGoal: transferGoal.trim() } : {}),
              ...(graspsSummary.trim() ? { grasps: graspsSummary.trim() } : {}),
            },
          }
        : {}),
      ...(hasNeuro
        ? {
            neuroscience: {
              ...(dopamineHook.trim() ? { dopamineHook: dopamineHook.trim() } : {}),
              ...(cognitiveLoadStrategy.trim()
                ? { cognitiveLoadStrategy: cognitiveLoadStrategy.trim() }
                : {}),
              ...(brainBreak.trim() ? { brainBreak: brainBreak.trim() } : {}),
              ...(affectiveFilterStrategy.trim()
                ? { affectiveFilterStrategy: affectiveFilterStrategy.trim() }
                : {}),
              ...(duaAccommodations.trim()
                ? { duaAccommodations: duaAccommodations.trim() }
                : {}),
            },
          }
        : {}),
      isCustom: true,
    };

    onSaveScenario(savedScenario, selectedGrade, editingOrigin || undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-slate-100 my-8 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              {editingOrigin ? <Edit3 className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-100">
                  {editingOrigin
                    ? `Edit Custom Scenario (${editingOrigin.id})`
                    : "Custom Scenario & Theme Creator"}
                </h3>
                {editingOrigin && (
                  <button
                    type="button"
                    onClick={() => loadScenarioIntoForm(null, selectedGrade)}
                    className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors"
                    title="Reset form to create a new custom scenario"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>New Unit</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Design or update custom regional Panamanian units with automated lesson planning & Word export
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
        {!editingOrigin && (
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
        )}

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
            <div className="sm:col-span-3">
              <label className="block text-slate-300 font-semibold mb-1">Target Grade</label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
                {ALL_GRADES.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setSelectedGrade(grade)}
                    className={`py-1.5 px-1.5 rounded-xl font-bold transition-all text-center ${
                      selectedGrade === grade
                        ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/30"
                        : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200"
                    }`}
                    title={`${GRADE_LABELS[grade]} (${GRADE_CEFR_MAP[grade]})`}
                  >
                    <div className="text-xs truncate">{GRADE_SHORT_LABELS[grade]}</div>
                    <div className="text-[9px] opacity-70 truncate">{GRADE_CEFR_MAP[grade]}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Scenario Code / ID {editingOrigin && <span className="text-[10px] text-slate-500">(locked)</span>}
              </label>
              <input
                type="text"
                value={scenarioId}
                onChange={(e) => setScenarioId(e.target.value)}
                disabled={Boolean(editingOrigin)}
                placeholder="e.g. CS1, S7"
                className={`w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none font-mono uppercase ${
                  editingOrigin ? "opacity-60 cursor-not-allowed" : ""
                }`}
              />
            </div>

            <div className="sm:col-span-2">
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

          {/* Collapsible Optional Section: Standards, UbD & Neuroscience */}
          <div className="border border-slate-800 rounded-2xl bg-slate-950/60 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="w-full flex items-center justify-between px-4 py-2.5 text-left text-xs font-bold text-cyan-300 hover:bg-slate-800/40 transition-colors"
            >
              <span>Optional: MEDUCA Standards, UbD (GRASPS) & Neuroscience</span>
              {showAdvanced ? (
                <ChevronDown className="w-4 h-4 text-cyan-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showAdvanced && (
              <div className="p-4 pt-2 border-t border-slate-800 space-y-4">
                {/* Standards */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    MEDUCA Linguistic Standards (Optional)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={listenStd}
                      onChange={(e) => setListenStd(e.target.value)}
                      placeholder="Listening standard..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={speakStd}
                      onChange={(e) => setSpeakStd(e.target.value)}
                      placeholder="Speaking standard..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={readStd}
                      onChange={(e) => setReadStd(e.target.value)}
                      placeholder="Reading standard..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={writeStd}
                      onChange={(e) => setWriteStd(e.target.value)}
                      placeholder="Writing standard..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={medStd}
                      onChange={(e) => setMedStd(e.target.value)}
                      placeholder="Mediation standard..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={stdCodes}
                      onChange={(e) => setStdCodes(e.target.value)}
                      placeholder="Curriculum codes summary (e.g. F5.L1, F5.S1)"
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                  </div>
                </div>

                {/* UbD */}
                <div className="space-y-2 border-t border-slate-800/80 pt-3">
                  <div className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">
                    Understanding by Design (UbD) & GRASPS
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={bigIdea}
                      onChange={(e) => setBigIdea(e.target.value)}
                      placeholder="Big Idea (enduring understanding)..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={essentialQs}
                      onChange={(e) => setEssentialQs(e.target.value)}
                      placeholder="Essential Question(s)..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={transferGoal}
                      onChange={(e) => setTransferGoal(e.target.value)}
                      placeholder="Transfer Goal (what students can independently do)..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={graspsSummary}
                      onChange={(e) => setGraspsSummary(e.target.value)}
                      placeholder="GRASPS Task (Goal, Role, Audience, Situation, Product)..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                  </div>
                </div>

                {/* Neuroscience & DUA */}
                <div className="space-y-2 border-t border-slate-800/80 pt-3">
                  <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                    Educational Neuroscience & DUA Inclusivity
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={dopamineHook}
                      onChange={(e) => setDopamineHook(e.target.value)}
                      placeholder="Dopamine Hook (novelty opener)..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={cognitiveLoadStrategy}
                      onChange={(e) => setCognitiveLoadStrategy(e.target.value)}
                      placeholder="Cognitive Load Chunking strategy..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={brainBreak}
                      onChange={(e) => setBrainBreak(e.target.value)}
                      placeholder="Brain Break / Movement reset..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={affectiveFilterStrategy}
                      onChange={(e) => setAffectiveFilterStrategy(e.target.value)}
                      placeholder="Low Affective Filter strategy..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                    <input
                      type="text"
                      value={duaAccommodations}
                      onChange={(e) => setDuaAccommodations(e.target.value)}
                      placeholder="DUA / DLN Accommodations..."
                      className="sm:col-span-2 w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-1.5 text-slate-200 outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Existing Custom Scenarios List (If any) */}
          {displayedSavedScenarios.length > 0 && (
            <div className="border-t border-slate-800 pt-3 space-y-2">
              <span className="text-[11px] font-bold text-slate-400">
                Your Saved Custom Scenarios for {GRADE_SHORT_LABELS[selectedGrade]} ({displayedSavedScenarios.length}):
              </span>
              <div className="space-y-1.5 max-h-32 overflow-y-auto no-scrollbar">
                {displayedSavedScenarios.map((sc) => {
                  const isCurrentlyEditing = editingOrigin?.id === sc.id;
                  return (
                    <div
                      key={sc.id}
                      className={`p-2 rounded-xl bg-slate-950 border flex items-center justify-between text-[11px] ${
                        isCurrentlyEditing ? "border-cyan-500/60" : "border-slate-800"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-400 font-mono font-bold shrink-0">
                          {sc.id}
                        </span>
                        <span className="font-semibold text-slate-200 truncate">{sc.nombre}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <button
                          type="button"
                          onClick={() => loadScenarioIntoForm(sc, selectedGrade)}
                          className="p-1 rounded text-slate-400 hover:text-cyan-400 hover:bg-slate-900 transition-colors"
                          title="Edit Custom Scenario"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {onDeleteScenario && (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteScenario(sc.id, selectedGrade);
                              if (isCurrentlyEditing) {
                                loadScenarioIntoForm(null, selectedGrade);
                              }
                            }}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-900 transition-colors"
                            title="Delete Custom Scenario"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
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
              <span>{editingOrigin ? "Update Custom Scenario" : "Save & Generate Unit Plans"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

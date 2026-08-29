import React, { useState, useEffect } from "react";
import { PlannerConfig, Scenario, ActiveTab, GradeLevel } from "./types";
import { escenariosData } from "./data/curriculumData";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { ConfigPanel } from "./components/ConfigPanel";
import { ThemePlanOverview } from "./components/ThemePlanOverview";
import { LessonPlanView } from "./components/LessonPlanView";
import { AIAssistantView } from "./components/AIAssistantView";
import { InteractiveToolkit } from "./components/InteractiveToolkit";
import { LessonDatabaseExplorer } from "./components/LessonDatabaseExplorer";
import { ExportModal } from "./components/ExportModal";
import { CustomScenarioModal } from "./components/CustomScenarioModal";
import { Sparkles, Sliders, Printer, BookOpen, Layers, Download, PlusCircle } from "lucide-react";

export default function App() {
  const [config, setConfig] = useState<PlannerConfig>({
    schoolName: "Escuela Cerro Iglesia",
    teacherName: "Aníbal Castillo / English Department",
    region: "San Miguelito",
    gradeLevel: "5th",
    trimester: "II TRIMESTER",
    weeklyHours: 7,
    weeks: "Week 8 - Week 12",
    year: "2026",
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [showConfig, setShowConfig] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  // Custom Scenarios per grade level stored in localStorage
  const [customScenarios, setCustomScenarios] = useState<Record<GradeLevel, Scenario[]>>(() => {
    try {
      const saved5th = localStorage.getItem("meduca_custom_5th");
      const saved6th = localStorage.getItem("meduca_custom_6th");
      return {
        "5th": saved5th ? JSON.parse(saved5th) : [],
        "6th": saved6th ? JSON.parse(saved6th) : [],
      };
    } catch {
      return { "5th": [], "6th": [] };
    }
  });

  // Combine default MEDUCA scenarios with custom teacher scenarios
  const currentScenarios = [
    ...escenariosData[config.gradeLevel],
    ...(customScenarios[config.gradeLevel] || []),
  ];

  const [selectedScenario, setSelectedScenario] = useState<Scenario>(currentScenarios[0]);
  const [selectedThemeIndex, setSelectedThemeIndex] = useState<number>(0);
  const [activeLessonNumForPlan, setActiveLessonNumForPlan] = useState<number>(1);
  const [aiInitialAction, setAiInitialAction] = useState<
    "plan_compliance_check" | "dln_accommodations" | "quiz_builder" | "roleplay_script" | "neuroscience_boost" | "custom_ideas"
  >("plan_compliance_check");

  const handleOpenAiCheck = (
    action: "plan_compliance_check" | "dln_accommodations" | "quiz_builder" | "roleplay_script" | "neuroscience_boost" | "custom_ideas" = "plan_compliance_check"
  ) => {
    setAiInitialAction(action);
    setActiveTab("ai_assistant");
  };

  // Update selected scenario when grade level changes
  useEffect(() => {
    const list = [
      ...escenariosData[config.gradeLevel],
      ...(customScenarios[config.gradeLevel] || []),
    ];
    if (list && list.length > 0) {
      setSelectedScenario(list[0]);
      setSelectedThemeIndex(0);
    }
  }, [config.gradeLevel]);

  const handleConfigChange = (newConfig: Partial<PlannerConfig>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  };

  const handleSelectTheme = (scenario: Scenario, themeIndex: number) => {
    setSelectedScenario(scenario);
    setSelectedThemeIndex(themeIndex);
  };

  const handleSaveCustomScenario = (newScenario: Scenario, grade: GradeLevel) => {
    setCustomScenarios((prev) => {
      const existing = prev[grade] || [];
      const updated = [
        ...existing.filter((s) => s.id !== newScenario.id),
        newScenario,
      ];
      try {
        localStorage.setItem(`meduca_custom_${grade}`, JSON.stringify(updated));
      } catch (err) {
        console.error("Failed to save custom scenario to localStorage", err);
      }
      return {
        ...prev,
        [grade]: updated,
      };
    });

    if (config.gradeLevel === grade) {
      setSelectedScenario(newScenario);
      setSelectedThemeIndex(0);
    } else {
      setConfig((prev) => ({ ...prev, gradeLevel: grade }));
      setSelectedScenario(newScenario);
      setSelectedThemeIndex(0);
    }
  };

  const handleDeleteCustomScenario = (id: string, grade: GradeLevel) => {
    setCustomScenarios((prev) => {
      const existing = prev[grade] || [];
      const updated = existing.filter((s) => s.id !== id);
      try {
        localStorage.setItem(`meduca_custom_${grade}`, JSON.stringify(updated));
      } catch (err) {
        console.error("Failed to delete custom scenario", err);
      }
      return {
        ...prev,
        [grade]: updated,
      };
    });

    if (selectedScenario.id === id) {
      const defaultList = escenariosData[grade];
      if (defaultList.length > 0) {
        setSelectedScenario(defaultList[0]);
        setSelectedThemeIndex(0);
      }
    }
  };

  const handleSelectScenarioAndThemeFromDatabase = (
    scenario: Scenario,
    themeIndex: number,
    lessonNum: number = 1
  ) => {
    setSelectedScenario(scenario);
    setSelectedThemeIndex(themeIndex);
    setActiveLessonNumForPlan(lessonNum);
    setActiveTab("lessons");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* App Header */}
      <Header
        config={config}
        onConfigChange={handleConfigChange}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onPrint={handlePrint}
        onOpenAiAssistant={() => setActiveTab("ai_assistant")}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenCustomModal={() => setIsCustomModalOpen(true)}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Scenario Navigation Sidebar */}
        <Sidebar
          gradeLevel={config.gradeLevel}
          scenarios={currentScenarios}
          selectedScenario={selectedScenario}
          selectedThemeIndex={selectedThemeIndex}
          onSelectTheme={handleSelectTheme}
          isOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
          onOpenCustomModal={() => setIsCustomModalOpen(true)}
          onOpenExportModal={() => setIsExportModalOpen(true)}
        />

        {/* Primary Content Workspace */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Top Collapsible School Config Bar */}
            <div className="no-print border border-slate-800 rounded-2xl bg-slate-900/60 p-3 flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xs font-bold text-slate-200">
                      {config.schoolName} • {config.teacherName}
                    </h2>
                    {selectedScenario.isCustom && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-500/40">
                        Custom Unit
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {config.region} Region • {config.trimester} ({config.weeks})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setIsExportModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/30 transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Word / Excel Export</span>
                </button>

                <button
                  onClick={() => setShowConfig((prev) => !prev)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                >
                  {showConfig ? "Hide Config" : "Edit Config"}
                </button>
              </div>
            </div>

            {/* Collapsible Config Panel */}
            {showConfig && (
              <div className="no-print">
                <ConfigPanel config={config} onConfigChange={handleConfigChange} />
              </div>
            )}

            {/* Main Active Tab Content View */}
            {activeTab === "overview" && (
              <ThemePlanOverview
                config={config}
                scenario={selectedScenario}
                themeIndex={selectedThemeIndex}
                onOpenAiCheck={() => handleOpenAiCheck("plan_compliance_check")}
              />
            )}

            {activeTab === "lessons" && (
              <LessonPlanView
                config={config}
                scenario={selectedScenario}
                themeIndex={selectedThemeIndex}
                initialLessonNum={activeLessonNumForPlan}
                onOpenAiCheck={() => handleOpenAiCheck("plan_compliance_check")}
              />
            )}

            {activeTab === "database" && (
              <LessonDatabaseExplorer
                config={config}
                onSelectScenarioAndTheme={handleSelectScenarioAndThemeFromDatabase}
                customScenarios={customScenarios[config.gradeLevel] || []}
              />
            )}

            {activeTab === "ai_assistant" && (
              <AIAssistantView
                config={config}
                scenario={selectedScenario}
                themeIndex={selectedThemeIndex}
                initialAction={aiInitialAction}
              />
            )}

            {activeTab === "toolkit" && (
              <InteractiveToolkit
                scenario={selectedScenario}
                themeIndex={selectedThemeIndex}
              />
            )}
          </div>
        </main>
      </div>

      {/* Export & Download Hub Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        config={config}
        scenario={selectedScenario}
        themeIndex={selectedThemeIndex}
      />

      {/* Custom Scenario & Unit Creator Modal */}
      <CustomScenarioModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onSaveScenario={handleSaveCustomScenario}
        initialGrade={config.gradeLevel}
        existingCustomScenarios={customScenarios[config.gradeLevel] || []}
        onDeleteScenario={handleDeleteCustomScenario}
      />
    </div>
  );
}


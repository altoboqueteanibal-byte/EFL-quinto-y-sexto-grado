import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PlannerConfig, Scenario, ActiveTab, GradeLevel, GRADE_CEFR_MAP } from "./types";
import { escenariosData } from "./data/curriculumData";
import { useTheme } from "./hooks/useTheme";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { ConfigPanel } from "./components/ConfigPanel";
import { ThemePlanOverview } from "./components/ThemePlanOverview";
import { YearlyProgramView } from "./components/YearlyProgramView";
import { LessonPlanView } from "./components/LessonPlanView";
import { AIAssistantView } from "./components/AIAssistantView";
import { InteractiveToolkit } from "./components/InteractiveToolkit";
import { LessonDatabaseExplorer } from "./components/LessonDatabaseExplorer";
import { ExportModal } from "./components/ExportModal";
import { CustomScenarioModal } from "./components/CustomScenarioModal";
import { DriveBackupModal } from "./components/DriveBackupModal";
import { OfflineIndicator } from "./components/OfflineIndicator";
import {
  cleanupScenarioLocalStorage,
  loadCustomScenariosFromLocal,
  loadPlannerConfig,
  savePlannerConfig,
} from "./utils/localBackup";
import { Sliders, Download, Edit3, HardDrive } from "lucide-react";

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const [config, setConfig] = useState<PlannerConfig>(() => loadPlannerConfig());

  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [showConfig, setShowConfig] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [restoreVersion, setRestoreVersion] = useState(0);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("meduca_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });
  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("meduca_sidebar_collapsed", String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };
  const handleToggleSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      toggleSidebarCollapse();
    } else {
      setSidebarOpen((prev) => !prev);
    }
  };
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [editingCustomScenario, setEditingCustomScenario] = useState<Scenario | null>(null);

  // Custom Scenarios per grade level stored in localStorage
  const [customScenarios, setCustomScenarios] = useState<Record<GradeLevel, Scenario[]>>(() =>
    loadCustomScenariosFromLocal()
  );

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
    setConfig((prev) => {
      const updated = { ...prev, ...newConfig };
      savePlannerConfig(updated);
      return updated;
    });
  };

  const handleSelectTheme = (scenario: Scenario, themeIndex: number) => {
    setSelectedScenario(scenario);
    setSelectedThemeIndex(themeIndex);
  };

  const handleOpenCreateCustomModal = () => {
    setEditingCustomScenario(null);
    setIsCustomModalOpen(true);
  };

  const handleOpenEditCustomModal = (scenario: Scenario) => {
    setEditingCustomScenario(scenario);
    setIsCustomModalOpen(true);
  };

  const handleSaveCustomScenario = (
    newScenario: Scenario,
    grade: GradeLevel,
    originalScenario?: { id: string; grade: GradeLevel }
  ) => {
    const enrichedScenario: Scenario = {
      ...newScenario,
      id: (newScenario.id || `CS${Date.now().toString().slice(-4)}`).replace(/[^a-zA-Z0-9_-]/g, "_"),
      grade,
      cefr: newScenario.cefr || GRADE_CEFR_MAP[grade] || "A1",
      trimesterDefault: newScenario.trimesterDefault || config.trimester || "I TRIMESTRE",
      temas:
        Array.isArray(newScenario.temas) && newScenario.temas.length > 0
          ? newScenario.temas
          : [newScenario.nombre || "Unit Theme"],
      isCustom: true,
    };

    setCustomScenarios((prev) => {
      const next = { ...prev };

      // Remove old copy if renamed or moved across grades
      if (
        originalScenario &&
        (originalScenario.grade !== grade || originalScenario.id !== enrichedScenario.id)
      ) {
        const prevGradeList = next[originalScenario.grade] || [];
        const cleanedPrev = prevGradeList.filter((s) => s.id !== originalScenario.id);
        next[originalScenario.grade] = cleanedPrev;
        try {
          localStorage.setItem(`meduca_custom_${originalScenario.grade}`, JSON.stringify(cleanedPrev));
        } catch (err) {
          console.error("Failed to update previous grade custom scenarios", err);
        }
      }

      const existing = next[grade] || [];
      const updated = [
        ...existing.filter((s) => s.id !== enrichedScenario.id),
        enrichedScenario,
      ];
      next[grade] = updated;
      try {
        localStorage.setItem(`meduca_custom_${grade}`, JSON.stringify(updated));
      } catch (err) {
        console.error("Failed to save custom scenario to localStorage", err);
      }
      return next;
    });

    if (config.gradeLevel === grade) {
      setSelectedScenario(enrichedScenario);
      setSelectedThemeIndex(0);
    } else {
      handleConfigChange({ gradeLevel: grade });
      setSelectedScenario(enrichedScenario);
      setSelectedThemeIndex(0);
    }
  };

  const handleDeleteCustomScenario = (id: string, grade: GradeLevel) => {
    cleanupScenarioLocalStorage(grade, id);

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
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-[#004080] selection:text-white transition-colors">
      {/* App Header */}
      <Header
        config={config}
        onConfigChange={handleConfigChange}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onPrint={handlePrint}
        onOpenAiAssistant={() => setActiveTab("ai_assistant")}
        onToggleSidebar={handleToggleSidebar}
        isSidebarCollapsed={isSidebarCollapsed}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenCustomModal={handleOpenCreateCustomModal}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
        isDark={isDark}
        onToggleTheme={toggleTheme}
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
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
          onOpenCustomModal={handleOpenCreateCustomModal}
          onEditCustomScenario={handleOpenEditCustomModal}
          onOpenExportModal={() => setIsExportModalOpen(true)}
        />

        {/* Primary Content Workspace */}
        <main className="flex-1 min-w-0 overflow-y-auto p-3 sm:p-6 lg:p-8 space-y-6">
          <div className="max-w-6xl w-full mx-auto space-y-6">
            {/* Top Collapsible School Config Bar */}
            <div className="no-print border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-[#0b1329] p-3.5 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap shadow-xs transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-[#004080]/30 border border-blue-200 dark:border-sky-500/30 flex items-center justify-center text-[#004080] dark:text-sky-400 shrink-0">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {config.schoolName} • {config.teacherName}
                    </h2>
                    {selectedScenario.isCustom && (
                      <>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-500/40">
                          Unidad Personalizada
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenEditCustomModal(selectedScenario)}
                          className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition-colors"
                          title="Editar esta unidad personalizada"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Editar Unidad</span>
                        </button>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Región {config.region} • {config.trimester} ({config.weeks}) • Año {config.year}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsBackupModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>Respaldo Drive / Local</span>
                </button>

                <button
                  onClick={() => setIsExportModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#004080] hover:bg-[#003366] text-white transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar Word / Excel</span>
                </button>

                <button
                  onClick={() => setShowConfig((prev) => !prev)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  {showConfig ? "Ocultar Config" : "Editar Datos"}
                </button>
              </div>
            </div>

            {/* Collapsible Config Panel */}
            {showConfig && (
              <div className="no-print">
                <ConfigPanel config={config} onConfigChange={handleConfigChange} />
              </div>
            )}

            {/* Main Active Tab Content View with Motion Transition */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}_${restoreVersion}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {activeTab === "yearly" && (
                  <YearlyProgramView
                    config={config}
                    scenarios={currentScenarios}
                    onOpenThemePlan={(scenario, themeIdx) => {
                      setSelectedScenario(scenario);
                      setSelectedThemeIndex(themeIdx);
                      setActiveTab("overview");
                    }}
                    onOpenLessonPlan={(scenario, themeIdx) => {
                      setSelectedScenario(scenario);
                      setSelectedThemeIndex(themeIdx);
                      setActiveLessonNumForPlan(1);
                      setActiveTab("lessons");
                    }}
                  />
                )}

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
                    config={config}
                    scenario={selectedScenario}
                    themeIndex={selectedThemeIndex}
                  />
                )}
              </motion.div>
            </AnimatePresence>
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

      {/* Custom Scenario & Unit Creator / Editor Modal */}
      <CustomScenarioModal
        isOpen={isCustomModalOpen}
        onClose={() => {
          setIsCustomModalOpen(false);
          setEditingCustomScenario(null);
        }}
        onSaveScenario={handleSaveCustomScenario}
        initialGrade={config.gradeLevel}
        existingCustomScenarios={customScenarios[config.gradeLevel] || []}
        customScenariosByGrade={customScenarios}
        onDeleteScenario={handleDeleteCustomScenario}
        editingScenario={editingCustomScenario}
      />

      {/* Local + Google Drive Backup Modal */}
      <DriveBackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        config={config}
        onRestoreComplete={({ config: restoredConfig, customScenarios: restoredCustom }) => {
          setConfig(restoredConfig);
          setCustomScenarios(restoredCustom);
          const nextList = [
            ...escenariosData[restoredConfig.gradeLevel],
            ...(restoredCustom[restoredConfig.gradeLevel] || []),
          ];
          if (nextList.length > 0) {
            setSelectedScenario(nextList[0]);
            setSelectedThemeIndex(0);
          }
          setRestoreVersion((v) => v + 1);
        }}
      />

      {/* Persistent Offline Connectivity Pill */}
      <OfflineIndicator />
    </div>
  );
}


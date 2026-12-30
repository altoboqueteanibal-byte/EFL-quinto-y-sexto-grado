import React, { useState } from "react";
import { GradeLevel, Scenario, GRADE_CEFR_MAP, GRADE_SHORT_LABELS } from "../types";
import { ChevronRight, Search, BookOpen, CheckCircle2, PlusCircle, Download, Edit3, PanelLeftClose, X } from "lucide-react";
import { MeducaLogoIcon } from "./ModuleIcons";

interface SidebarProps {
  gradeLevel: GradeLevel;
  scenarios: Scenario[];
  selectedScenario: Scenario | null;
  selectedThemeIndex: number;
  onSelectTheme: (scenario: Scenario, themeIndex: number) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onOpenCustomModal?: () => void;
  onEditCustomScenario?: (scenario: Scenario) => void;
  onOpenExportModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  gradeLevel,
  scenarios,
  selectedScenario,
  selectedThemeIndex,
  onSelectTheme,
  isOpen,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
  onOpenCustomModal,
  onEditCustomScenario,
  onOpenExportModal,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedScenarios, setExpandedScenarios] = useState<Record<string, boolean>>({
    PK_S1: true,
    K_S1: true,
    "1st_S1": true,
    "2nd_S1": true,
    "3rd_S1": true,
    "4th_S1": true,
    "5th_S1": true,
    "6th_S1": true,
    S1: true,
  });

  const toggleAccordion = (id: string) => {
    setExpandedScenarios((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredScenarios = scenarios.filter((s) => {
    const query = searchTerm.toLowerCase();
    return (
      s.nombre.toLowerCase().includes(query) ||
      s.temas.some((t) => t.toLowerCase().includes(query)) ||
      s.vocabulario.toLowerCase().includes(query) ||
      s.gramatica.toLowerCase().includes(query)
    );
  });

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-80 min-w-[320px] bg-white dark:bg-[#0b1329] border-r border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 z-50 flex flex-col transition-transform duration-300 ease-in-out shadow-sm dark:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${isCollapsed ? "lg:hidden" : "lg:flex"}`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070c18] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#004080] dark:text-sky-400 font-bold text-sm min-w-0">
              <MeducaLogoIcon className="w-5 h-5 text-[#004080] dark:text-sky-400 shrink-0" />
              <span className="truncate">Escenarios Oficiales</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#004080] border border-blue-200 dark:bg-[#004080]/40 dark:text-sky-200 dark:border-sky-500/30">
                {GRADE_SHORT_LABELS[gradeLevel] || gradeLevel} ({GRADE_CEFR_MAP[gradeLevel]})
              </span>
              {onToggleCollapse && (
                <button
                  onClick={onToggleCollapse}
                  className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg text-slate-500 hover:text-[#004080] hover:bg-blue-100/70 dark:text-slate-400 dark:hover:text-sky-300 dark:hover:bg-slate-800 transition-colors"
                  title="Ocultar menú de escenarios"
                  aria-label="Ocultar menú de escenarios"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onCloseMobile}
                className="lg:hidden inline-flex items-center justify-center p-1.5 rounded-lg text-slate-500 hover:text-[#004080] hover:bg-blue-100/70 dark:text-slate-400 dark:hover:text-sky-300 dark:hover:bg-slate-800 transition-colors"
                title="Cerrar menú"
                aria-label="Cerrar menú"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Create Custom Unit Button */}
          {onOpenCustomModal && (
            <button
              onClick={onOpenCustomModal}
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#004080] hover:bg-[#003366] dark:bg-[#004080] dark:hover:bg-[#003366] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm active:scale-98"
            >
              <PlusCircle className="w-4 h-4 text-sky-200" />
              <span>+ Crear Escenario Personalizado</span>
            </button>
          )}

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar tema, gramática, vocabulario..."
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-[#004080] dark:focus:border-sky-400 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-800 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-xs"
            />
          </div>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 no-scrollbar">
          {filteredScenarios.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No se encontraron escenarios con "{searchTerm}"
            </div>
          ) : (
            filteredScenarios.map((scenario) => {
              const isExpanded = expandedScenarios[scenario.id] || searchTerm.length > 0;
              const isCurrentScenario = selectedScenario?.id === scenario.id;

              return (
                <div
                  key={scenario.id}
                  className={`rounded-xl border overflow-hidden transition-all shadow-xs ${
                    scenario.isCustom
                      ? "border-purple-300 bg-purple-50/50 dark:border-purple-500/40 dark:bg-purple-950/20"
                      : isCurrentScenario
                      ? "border-[#004080]/40 bg-blue-50/40 dark:border-[#004080]/60 dark:bg-[#004080]/15"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700"
                  }`}
                >
                  {/* Scenario Header Row */}
                  <div
                    className={`flex items-center justify-between transition-colors ${
                      isCurrentScenario
                        ? "text-[#004080] dark:text-sky-300 bg-blue-100/50 dark:bg-[#004080]/30"
                        : "text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <button
                      onClick={() => toggleAccordion(scenario.id)}
                      className="flex-1 flex items-center justify-between p-3 text-left font-semibold text-xs min-w-0"
                    >
                      <div className="flex items-center gap-2 pr-2 min-w-0">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono shrink-0 ${
                            scenario.isCustom
                              ? "bg-purple-200 text-purple-900 dark:bg-purple-900 dark:text-purple-200"
                              : "bg-[#004080] text-white dark:bg-slate-800 dark:text-sky-300"
                          }`}
                        >
                          {scenario.id}
                        </span>
                        <span className="line-clamp-1 font-bold">{scenario.nombre}</span>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isExpanded ? "rotate-90 text-[#004080] dark:text-sky-400" : ""
                        }`}
                      />
                    </button>
                    {scenario.isCustom && onEditCustomScenario && (
                      <button
                        type="button"
                        onClick={() => {
                          onEditCustomScenario(scenario);
                          onCloseMobile();
                        }}
                        className="mr-2 p-1.5 rounded-lg text-purple-700 dark:text-purple-300 hover:bg-purple-200/70 dark:hover:bg-purple-900/60 transition-colors shrink-0"
                        title="Editar escenario personalizado"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Themes List */}
                  {isExpanded && (
                    <div className="bg-slate-50/80 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 p-1.5 space-y-1">
                      {scenario.temas.map((theme, index) => {
                        const isSelected = isCurrentScenario && selectedThemeIndex === index;

                        return (
                          <button
                            key={index}
                            onClick={() => {
                              onSelectTheme(scenario, index);
                              onCloseMobile();
                            }}
                            className={`w-full text-left p-2 rounded-lg text-xs flex items-center justify-between transition-all ${
                              isSelected
                                ? "bg-[#004080] text-white font-bold shadow-xs dark:bg-[#004080] dark:text-sky-200 dark:border dark:border-sky-400/40"
                                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
                            }`}
                          >
                            <div className="flex items-center gap-2 pl-2">
                              <BookOpen
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isSelected ? "text-white" : "text-slate-400 dark:text-slate-500"
                                }`}
                              />
                              <span className="line-clamp-1">{theme}</span>
                            </div>
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#070c18] flex items-center justify-between">
          {onOpenExportModal ? (
            <button
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 text-[#004080] dark:text-sky-400 hover:underline font-bold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Planificador</span>
            </button>
          ) : (
            <span>MEDUCA Panamá</span>
          )}
          <span className="font-semibold text-slate-600 dark:text-slate-300">CEFR {GRADE_CEFR_MAP[gradeLevel]}</span>
        </div>
      </aside>
    </>
  );
};

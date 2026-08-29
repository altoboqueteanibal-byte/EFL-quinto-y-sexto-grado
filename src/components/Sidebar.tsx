import React, { useState } from "react";
import { GradeLevel, Scenario } from "../types";
import { ChevronRight, Search, BookOpen, Layers, CheckCircle2, PlusCircle, Download, Sparkles } from "lucide-react";

interface SidebarProps {
  gradeLevel: GradeLevel;
  scenarios: Scenario[];
  selectedScenario: Scenario | null;
  selectedThemeIndex: number;
  onSelectTheme: (scenario: Scenario, themeIndex: number) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
  onOpenCustomModal?: () => void;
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
  onOpenCustomModal,
  onOpenExportModal,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedScenarios, setExpandedScenarios] = useState<Record<string, boolean>>({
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
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-80 min-w-[320px] bg-slate-900 border-r border-slate-800 text-slate-200 z-50 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/50 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
              <Layers className="w-4 h-4" />
              <span>Curriculum Scenarios</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30">
              Grade {gradeLevel} ({gradeLevel === "5th" ? "A1.3" : "A2.1"})
            </span>
          </div>

          {/* Quick Create Custom Unit Button */}
          {onOpenCustomModal && (
            <button
              onClick={onOpenCustomModal}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600/80 to-blue-600/80 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md shadow-cyan-600/20"
            >
              <PlusCircle className="w-4 h-4 text-cyan-200" />
              <span>+ Custom Unit Creator</span>
            </button>
          )}

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search theme, vocab, grammar..."
              className="w-full bg-slate-800/90 border border-slate-700 focus:border-cyan-400 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 outline-none transition-all placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar">
          {filteredScenarios.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500">
              No scenarios found matching "{searchTerm}"
            </div>
          ) : (
            filteredScenarios.map((scenario) => {
              const isExpanded = expandedScenarios[scenario.id] || searchTerm.length > 0;
              const isCurrentScenario = selectedScenario?.id === scenario.id;

              return (
                <div
                  key={scenario.id}
                  className={`border rounded-xl overflow-hidden transition-all ${
                    scenario.isCustom
                      ? "border-purple-500/40 bg-purple-950/20 hover:border-purple-500/70"
                      : "border-slate-800/80 bg-slate-950/40 hover:border-slate-700"
                  }`}
                >
                  {/* Scenario Header */}
                  <button
                    onClick={() => toggleAccordion(scenario.id)}
                    className={`w-full flex items-center justify-between p-3 text-left font-semibold text-xs transition-colors ${
                      isCurrentScenario
                        ? "bg-cyan-950/60 text-cyan-300"
                        : "hover:bg-slate-800/50 text-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2 pr-2">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
                          scenario.isCustom
                            ? "bg-purple-900 text-purple-200 border border-purple-500/50"
                            : "bg-slate-800 text-cyan-400 border border-slate-700"
                        }`}
                      >
                        {scenario.id}
                      </span>
                      <span className="line-clamp-1">{scenario.nombre}</span>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isExpanded ? "rotate-90" : ""
                      }`}
                    />
                  </button>

                  {/* Themes List */}
                  {isExpanded && (
                    <div className="bg-slate-900/60 border-t border-slate-800/60 p-1.5 space-y-1">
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
                                ? "bg-gradient-to-r from-cyan-600/30 to-blue-600/20 border border-cyan-500/50 text-cyan-200 font-bold"
                                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                            }`}
                          >
                            <div className="flex items-center gap-2 pl-2">
                              <BookOpen
                                className={`w-3.5 h-3.5 ${
                                  isSelected ? "text-cyan-400" : "text-slate-500"
                                }`}
                              />
                              <span className="line-clamp-1">{theme}</span>
                            </div>
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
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
        <div className="p-3 border-t border-slate-800 text-[11px] text-slate-400 bg-slate-950/60 flex items-center justify-between">
          {onOpenExportModal ? (
            <button
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Hub (.doc / .csv)</span>
            </button>
          ) : (
            <span>Panama MEDUCA 2026</span>
          )}
          <span className="text-slate-400 font-medium">EFL A1.3 / A2.1</span>
        </div>
      </aside>
    </>
  );
};

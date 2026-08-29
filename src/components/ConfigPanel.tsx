import React from "react";
import { PlannerConfig, Trimester } from "../types";
import { Settings, Sliders, Building2, User, MapPin, Calendar, Clock } from "lucide-react";

interface ConfigPanelProps {
  config: PlannerConfig;
  onConfigChange: (newConfig: Partial<PlannerConfig>) => void;
}

const PANAMA_SCHOOL_PRESETS = [
  "Escuela Cerro Iglesia",
  "Escuela República de Venezuela",
  "CEBG Los Andes",
  "Escuela Pedro J. Ameglio",
  "Instituto David",
  "CEBG La Siesta",
  "Escuela Belisario Porras",
  "CEBG San Miguel Febres Cordero",
];

const PANAMA_REGIONS = [
  "San Miguelito",
  "Panamá Centro",
  "Panamá Oeste",
  "Panamá Este",
  "Chiriquí",
  "Colón",
  "Coclé",
  "Veraguas",
  "Herrera",
  "Los Santos",
  "Bocas del Toro",
  "Comarca Ngäbe-Buglé",
  "Comarca Guna Yala",
];

export const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, onConfigChange }) => {
  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-md shadow-lg text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            Official MEDUCA School Settings
          </h2>
        </div>
        <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400 font-mono">
          5th/6th Curriculum
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* School Name */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <Building2 className="w-3.5 h-3.5 text-cyan-400" />
            School Name
          </label>
          <input
            type="text"
            value={config.schoolName}
            onChange={(e) => onConfigChange({ schoolName: e.target.value })}
            className="w-full bg-slate-800/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-slate-100 outline-none transition-all"
            placeholder="e.g. Escuela Cerro Iglesia"
          />
          {/* Quick Preset Pills */}
          <div className="flex flex-wrap gap-1 pt-1">
            {PANAMA_SCHOOL_PRESETS.slice(0, 3).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onConfigChange({ schoolName: preset })}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-300 px-2 py-0.5 rounded transition-colors"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Teacher Name */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <User className="w-3.5 h-3.5 text-cyan-400" />
            Teacher Name(s)
          </label>
          <input
            type="text"
            value={config.teacherName}
            onChange={(e) => onConfigChange({ teacherName: e.target.value })}
            className="w-full bg-slate-800/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-slate-100 outline-none transition-all"
            placeholder="Aníbal Castillo / English Dept"
          />
        </div>

        {/* Regional Directorate */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            Regional Education Directorate
          </label>
          <select
            value={config.region}
            onChange={(e) => onConfigChange({ region: e.target.value })}
            className="w-full bg-slate-800/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-slate-100 outline-none transition-all"
          >
            {PANAMA_REGIONS.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>
        </div>

        {/* Trimester */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            Trimester
          </label>
          <select
            value={config.trimester}
            onChange={(e) => onConfigChange({ trimester: e.target.value as Trimester })}
            className="w-full bg-slate-800/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-slate-100 outline-none transition-all"
          >
            <option value="I TRIMESTER">I TRIMESTER</option>
            <option value="II TRIMESTER">II TRIMESTER</option>
            <option value="III TRIMESTER">III TRIMESTER</option>
          </select>
        </div>

        {/* Weekly Periods / Hours */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-slate-400 font-semibold">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Weekly Periods / Hours
            </label>
            <span className="text-[10px] text-cyan-400 font-bold">
              {config.weeklyHours} per week
            </span>
          </div>
          <input
            type="number"
            min={1}
            max={20}
            value={config.weeklyHours}
            onChange={(e) => onConfigChange({ weeklyHours: parseInt(e.target.value) || 7 })}
            className="w-full bg-slate-800/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-slate-100 outline-none transition-all font-semibold"
          />
          {/* Quick Preset Pills */}
          <div className="flex flex-wrap gap-1 pt-1">
            {[
              { val: 7, label: "7 Periods (MEDUCA Standard)" },
              { val: 5, label: "5 Periods" },
              { val: 3, label: "3 Periods" },
              { val: 10, label: "10 (Bilingual)" },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => onConfigChange({ weeklyHours: p.val })}
                className={`text-[10px] px-2 py-0.5 rounded transition-colors ${
                  config.weeklyHours === p.val
                    ? "bg-cyan-900 text-cyan-200 border border-cyan-500/50 font-bold"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-300"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Weeks Range */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            Weeks Range
          </label>
          <input
            type="text"
            value={config.weeks}
            onChange={(e) => onConfigChange({ weeks: e.target.value })}
            className="w-full bg-slate-800/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-slate-100 outline-none transition-all"
            placeholder="Week 8 - Week 12"
          />
        </div>

        {/* School Year */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            School Year
          </label>
          <input
            type="text"
            value={config.year}
            onChange={(e) => onConfigChange({ year: e.target.value })}
            className="w-full bg-slate-800/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-slate-100 outline-none transition-all"
            placeholder="2026"
          />
        </div>
      </div>
    </div>
  );
};

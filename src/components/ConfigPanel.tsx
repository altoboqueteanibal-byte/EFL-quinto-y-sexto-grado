import React from "react";
import { PlannerConfig, Trimester } from "../types";
import { Sliders, Building2, User, MapPin, Calendar, Clock, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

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
  "Panamá Norte",
  "Panamá Oeste",
  "Panamá Este",
  "Colón",
  "Chiriquí",
  "Coclé",
  "Veraguas",
  "Herrera",
  "Los Santos",
  "Bocas del Toro",
  "Darién",
  "Comarca Ngäbe-Buglé",
  "Comarca Guna Yala",
  "Comarca Emberá-Wounaan",
];

export const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, onConfigChange }) => {
  const { user, accessToken } = useAuth();

  return (
    <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-slate-800 dark:text-slate-100 transition-colors">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#004080]/10 text-[#004080] dark:bg-[#004080]/30 dark:text-sky-300 flex items-center justify-center">
            <Sliders className="w-4 h-4" />
          </div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#004080] dark:text-sky-300">
            Parámetros Administrativos MEDUCA
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {user && accessToken ? (
            <span className="flex items-center gap-1.5 text-[11px] bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Local + Respaldo Google Drive Listo
            </span>
          ) : (
            <span className="text-[11px] bg-blue-50 dark:bg-slate-800 px-2.5 py-0.5 rounded-full text-[#004080] dark:text-sky-300 font-semibold border border-blue-200 dark:border-slate-700">
              Guardado Local Offline • Pre-K a 6°
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* School Name */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
            <Building2 className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
            Centro Educativo / Escuela
          </label>
          <input
            type="text"
            value={config.schoolName}
            onChange={(e) => onConfigChange({ schoolName: e.target.value })}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-[#004080] dark:focus:border-sky-400 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 outline-none transition-all shadow-xs"
            placeholder="e.g. Escuela Cerro Iglesia"
          />
          {/* Quick Preset Pills */}
          <div className="flex flex-wrap gap-1 pt-1">
            {PANAMA_SCHOOL_PRESETS.slice(0, 3).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onConfigChange({ schoolName: preset })}
                className="text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md transition-colors font-medium"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Teacher Name */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
            <User className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
            Docente(s) de Inglés
          </label>
          <input
            type="text"
            value={config.teacherName}
            onChange={(e) => onConfigChange({ teacherName: e.target.value })}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-[#004080] dark:focus:border-sky-400 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 outline-none transition-all shadow-xs"
            placeholder="Aníbal Castillo / English Dept"
          />
        </div>

        {/* Regional Directorate */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
            <MapPin className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
            Dirección Regional de Educación
          </label>
          <select
            value={config.region}
            onChange={(e) => onConfigChange({ region: e.target.value })}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-[#004080] dark:focus:border-sky-400 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 outline-none transition-all shadow-xs"
          >
            {PANAMA_REGIONS.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>
        </div>

        {/* Trimester */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
            <Calendar className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
            Trimestre Escolar
          </label>
          <select
            value={config.trimester}
            onChange={(e) => onConfigChange({ trimester: e.target.value as Trimester })}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-[#004080] dark:focus:border-sky-400 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 outline-none transition-all shadow-xs"
          >
            <option value="I TRIMESTRE">I TRIMESTRE</option>
            <option value="II TRIMESTRE">II TRIMESTRE</option>
            <option value="III TRIMESTRE">III TRIMESTRE</option>
          </select>
        </div>

        {/* Weekly Periods / Hours */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
              <Clock className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
              Horas / Periodos Semanales
            </label>
            <span className="text-[11px] text-[#004080] dark:text-sky-400 font-bold">
              {config.weeklyHours} × 40m ({config.weeklyHours * 40}m/sem)
            </span>
          </div>
          <input
            type="number"
            min={1}
            max={20}
            value={config.weeklyHours}
            onChange={(e) => onConfigChange({ weeklyHours: parseInt(e.target.value) || 7 })}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-[#004080] dark:focus:border-sky-400 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 outline-none transition-all font-semibold shadow-xs"
          />
          {/* Quick Preset Pills */}
          <div className="flex flex-wrap gap-1 pt-1">
            {[
              { val: 7, label: "7p × 40m (2×80m + 3×40m)" },
              { val: 5, label: "5p × 40m" },
              { val: 10, label: "10p × 40m (Bilingüe)" },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => onConfigChange({ weeklyHours: p.val })}
                className={`text-[10px] px-2 py-0.5 rounded-md transition-colors font-medium ${
                  config.weeklyHours === p.val
                    ? "bg-[#004080] text-white font-bold"
                    : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Weeks Range */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
            <Calendar className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
            Rango de Semanas
          </label>
          <input
            type="text"
            value={config.weeks}
            onChange={(e) => onConfigChange({ weeks: e.target.value })}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-[#004080] dark:focus:border-sky-400 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 outline-none transition-all shadow-xs"
            placeholder="Week 8 - Week 12"
          />
        </div>

        {/* School Year */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
            <Calendar className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
            Año Lectivo
          </label>
          <input
            type="text"
            value={config.year}
            onChange={(e) => onConfigChange({ year: e.target.value })}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-[#004080] dark:focus:border-sky-400 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 outline-none transition-all shadow-xs"
            placeholder="2026"
          />
        </div>
      </div>
    </div>
  );
};

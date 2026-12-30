import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
  LogOut,
  HardDrive,
  Cloud,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

interface AuthButtonProps {
  onOpenBackupModal?: () => void;
}

export const AuthButton: React.FC<AuthButtonProps> = ({ onOpenBackupModal }) => {
  const { user, accessToken, loading, signIn, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleSignIn = async () => {
    setErrorMsg(null);
    setSigningIn(true);
    try {
      await signIn();
      setIsOpen(false);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "No se pudo completar el inicio de sesión."
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsOpen(false);
    } catch (err) {
      console.error("Sign-out error:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-slate-400 text-xs font-semibold animate-pulse">
        <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-400 border-t-transparent animate-spin" />
        <span className="hidden sm:inline">Cargando...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative flex items-center gap-1.5" ref={menuRef}>
        {onOpenBackupModal && (
          <button
            type="button"
            onClick={onOpenBackupModal}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer whitespace-nowrap"
            title="Respaldo local (.json) y respaldo privado en Google Drive"
          >
            <HardDrive className="w-3.5 h-3.5 text-sky-200" />
            <span className="hidden md:inline">Respaldo Drive</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleSignIn}
          disabled={signingIn}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-[#1f1f1f] text-xs font-bold shadow-sm transition-all border border-slate-300 active:scale-[0.98] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          title="Sign in with Google para respaldar tus planes en Google Drive"
        >
          {signingIn ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#004080]" />
              <span>Conectando...</span>
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              <span className="hidden sm:inline">Sign in with Google</span>
            </>
          )}
        </button>

        {errorMsg && (
          <div className="absolute right-0 top-full mt-2 w-72 p-3 bg-red-950/95 border border-red-800 rounded-xl text-red-200 text-xs shadow-xl z-50">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-300">Error de conexión con Google</p>
                <p className="text-[11px] text-red-400 mt-0.5">{errorMsg}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative flex items-center gap-1.5" ref={menuRef}>
      {onOpenBackupModal && (
        <button
          type="button"
          onClick={onOpenBackupModal}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold border border-emerald-400/40 shadow-xs transition-all cursor-pointer whitespace-nowrap"
          title="Abrir respaldo en Google Drive y copias locales"
        >
          <Cloud className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Respaldo Drive</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1 pr-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-emerald-500/30 hover:border-emerald-500/50 text-slate-200 transition-all cursor-pointer shadow-xs"
        title={`Sesión activa: ${user.email}`}
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName || "Docente"}
            className="w-6 h-6 rounded-lg object-cover ring-1 ring-emerald-500/40"
          />
        ) : (
          <div className="w-6 h-6 rounded-lg bg-emerald-900/60 text-emerald-300 font-bold flex items-center justify-center text-xs">
            {user.displayName ? user.displayName.charAt(0).toUpperCase() : "D"}
          </div>
        )}
        <div className="flex items-center gap-1.5 text-xs text-left">
          <span className="font-semibold text-slate-100 max-w-[100px] truncate hidden 2xl:inline">
            {user.displayName || "Docente"}
          </span>
          <span
            className={`flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-md border whitespace-nowrap ${
              accessToken
                ? "text-emerald-400 bg-emerald-950/80 border-emerald-500/20"
                : "text-amber-300 bg-amber-950/80 border-amber-500/30"
            }`}
          >
            <Cloud className="w-3 h-3 sm:mr-0.5 shrink-0" />
            <span className="hidden sm:inline">{accessToken ? "Drive Listo" : "Reconectar"}</span>
          </span>
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-700/80 p-4 shadow-2xl text-slate-100 space-y-3 z-50">
          <div className="flex items-start gap-3 border-b border-slate-800 pb-3">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || "Docente"}
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/40"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-emerald-900/60 text-emerald-300 font-bold flex items-center justify-center text-sm">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : "D"}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-slate-100 truncate">
                {user.displayName || "Docente MEDUCA"}
              </h4>
              <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>
                  {accessToken
                    ? "Google Drive conectado (solo respaldo privado)"
                    : "Almacenamiento Local Activo • Reconecta Drive para respaldar"}
                </span>
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-300 space-y-1">
            <p className="font-semibold text-sky-300 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-sky-400" />
              Modo Local-First + Google Drive
            </p>
            <p className="text-slate-400 leading-relaxed text-[10.5px]">
              Tus datos se guardan localmente para funcionar sin internet y puedes subir o restaurar un respaldo privado en tu propio Google Drive.
            </p>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            {onOpenBackupModal && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenBackupModal();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#004080] hover:bg-[#003366] text-white text-xs font-bold transition-all cursor-pointer"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>Gestionar Respaldo en Google Drive</span>
              </button>
            )}

            {!accessToken && (
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${signingIn ? "animate-spin" : ""}`} />
                <span>Reconectar Google Drive</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-red-950/40 hover:text-red-300 text-slate-300 text-xs font-bold transition-all border border-slate-700/60 hover:border-red-900/40 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

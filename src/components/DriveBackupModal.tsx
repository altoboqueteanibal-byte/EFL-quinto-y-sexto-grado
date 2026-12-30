import React, { useEffect, useRef, useState } from "react";
import { saveAs } from "file-saver";
import {
  X,
  HardDrive,
  CloudUpload,
  CloudDownload,
  Trash2,
  Download,
  Upload,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  FileJson,
  Clock,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { GradeLevel, PlannerConfig, Scenario } from "../types";
import {
  buildLocalBackupSnapshot,
  isValidBackupSnapshot,
  MeducaBackupSnapshot,
  restoreLocalBackupSnapshot,
} from "../utils/localBackup";
import {
  deleteBackupFromDrive,
  DRIVE_BACKUP_FILENAME,
  DriveAuthExpiredError,
  DriveBackupFile,
  listDriveBackups,
  loadBackupFromDrive,
  saveBackupToDrive,
} from "../lib/driveBackup";

interface DriveBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: PlannerConfig;
  onRestoreComplete: (restored: {
    config: PlannerConfig;
    customScenarios: Record<GradeLevel, Scenario[]>;
  }) => void;
}

type PendingConfirmation =
  | {
      type: "overwrite_drive";
      file: DriveBackupFile;
    }
  | {
      type: "restore_drive";
      file: DriveBackupFile;
      snapshot: MeducaBackupSnapshot;
    }
  | {
      type: "delete_drive";
      file: DriveBackupFile;
    }
  | {
      type: "restore_local_file";
      fileName: string;
      snapshot: MeducaBackupSnapshot;
    };

function formatDateTime(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("es-PA", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function formatBytes(bytes?: number | string): string {
  const num = typeof bytes === "string" ? Number(bytes) : bytes;
  if (!num || Number.isNaN(num)) return "—";
  if (num < 1024) return `${num} B`;
  return `${(num / 1024).toFixed(1)} KB`;
}

export const DriveBackupModal: React.FC<DriveBackupModalProps> = ({
  isOpen,
  onClose,
  config,
  onRestoreComplete,
}) => {
  const { user, accessToken, signIn, invalidateToken, setSyncStatus } = useAuth();
  const [driveFiles, setDriveFiles] = useState<DriveBackupFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    kind: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmation | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const localSnapshot = isOpen ? buildLocalBackupSnapshot(config, user?.email || undefined) : null;

  const fetchDriveFiles = async (tokenToUse: string) => {
    setIsLoadingFiles(true);
    try {
      const files = await listDriveBackups(tokenToUse);
      setDriveFiles(files);
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        invalidateToken();
        setStatusMessage({
          kind: "info",
          text: "Tu acceso a Google Drive expiró. Conéctate nuevamente para continuar.",
        });
      } else {
        setStatusMessage({
          kind: "error",
          text: err instanceof Error ? err.message : "No se pudieron listar los respaldos de Drive.",
        });
      }
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setPendingConfirm(null);
      setStatusMessage(null);
      return;
    }
    if (accessToken) {
      fetchDriveFiles(accessToken);
    } else {
      setDriveFiles([]);
    }
  }, [isOpen, accessToken]);

  if (!isOpen || !localSnapshot) return null;

  const handleGoogleConnect = async () => {
    setStatusMessage(null);
    setIsBusy(true);
    try {
      await signIn();
      setStatusMessage({
        kind: "success",
        text: "Google Drive conectado correctamente.",
      });
    } catch (err) {
      setStatusMessage({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "No se pudo conectar con Google Drive. Permite las ventanas emergentes e intenta otra vez.",
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleRequestSaveToDrive = async () => {
    if (!accessToken) return;
    setStatusMessage(null);
    const existingPrimary = driveFiles.find((f) => f.name === DRIVE_BACKUP_FILENAME);
    if (existingPrimary) {
      setPendingConfirm({ type: "overwrite_drive", file: existingPrimary });
      return;
    }
    await executeSaveToDrive();
  };

  const executeSaveToDrive = async (existingFileId?: string) => {
    if (!accessToken) return;
    setIsBusy(true);
    setSyncStatus("syncing");
    setStatusMessage(null);
    try {
      const freshSnapshot = buildLocalBackupSnapshot(config, user?.email || undefined);
      await saveBackupToDrive(accessToken, freshSnapshot, existingFileId);
      setSyncStatus("connected");
      await fetchDriveFiles(accessToken);
      setStatusMessage({
        kind: "success",
        text: existingFileId
          ? `Respaldo "${DRIVE_BACKUP_FILENAME}" actualizado en tu Google Drive.`
          : `Respaldo "${DRIVE_BACKUP_FILENAME}" creado en tu Google Drive.`,
      });
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        invalidateToken();
        setStatusMessage({
          kind: "info",
          text: "La sesión de Google Drive expiró. Haz clic en Sign in with Google para volver a conectar.",
        });
      } else {
        setSyncStatus("connected");
        setStatusMessage({
          kind: "error",
          text: err instanceof Error ? err.message : "Error al guardar respaldo en Google Drive.",
        });
      }
    } finally {
      setIsBusy(false);
      setPendingConfirm(null);
    }
  };

  const handlePrepareRestoreFromDrive = async (file: DriveBackupFile) => {
    if (!accessToken) return;
    setIsBusy(true);
    setStatusMessage(null);
    try {
      const snapshot = await loadBackupFromDrive(accessToken, file.id);
      setPendingConfirm({ type: "restore_drive", file, snapshot });
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        invalidateToken();
        setStatusMessage({
          kind: "info",
          text: "La sesión de Google Drive expiró. Conecta Google Drive nuevamente.",
        });
      } else {
        setStatusMessage({
          kind: "error",
          text: err instanceof Error ? err.message : "No se pudo leer el respaldo seleccionado.",
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const executeRestoreSnapshot = (snapshot: MeducaBackupSnapshot, sourceLabel: string) => {
    const restored = restoreLocalBackupSnapshot(snapshot);
    onRestoreComplete(restored);
    setPendingConfirm(null);
    setStatusMessage({
      kind: "success",
      text: `Datos restaurados desde ${sourceLabel}. Toda tu planificación ya está cargada.`,
    });
  };

  const executeDeleteDriveFile = async (file: DriveBackupFile) => {
    if (!accessToken) return;
    setIsBusy(true);
    setStatusMessage(null);
    try {
      await deleteBackupFromDrive(accessToken, file.id);
      await fetchDriveFiles(accessToken);
      setStatusMessage({
        kind: "success",
        text: `Archivo "${file.name}" eliminado de Google Drive.`,
      });
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        invalidateToken();
      } else {
        setStatusMessage({
          kind: "error",
          text: err instanceof Error ? err.message : "No se pudo eliminar el archivo de Google Drive.",
        });
      }
    } finally {
      setIsBusy(false);
      setPendingConfirm(null);
    }
  };

  const handleDownloadLocalJson = () => {
    const snap = buildLocalBackupSnapshot(config, user?.email || undefined);
    const blob = new Blob([JSON.stringify(snap, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const stamp = new Date().toISOString().slice(0, 10);
    saveAs(blob, `MEDUCA_EFL_Backup_${stamp}.json`);
    setStatusMessage({
      kind: "success",
      text: "Archivo de respaldo .json descargado en este dispositivo.",
    });
  };

  const handleSelectLocalJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setStatusMessage(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!isValidBackupSnapshot(parsed)) {
        setStatusMessage({
          kind: "error",
          text: "El archivo elegido no es un respaldo válido del planificador MEDUCA.",
        });
        return;
      }
      setPendingConfirm({
        type: "restore_local_file",
        fileName: file.name,
        snapshot: parsed,
      });
    } catch {
      setStatusMessage({
        kind: "error",
        text: "No se pudo leer el archivo JSON seleccionado.",
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl text-slate-900 dark:text-slate-100 space-y-5 my-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-[#004080]/40 border border-blue-200 dark:border-sky-500/30 flex items-center justify-center text-[#004080] dark:text-sky-300 shrink-0">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Almacenamiento Local y Respaldo en Google Drive
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tus datos viven 100% offline en este navegador y puedes respaldarlos en tu propio Google Drive sin Firestore.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Banner */}
        {statusMessage && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs font-medium flex items-start gap-2 border ${
              statusMessage.kind === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                : statusMessage.kind === "error"
                ? "bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200"
                : "bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200"
            }`}
          >
            {statusMessage.kind === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Explicit Confirmation Overlay / Card for Mutating Operations */}
        {pendingConfirm && (
          <div className="rounded-2xl border-2 border-amber-400 dark:border-amber-500/70 bg-amber-50 dark:bg-amber-950/35 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <h4 className="font-extrabold text-amber-950 dark:text-amber-200 text-sm">
                  {pendingConfirm.type === "overwrite_drive" &&
                    `¿Sobrescribir "${pendingConfirm.file.name}" en Google Drive?`}
                  {pendingConfirm.type === "restore_drive" &&
                    `¿Restaurar datos locales desde "${pendingConfirm.file.name}"?`}
                  {pendingConfirm.type === "delete_drive" &&
                    `¿Eliminar "${pendingConfirm.file.name}" de Google Drive?`}
                  {pendingConfirm.type === "restore_local_file" &&
                    `¿Importar respaldo "${pendingConfirm.fileName}" y reemplazar datos locales?`}
                </h4>
                <p className="text-amber-900 dark:text-amber-100/90 leading-relaxed">
                  {pendingConfirm.type === "overwrite_drive" &&
                    `Se reemplazará la copia guardada en Google Drive (última modificación: ${formatDateTime(
                      pendingConfirm.file.modifiedTime
                    )}) con tus datos actuales (${localSnapshot.summary.customScenariosCount} unidades personalizadas, ${localSnapshot.summary.yearlyProgramsCount} planes anuales, ${localSnapshot.summary.editedLessonsCount} lecciones editadas).`}
                  {pendingConfirm.type === "restore_drive" &&
                    `Esta acción reemplazará la configuración y planes guardados actualmente en este dispositivo por la versión de Drive (${formatDateTime(
                      pendingConfirm.snapshot.exportedAt
                    )}: ${pendingConfirm.snapshot.summary.customScenariosCount} unidades personalizadas, ${pendingConfirm.snapshot.summary.yearlyProgramsCount} planes anuales, ${pendingConfirm.snapshot.summary.editedLessonsCount} lecciones editadas).`}
                  {pendingConfirm.type === "delete_drive" &&
                    `Se eliminará permanentemente el archivo "${pendingConfirm.file.name}" (${formatBytes(
                      pendingConfirm.file.size
                    )}) de tu Google Drive. Tus datos locales no se verán afectados.`}
                  {pendingConfirm.type === "restore_local_file" &&
                    `Se reemplazarán los datos guardados en este navegador por el respaldo del ${formatDateTime(
                      pendingConfirm.snapshot.exportedAt
                    )} (${pendingConfirm.snapshot.summary.customScenariosCount} unidades personalizadas, ${pendingConfirm.snapshot.summary.yearlyProgramsCount} planes anuales).`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setPendingConfirm(null)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  if (pendingConfirm.type === "overwrite_drive") {
                    executeSaveToDrive(pendingConfirm.file.id);
                  } else if (pendingConfirm.type === "restore_drive") {
                    executeRestoreSnapshot(pendingConfirm.snapshot, pendingConfirm.file.name);
                  } else if (pendingConfirm.type === "delete_drive") {
                    executeDeleteDriveFile(pendingConfirm.file);
                  } else if (pendingConfirm.type === "restore_local_file") {
                    executeRestoreSnapshot(pendingConfirm.snapshot, pendingConfirm.fileName);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-60 ${
                  pendingConfirm.type === "delete_drive"
                    ? "bg-red-600 hover:bg-red-500"
                    : "bg-[#004080] hover:bg-[#003366]"
                }`}
              >
                {isBusy ? "Procesando..." : "Confirmar"}
              </button>
            </div>
          </div>
        )}

        {/* Local Storage Health Summary */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Estado de Datos Locales en este Dispositivo</span>
            </div>
            <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
              Uso total: {formatBytes(localSnapshot.summary.estimatedBytes)}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            {[
              { label: "Unidades Propias", val: localSnapshot.summary.customScenariosCount },
              { label: "Planes Anuales", val: localSnapshot.summary.yearlyProgramsCount },
              { label: "Lecciones Editadas", val: localSnapshot.summary.editedLessonsCount },
              { label: "Fechas Guardadas", val: localSnapshot.summary.plannedDatesCount },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 py-2 px-2"
              >
                <div className="text-base font-black text-[#004080] dark:text-sky-400">
                  {item.val}
                </div>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          {/* Local Offline File Backup Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownloadLocalJson}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#004080] dark:text-sky-400" />
              <span>Descargar copia (.json)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Importar archivo (.json)</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleSelectLocalJsonFile}
              className="hidden"
            />
          </div>
        </div>

        {/* Google Drive Backup Panel */}
        <div className="rounded-2xl border border-blue-200 dark:border-slate-800 bg-blue-50/40 dark:bg-slate-900/40 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileJson className="w-4 h-4 text-[#004080] dark:text-sky-400" />
                <span>Respaldo Privado en Google Drive</span>
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                La app solo accede al archivo de respaldo creado por ella misma en tu Drive.
              </p>
            </div>

            {accessToken && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isLoadingFiles || isBusy}
                  onClick={() => fetchDriveFiles(accessToken)}
                  className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#004080] dark:hover:text-sky-300 transition-colors cursor-pointer disabled:opacity-50"
                  title="Actualizar lista de respaldos en Drive"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFiles ? "animate-spin" : ""}`} />
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleRequestSaveToDrive}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#004080] hover:bg-[#003366] text-white transition-colors shadow-xs cursor-pointer disabled:opacity-60"
                >
                  <CloudUpload className="w-4 h-4" />
                  <span>Guardar en Drive</span>
                </button>
              </div>
            )}
          </div>

          {!accessToken ? (
            <div className="rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-5 text-center space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                {user
                  ? `Sesión iniciada como ${user.email}. Vuelve a conectar con Google para obtener acceso temporal a Google Drive y guardar o restaurar tu respaldo.`
                  : "Conecta tu cuenta de Google para guardar tu respaldo en Google Drive y recuperarlo desde tu tablet o computadora cuando lo necesites."}
              </p>

              {/* Official Google Sign-In Button Style */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleGoogleConnect}
                  disabled={isBusy}
                  className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-[#1f1f1f] border border-[#747775] shadow-xs font-medium text-sm transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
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
                  <span>{isBusy ? "Conectando..." : "Sign in with Google"}</span>
                </button>
              </div>
            </div>
          ) : isLoadingFiles ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-12 rounded-xl bg-slate-200 dark:bg-slate-800 opacity-70" />
            </div>
          ) : driveFiles.length === 0 ? (
            <div className="rounded-xl bg-white dark:bg-slate-950/60 border border-dashed border-slate-300 dark:border-slate-700 p-4 text-center text-xs text-slate-500 dark:text-slate-400">
              Aún no hay respaldos guardados en tu Google Drive. Presiona <strong>Guardar en Drive</strong> para crear tu primera copia segura.
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {driveFiles.map((file) => (
                <div
                  key={file.id}
                  className="rounded-xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {file.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(file.modifiedTime)}
                      </span>
                      <span>•</span>
                      <span>{formatBytes(file.size)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handlePrepareRestoreFromDrive(file)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <CloudDownload className="w-3.5 h-3.5" />
                      <span>Restaurar</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setPendingConfirm({ type: "delete_drive", file })}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 dark:hover:text-red-400 transition-colors cursor-pointer disabled:opacity-50"
                      title="Eliminar respaldo de Google Drive"
                      aria-label={`Eliminar ${file.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

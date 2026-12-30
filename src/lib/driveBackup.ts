import {
  isValidBackupSnapshot,
  MeducaBackupSnapshot,
} from "../utils/localBackup";

export const DRIVE_BACKUP_FILENAME = "MEDUCA_EFL_Planner_Backup.json";
const DRIVE_FILES_ENDPOINT = "https://www.googleapis.com/drive/v3/files";
const DRIVE_UPLOAD_ENDPOINT = "https://www.googleapis.com/upload/drive/v3/files";

export interface DriveBackupFile {
  id: string;
  name: string;
  modifiedTime?: string;
  size?: string;
}

export class DriveAuthExpiredError extends Error {
  constructor(message = "La sesión de Google Drive expiró. Vuelve a conectar tu cuenta.") {
    super(message);
    this.name = "DriveAuthExpiredError";
  }
}

async function handleDriveResponse(res: Response): Promise<Response> {
  if (res.status === 401) {
    throw new DriveAuthExpiredError();
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Error de Google Drive (${res.status}): ${errText || res.statusText}`);
  }
  return res;
}

export async function listDriveBackups(accessToken: string): Promise<DriveBackupFile[]> {
  const query = encodeURIComponent("trashed = false and mimeType = 'application/json'");
  const fields = encodeURIComponent("files(id,name,modifiedTime,size)");
  const url = `${DRIVE_FILES_ENDPOINT}?q=${query}&orderBy=modifiedTime%20desc&pageSize=20&fields=${fields}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  await handleDriveResponse(res);
  const data = (await res.json()) as { files?: DriveBackupFile[] };
  return Array.isArray(data.files) ? data.files : [];
}

export async function saveBackupToDrive(
  accessToken: string,
  snapshot: MeducaBackupSnapshot,
  existingFileId?: string
): Promise<DriveBackupFile> {
  const metadata = existingFileId
    ? {
        name: DRIVE_BACKUP_FILENAME,
        mimeType: "application/json",
        description: "Respaldo privado MEDUCA EFL All-Grades Lesson Planner",
      }
    : {
        name: DRIVE_BACKUP_FILENAME,
        mimeType: "application/json",
        description: "Respaldo privado MEDUCA EFL All-Grades Lesson Planner",
        appProperties: {
          app: "meduca-efl-planner",
          version: "1",
        },
      };

  const boundary = `meduca_drive_boundary_${Date.now()}`;
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(snapshot, null, 2)}\r\n` +
    `--${boundary}--`;

  const url = existingFileId
    ? `${DRIVE_UPLOAD_ENDPOINT}/${encodeURIComponent(existingFileId)}?uploadType=multipart&fields=id,name,modifiedTime,size`
    : `${DRIVE_UPLOAD_ENDPOINT}?uploadType=multipart&fields=id,name,modifiedTime,size`;

  const res = await fetch(url, {
    method: existingFileId ? "PATCH" : "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  await handleDriveResponse(res);
  return (await res.json()) as DriveBackupFile;
}

export async function loadBackupFromDrive(
  accessToken: string,
  fileId: string
): Promise<MeducaBackupSnapshot> {
  const url = `${DRIVE_FILES_ENDPOINT}/${encodeURIComponent(fileId)}?alt=media`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  await handleDriveResponse(res);
  const parsed = await res.json();
  if (!isValidBackupSnapshot(parsed)) {
    throw new Error("El archivo seleccionado no corresponde a un respaldo válido del planificador MEDUCA.");
  }
  return parsed;
}

export async function deleteBackupFromDrive(
  accessToken: string,
  fileId: string
): Promise<void> {
  const url = `${DRIVE_FILES_ENDPOINT}/${encodeURIComponent(fileId)}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  await handleDriveResponse(res);
}

import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

// Minimum Google Workspace OAuth scopes (Google Drive backup files created by this app)
export const SCOPES = ["https://www.googleapis.com/auth/drive.file"];

// Initialize Firebase App (Auth only — Firestore removed per Local-First + Drive Backup architecture)
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
SCOPES.forEach((scope) => googleProvider.addScope(scope));
googleProvider.setCustomParameters({
  prompt: "select_account",
});

// In-memory OAuth access token cache (NEVER persisted to localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string | null) => void,
  onAuthSignedOut?: () => void
) => {
  return onAuthStateChanged(auth, (currentUser: User | null) => {
    if (currentUser) {
      if (onAuthSuccess) {
        onAuthSuccess(currentUser, cachedAccessToken);
      }
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      if (onAuthSignedOut) {
        onAuthSignedOut();
      }
    }
  });
};

export async function loginWithGoogle(): Promise<{ user: User; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("No se recibió token de acceso de Google Drive.");
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error("Google Drive Sign-In failed:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearAccessToken(): void {
  cachedAccessToken = null;
}

export async function logoutUser(): Promise<void> {
  try {
    await signOut(auth);
  } finally {
    cachedAccessToken = null;
  }
}

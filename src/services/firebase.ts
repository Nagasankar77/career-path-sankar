import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import type { AuthUserProfile } from "../types/career";

export type { AuthUserProfile };

function resolveFirebaseEnv(
  envValue: string | undefined,
  fallback: string
): string {
  const cleaned =
    typeof envValue === "string"
      ? envValue
          .trim()
          .replace(/^["'`]+|["'`,;]+$/g, "")
          .trim()
      : "";
  if (
    !cleaned ||
    cleaned.startsWith("YOUR_") ||
    cleaned.startsWith("MY_") ||
    cleaned.toLowerCase().startsWith("your-") ||
    cleaned.toLowerCase().startsWith("placeholder")
  ) {
    return fallback;
  }
  return cleaned;
}

const resolvedApiKey = resolveFirebaseEnv(
  import.meta.env.VITE_FIREBASE_API_KEY,
  "AIzaSyAB6z1HXd2fU4yrALSWwP-u4C9THK0vpgY"
);

const firebaseConfig = {
  apiKey: resolvedApiKey.startsWith("AIza")
    ? resolvedApiKey
    : "AIzaSyAB6z1HXd2fU4yrALSWwP-u4C9THK0vpgY",
  authDomain: resolveFirebaseEnv(
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    "career-path-sankar.firebaseapp.com"
  ),
  projectId: resolveFirebaseEnv(
    import.meta.env.VITE_FIREBASE_PROJECT_ID,
    "career-path-sankar"
  ),
  storageBucket: resolveFirebaseEnv(
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    "career-path-sankar.firebasestorage.app"
  ),
  messagingSenderId: resolveFirebaseEnv(
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    "176136332057"
  ),
  appId: resolveFirebaseEnv(
    import.meta.env.VITE_FIREBASE_APP_ID,
    "1:176136332057:web:e6070ef6990a63deb15b88"
  ),
  measurementId: resolveFirebaseEnv(
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
    "G-TFF5QYNRGN"
  ),
};

export const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
export const db = getFirestore(app);
export const isFirebaseConfigured = true;

export function getFirebaseErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
      ? (error as { code: string }).code.trim()
      : "";

  const message =
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string"
      ? (error as { message: string }).message.trim()
      : error instanceof Error
        ? error.message.trim()
        : "";

  if (code && message) {
    return `${code}: ${message}`;
  }
  if (message) {
    return message;
  }
  if (code) {
    return code;
  }
  return "Authentication failed. Please try again.";
}

export default app;

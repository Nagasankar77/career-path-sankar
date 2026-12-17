import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Loader2, X } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import {
  auth,
  getFirebaseErrorMessage,
  googleProvider,
  isFirebaseConfigured,
  type AuthUserProfile,
} from "../../services/firebase";

type AuthMode = "login" | "signup";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: AuthUserProfile) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function deriveDisplayName(email: string): string {
  const localPart = email.split("@")[0] ?? "Explorer";
  const cleaned = localPart.replace(/[._-]+/g, " ").trim();
  if (!cleaned) return "Explorer";
  return cleaned
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function LoginModal({
  isOpen,
  onClose,
  onAuthSuccess,
}: LoginModalProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setShowPassword(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting && !isGoogleLoading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, isGoogleLoading, onClose]);

  const handleToggleMode = () => {
    setMode((prev) => (prev === "login" ? "signup" : "login"));
    setError(null);
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsGoogleLoading(true);

    try {
      if (isFirebaseConfigured && auth && googleProvider) {
        await signInWithPopup(auth, googleProvider);
        onClose();
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 450));
      onAuthSuccess({
        uid: "demo-google-user",
        displayName: "Alex Rivera",
        email: "alex.rivera@example.com",
        photoURL: null,
        isDemo: true,
      });
      onClose();
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === "signup" && trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isFirebaseConfigured && auth) {
        if (mode === "signup") {
          const credential = await createUserWithEmailAndPassword(
            auth,
            trimmedEmail,
            password
          );
          await updateProfile(credential.user, { displayName: trimmedName });
          onAuthSuccess({
            uid: credential.user.uid,
            displayName: trimmedName,
            email: credential.user.email ?? trimmedEmail,
            photoURL: credential.user.photoURL,
            isDemo: false,
          });
        } else {
          await signInWithEmailAndPassword(auth, trimmedEmail, password);
        }
        setName("");
        setEmail("");
        setPassword("");
        onClose();
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 450));
      onAuthSuccess({
        uid: `demo-${Date.now()}`,
        displayName:
          mode === "signup" ? trimmedName : deriveDisplayName(trimmedEmail),
        email: trimmedEmail,
        photoURL: null,
        isDemo: true,
      });
      setName("");
      setEmail("");
      setPassword("");
      onClose();
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBusy = isSubmitting || isGoogleLoading;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          {/* Pure black blurred backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              if (!isBusy) onClose();
            }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Pure obsidian & white modal card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#262626] bg-[#0A0A0A] p-6 sm:p-8 text-white shadow-[0_24px_80px_rgba(0,0,0,0.9)]"
          >
            {/* Subtle neutral top hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="auth-modal-title"
                  className="text-2xl font-semibold tracking-tight text-white"
                >
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </h2>
                <p className="mt-1 text-sm text-[#A1A1AA]">
                  {mode === "login"
                    ? "Sign in to continue navigating your career path."
                    : "Start building your personalized Career Path."}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isBusy}
                aria-label="Close authentication modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#262626] bg-[#121212] text-[#A1A1AA] transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Clean white-themed Continue with Google button */}
            <div className="mt-6">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isBusy}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white px-4 py-3 text-sm font-medium text-black transition-colors duration-150 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
              >
                {isGoogleLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-black" />
                ) : (
                  <GoogleIcon />
                )}
                <span>Continue with Google</span>
              </button>
            </div>

            {/* OR Divider */}
            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#262626]" />
              <span className="text-xs font-medium tracking-widest text-[#71717A]">
                OR
              </span>
              <div className="h-px flex-1 bg-[#262626]" />
            </div>

            {/* Email & Password / Sign Up Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <AnimatePresence initial={false} mode="wait">
                {mode === "signup" && (
                  <motion.div
                    key="signup-name"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                  >
                    <label
                      htmlFor="auth-name"
                      className="block text-sm font-medium text-white"
                    >
                      Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Taylor"
                      disabled={isBusy}
                      className="mt-1.5 block w-full rounded-xl border border-[#262626] bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder:text-[#71717A] transition-colors duration-150 focus:border-white/60 focus:outline-none focus:ring-2 focus:ring-white/15 disabled:opacity-60"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-white"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={isBusy}
                  className="mt-1.5 block w-full rounded-xl border border-[#262626] bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder:text-[#71717A] transition-colors duration-150 focus:border-white/60 focus:outline-none focus:ring-2 focus:ring-white/15 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-white"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      mode === "signup" ? "new-password" : "current-password"
                    }
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === "signup"
                        ? "At least 6 characters"
                        : "Enter your password"
                    }
                    disabled={isBusy}
                    className="block w-full rounded-xl border border-[#262626] bg-[#121212] py-2.5 pl-3.5 pr-11 text-sm text-white placeholder:text-[#71717A] transition-colors duration-150 focus:border-white/60 focus:outline-none focus:ring-2 focus:ring-white/15 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#A1A1AA] transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="break-words rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-red-200"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition-colors duration-150 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{mode === "login" ? "Log in" : "Create Account"}</span>
              </button>
            </form>

            {!isFirebaseConfigured && (
              <p className="mt-4 text-center text-xs text-[#71717A]">
                Preview mode active — add Firebase keys in{" "}
                <span className="text-[#A1A1AA]">.env</span> to enable live
                authentication.
              </p>
            )}

            {/* Mode Toggle Link */}
            <div className="mt-6 border-t border-[#262626] pt-5 text-center">
              <button
                type="button"
                onClick={handleToggleMode}
                disabled={isBusy}
                className="text-sm text-[#A1A1AA] transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {mode === "login" ? (
                  <>
                    New to Career Path?{" "}
                    <span className="font-medium text-white underline-offset-4 hover:underline">
                      Create an account / Sign Up
                    </span>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <span className="font-medium text-white underline-offset-4 hover:underline">
                      Log in
                    </span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default LoginModal;

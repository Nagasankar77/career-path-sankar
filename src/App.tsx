/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { LandingPage } from "./components/landing/LandingPage";
import { LoginModal } from "./components/landing/LoginModal";
import { OnboardingFlow } from "./components/onboarding/OnboardingFlow";
import {
  auth,
  isFirebaseConfigured,
  type AuthUserProfile,
} from "./services/firebase";

export default function App() {
  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("theme-light", Boolean(user));
    return () => {
      document.documentElement.classList.remove("theme-light");
    };
  }, [user]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          displayName:
            firebaseUser.displayName ||
            firebaseUser.email?.split("@")[0] ||
            "Member",
          email: firebaseUser.email ?? "",
          photoURL: firebaseUser.photoURL,
          isDemo: false,
        });
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    if (isFirebaseConfigured && auth && user && !user.isDemo) {
      await signOut(auth);
      return;
    }
    setUser(null);
  };

  return (
    <main
      className={
        user
          ? "relative min-h-screen bg-[#FFFFFF] text-[#111827]"
          : "relative min-h-screen bg-black text-white"
      }
    >
      <AnimatePresence mode="wait">
        {user ? (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <OnboardingFlow user={user} onSignOut={handleLogout} />
          </motion.div>
        ) : (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-screen bg-black"
          >
            <LandingPage onOpenLogin={() => setIsAuthModalOpen(true)} />
          </motion.div>
        )}
      </AnimatePresence>

      <LoginModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(signedInUser) => setUser(signedInUser)}
      />
    </main>
  );
}

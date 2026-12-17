import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { analyzeCareerPath } from "../../services/geminiService";
import type {
  AnalyzeSkillGapsRequest,
  AuthUserProfile,
  CareerPathAnalysisResult,
  ManualProfileInput,
  ResumeFilePayload,
  UserProfileData,
} from "../../types/career";
import {
  formatFileSize,
  parseResumeFile,
  validateResumeFile,
} from "../../utils/fileParser";
import {
  computeProfileHash,
  loadCachedAnalysis,
  loadLocalUserProfile,
  loadRemoteUserProfile,
  saveCachedAnalysis,
  saveLocalUserProfile,
  saveRemoteUserProfile,
} from "../../utils/storage";
import {
  AnalysisProgress,
  AnalysisRetryCard,
} from "../dashboard/AnalysisProgress";
import { CareerPathDashboard } from "../dashboard/CareerPathDashboard";
import { Footer } from "../layout/Footer";
import { Navbar } from "../layout/Navbar";
import { WorkspaceShell } from "../layout/WorkspaceShell";
import { MyProfileDashboard } from "../profile/MyProfileDashboard";
import { ManualProfileForm, ProfileSetup } from "./ProfileSetup";
import { TargetJobSelector } from "./TargetJobSelector";

type OnboardingStep =
  | "select"
  | "manual"
  | "target-role"
  | "analyzing"
  | "dashboard";

interface OnboardingFlowProps {
  user: AuthUserProfile;
  onSignOut: () => void;
}

const VIEW_TRANSITION = {
  duration: 0.2,
  ease: [0.16, 1, 0.3, 1] as const,
};

export function OnboardingFlow({ user, onSignOut }: OnboardingFlowProps) {
  const [step, setStep] = useState<OnboardingStep>("select");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [sourceMethod, setSourceMethod] = useState<"resume" | "manual">(
    "resume"
  );

  // Standalone My Profile state (strictly decoupled from Career Path analysis)
  const [userProfileData, setUserProfileData] = useState<UserProfileData>(() =>
    loadLocalUserProfile(user)
  );

  // Step 1A: Resume file state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadedResume, setUploadedResume] =
    useState<ResumeFilePayload | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Step 1B: Dedicated manual form state
  const [profile, setProfile] = useState<ManualProfileInput>({
    fullName: user.displayName || "",
    education: "",
    skills: [],
    projects: "",
    experience: "",
  });
  const [skillInput, setSkillInput] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);

  // Step 2: Target Job Role
  const [targetRole, setTargetRole] = useState<string>("");

  // Step 3: Gemini 4-pillar analysis state
  const [analysisResult, setAnalysisResult] =
    useState<CareerPathAnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisDiagnosticReason, setAnalysisDiagnosticReason] = useState<
    string | null
  >(null);
  const [analyzingRoleLabel, setAnalyzingRoleLabel] = useState<string>("");
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [isAnalysisComplete, setIsAnalysisComplete] = useState(false);
  const completionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    setUserProfileData(loadLocalUserProfile(user));

    void loadRemoteUserProfile(user).then((remote) => {
      if (!active || !remote) return;
      setUserProfileData(remote);
    });

    return () => {
      active = false;
    };
  }, [user]);

  const persistUserProfile = (nextProfile: UserProfileData) => {
    const saved = saveLocalUserProfile(user.uid, nextProfile);
    setUserProfileData(saved);
    void saveRemoteUserProfile(user, saved);
  };

  const handleResumeSelection = async (file: File | null) => {
    if (!file) return;
    const validationError = validateResumeFile(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    try {
      const parsedResume = await parseResumeFile(file);
      setUploadError(null);
      setAnalysisError(null);
      setAnalysisDiagnosticReason(null);
      setUploadedResume(parsedResume);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not read selected file."
      );
    }
  };

  const handleFileInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0] ?? null;
    void handleResumeSelection(file);
    event.target.value = "";
  };

  const handleCardDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDraggingOver(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    void handleResumeSelection(file);
  };

  const handleContinueFromUpload = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation();
    if (!uploadedResume) {
      setUploadError("Please select or drop a resume file before continuing.");
      return;
    }
    setSourceMethod("resume");
    setStep("target-role");
  };

  const addSkillTag = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    const alreadyExists = profile.skills.some(
      (s) => s.toLowerCase() === cleaned.toLowerCase()
    );
    if (alreadyExists) {
      setSkillInput("");
      return;
    }
    if (profile.skills.length >= 20) {
      setManualError("You can add up to 20 key skills.");
      return;
    }
    setManualError(null);
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, cleaned] }));
    setSkillInput("");
  };

  const removeSkillTag = (skillToRemove: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleSkillKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addSkillTag(skillInput);
    } else if (
      event.key === "Backspace" &&
      skillInput === "" &&
      profile.skills.length > 0
    ) {
      removeSkillTag(profile.skills[profile.skills.length - 1]);
    }
  };

  const handleContinueFromManual = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setManualError(null);

    const finalSkills = skillInput.trim()
      ? Array.from(new Set([...profile.skills, skillInput.trim()]))
      : profile.skills;

    if (profile.fullName.trim().length < 2) {
      setManualError("Please enter your full name.");
      return;
    }
    if (profile.education.trim().length < 2) {
      setManualError("Please enter your education background.");
      return;
    }
    if (finalSkills.length === 0) {
      setManualError("Add at least one key skill before continuing.");
      return;
    }

    if (skillInput.trim()) {
      setProfile((prev) => ({ ...prev, skills: finalSkills }));
      setSkillInput("");
    }

    setAnalysisError(null);
    setSourceMethod("manual");
    setStep("target-role");
  };

  const generateCareerPath = async (
    mode: "resume" | "manual",
    roleToAnalyze: string
  ) => {
    const trimmedRole = roleToAnalyze.trim();
    if (trimmedRole.length < 2) return;

    if (mode === "resume" && !uploadedResume) {
      setAnalysisError("Please upload your resume file before starting analysis.");
      setStep("select");
      return;
    }

    const activeProfileHash = computeProfileHash(mode, uploadedResume, profile);

    setTargetRole(trimmedRole);
    setAnalyzingRoleLabel(trimmedRole);
    setIsProfileOpen(false);
    setAnalysisError(null);
    setAnalysisDiagnosticReason(null);

    const cachedAnalysis = loadCachedAnalysis(activeProfileHash, trimmedRole);
    if (cachedAnalysis) {
      setAnalysisResult(cachedAnalysis);
      setStep("dashboard");
      return;
    }

    setIsAnalysisComplete(false);
    setIsReanalyzing(true);
    setStep("analyzing");

    const payload: AnalyzeSkillGapsRequest =
      mode === "resume"
        ? {
            mode: "resume",
            targetRole: trimmedRole,
            resumeFile: uploadedResume
              ? {
                  name: uploadedResume.name,
                  mimeType: uploadedResume.mimeType,
                  ...(uploadedResume.extractedText
                    ? { extractedText: uploadedResume.extractedText }
                    : { base64Data: uploadedResume.base64Data }),
                }
              : undefined,
          }
        : {
            mode: "manual",
            targetRole: trimmedRole,
            profile,
          };

    try {
      const outcome = await analyzeCareerPath(payload);
      saveCachedAnalysis(activeProfileHash, trimmedRole, outcome.result);
      setAnalysisResult(outcome.result);
      setIsAnalysisComplete(true);
    } catch (err) {
      setAnalysisError(
        err instanceof Error
          ? err.message
          : "Unable to complete analysis. Please try again."
      );
      setAnalysisDiagnosticReason(
        err instanceof Error ? err.message : "Unexpected analysis error"
      );
      setIsAnalysisComplete(false);
      setIsReanalyzing(false);
      return;
    }

    await new Promise<void>((resolve) => {
      completionTimerRef.current = window.setTimeout(() => {
        completionTimerRef.current = null;
        resolve();
      }, 400);
    });

    setStep("dashboard");
    setIsAnalysisComplete(false);
    setIsReanalyzing(false);
  };

  const showTwoStepIndicator =
    !isProfileOpen &&
    (step === "select" || step === "manual" || step === "target-role");
  const currentStepNumber: 1 | 2 = step === "target-role" ? 2 : 1;
  const profileBackLabel =
    step === "dashboard" && analysisResult
      ? "Back to Career Dashboard"
      : step === "target-role"
        ? "Back to Target Job Selection"
        : "Back to Career Path";

  return (
    <div className="relative min-h-screen bg-[#FFFFFF] text-[#111827] flex flex-col">
      <Navbar
        isProfileOpen={isProfileOpen}
        isBusy={isReanalyzing}
        onBrandClick={() => {
          if (isReanalyzing) return;
          if (isProfileOpen) {
            setIsProfileOpen(false);
            return;
          }
          setStep("select");
        }}
        onToggleProfile={() => setIsProfileOpen((prev) => !prev)}
        onSignOut={onSignOut}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="Upload resume file"
      />

      <WorkspaceShell
        alignTop={isProfileOpen || step === "dashboard" || step === "target-role"}
        showTwoStepIndicator={showTwoStepIndicator}
        currentStepNumber={currentStepNumber}
      >
        <AnimatePresence mode="wait">
          {isProfileOpen && (
            <motion.div
              key="user-profile-dashboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={VIEW_TRANSITION}
              className="w-full flex justify-center"
            >
              <MyProfileDashboard
                user={user}
                profileData={userProfileData}
                backLabel={profileBackLabel}
                onBack={() => setIsProfileOpen(false)}
                onSaveProfile={persistUserProfile}
              />
            </motion.div>
          )}

          {!isProfileOpen && step === "select" && (
            <ProfileSetup
              uploadedResume={uploadedResume}
              uploadError={uploadError}
              isDraggingOver={isDraggingOver}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDraggingOver(false);
              }}
              onDrop={handleCardDrop}
              onBrowseResume={() => fileInputRef.current?.click()}
              onRemoveResume={() => {
                setUploadedResume(null);
                setUploadError(null);
              }}
              onContinueFromUpload={handleContinueFromUpload}
              onOpenManualForm={() => {
                setManualError(null);
                setStep("manual");
              }}
            />
          )}

          {!isProfileOpen && step === "manual" && (
            <ManualProfileForm
              profile={profile}
              skillInput={skillInput}
              manualError={manualError}
              onChangeProfile={setProfile}
              onChangeSkillInput={setSkillInput}
              onAddSkill={addSkillTag}
              onRemoveSkill={removeSkillTag}
              onSkillKeyDown={handleSkillKeyDown}
              onBack={() => {
                setManualError(null);
                setStep("select");
              }}
              onSubmit={handleContinueFromManual}
            />
          )}

          {!isProfileOpen && step === "target-role" && (
            <motion.section
              key="target-role"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={VIEW_TRANSITION}
              className="w-full max-w-[1120px] pb-12"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setStep(sourceMethod === "resume" ? "select" : "manual");
                  }}
                  className="inline-flex w-fit items-center gap-2 text-sm font-medium text-[#4B5563] transition-colors duration-150 hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] rounded-md"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                  <span>
                    {sourceMethod === "resume"
                      ? "Back to profile input"
                      : "Back to profile details"}
                  </span>
                </button>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#10B981]"
                      strokeWidth={2}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#111827]">
                        {sourceMethod === "resume" && uploadedResume
                          ? uploadedResume.name
                          : `${profile.fullName} · ${profile.education}`}
                      </p>
                      <p className="text-[11px] text-[#059669] tabular-nums">
                        {sourceMethod === "resume" && uploadedResume
                          ? `Resume ready · ${formatFileSize(uploadedResume.size)}`
                          : `Profile ready · ${profile.skills.length} skills listed`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      sourceMethod === "resume"
                        ? fileInputRef.current?.click()
                        : setStep("manual")
                    }
                    className="rounded-md border border-[#A7F3D0] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#111827] transition-colors hover:border-[#111827] whitespace-nowrap shrink-0"
                  >
                    {sourceMethod === "resume" ? "Replace" : "Edit"}
                  </button>
                </div>
              </div>

              <div className="mt-6">
                <TargetJobSelector value={targetRole} onChange={setTargetRole} />
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-[#4B5563]">
                  {targetRole.trim().length >= 2 ? (
                    <span>
                      Selected track:{" "}
                      <strong className="font-semibold text-[#111827]">
                        {targetRole.trim()}
                      </strong>
                    </span>
                  ) : (
                    <span>
                      Select any role card above or enter a custom title to
                      continue.
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setStep(sourceMethod === "resume" ? "select" : "manual")
                    }
                    className="rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#4B5563] transition-colors duration-150 hover:border-[#111827] hover:text-[#111827] whitespace-nowrap"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={
                      targetRole.trim().length < 2 ||
                      (sourceMethod === "resume" && !uploadedResume)
                    }
                    onClick={() =>
                      void generateCareerPath(sourceMethod, targetRole)
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1F2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                  >
                    <span>Generate My Career Path</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {!isProfileOpen && step === "analyzing" && !analysisError && (
            <AnalysisProgress
              key="analyzing"
              targetRole={analyzingRoleLabel}
              sourceMethod={sourceMethod}
              resumeName={uploadedResume?.name ?? null}
              isComplete={isAnalysisComplete}
            />
          )}

          {!isProfileOpen && step === "analyzing" && analysisError && (
            <AnalysisRetryCard
              key="analysis-retry"
              targetRole={analyzingRoleLabel || targetRole}
              sourceMethod={sourceMethod}
              errorMessage={analysisError}
              diagnosticReason={analysisDiagnosticReason}
              hasExistingDashboard={Boolean(analysisResult)}
              onBack={() => {
                setAnalysisError(null);
                setAnalysisDiagnosticReason(null);
                setStep(analysisResult ? "dashboard" : "target-role");
              }}
              onRetry={() =>
                void generateCareerPath(
                  sourceMethod,
                  analyzingRoleLabel || targetRole
                )
              }
            />
          )}

          {!isProfileOpen && step === "dashboard" && analysisResult && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={VIEW_TRANSITION}
              className="w-full flex justify-center"
            >
              <CareerPathDashboard
                profileHash={computeProfileHash(
                  sourceMethod,
                  uploadedResume,
                  profile
                )}
                analysis={analysisResult}
                sourceType={sourceMethod}
                sourceLabel={
                  sourceMethod === "resume" && uploadedResume
                    ? uploadedResume.name
                    : `${profile.fullName} · ${profile.education}`
                }
                isReanalyzing={isReanalyzing}
                onSwitchTargetRole={(newRole) =>
                  void generateCareerPath(sourceMethod, newRole)
                }
                onReuploadResume={() => setStep("select")}
                onEditProfile={() => setStep("manual")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </WorkspaceShell>

      <Footer />
    </div>
  );
}

export default OnboardingFlow;

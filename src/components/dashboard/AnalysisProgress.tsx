import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Compass, FileText, RefreshCw } from "lucide-react";

interface AnalysisProgressProps {
  targetRole: string;
  sourceMethod: "resume" | "manual";
  resumeName?: string | null;
  isComplete: boolean;
}

const STEP_DURATIONS_MS = [6500, 7000, 7500, 7000];

const PROGRESS_WIDTH_CLASSES = [
  "w-[16%]",
  "w-[36%]",
  "w-[56%]",
  "w-[76%]",
  "w-[92%]",
  "w-full",
] as const;

export function AnalysisProgress({
  targetRole,
  sourceMethod,
  resumeName,
  isComplete,
}: AnalysisProgressProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const steps = [
    sourceMethod === "resume"
      ? "Reading & extracting skills from your resume"
      : "Reading & extracting skills from your profile",
    "Mapping your projects and academic background",
    `Benchmarking against ${targetRole || "target role"} industry standards`,
    "Identifying critical skill gaps & readiness score",
    "Building your personalized roadmap, courses & job matches",
  ];

  useEffect(() => {
    if (isComplete || activeIndex >= steps.length - 1) {
      return;
    }

    const delay = STEP_DURATIONS_MS[activeIndex] ?? 7000;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isComplete, steps.length]);

  const progressIndex = isComplete ? 5 : activeIndex;
  const progressWidthClass = PROGRESS_WIDTH_CLASSES[progressIndex] ?? "w-full";

  return (
    <motion.section
      key="analyzing"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      aria-live="polite"
      className="w-full max-w-[520px] rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-7 sm:p-8 shadow-[0_12px_32px_rgba(17,24,39,0.06)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#111827] leading-snug">
            Analyzing your career profile...
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
            Tailoring your skill audit and roadmap for{" "}
            <span className="font-semibold text-[#111827]">{targetRole}</span>.
          </p>
        </div>

        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#111827] text-white"
        >
          <Compass className="h-4.5 w-4.5" strokeWidth={1.75} />
        </span>
      </div>

      {sourceMethod === "resume" && resumeName && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#93C5FD] bg-[#EFF6FF] px-3 py-1 text-xs font-medium text-[#111827]">
          <FileText className="h-3.5 w-3.5 text-[#2563EB]" strokeWidth={1.75} />
          <span className="max-w-[280px] truncate">{resumeName}</span>
        </div>
      )}

      <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            isComplete ? "bg-[#10B981]" : "bg-[#111827]"
          } ${progressWidthClass}`}
        />
      </div>

      <ol className="mt-6 space-y-2">
        {steps.map((label, index) => {
          const isStepCompleted = isComplete || index < activeIndex;
          const isStepActive = !isComplete && index === activeIndex;

          return (
            <li
              key={label}
              className={`flex items-center gap-3.5 rounded-xl px-3.5 py-3 transition-colors duration-300 ${
                isStepActive
                  ? "border border-[#E5E7EB] bg-[#F9FAFB]"
                  : "border border-transparent bg-transparent"
              }`}
            >
              <div className="relative flex h-6 w-6 shrink-0 items-center justify-center">
                {isStepCompleted ? (
                  <motion.span
                    key={`done-${index}`}
                    initial={{ scale: 0.72, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-[#10B981] text-white"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                      className="h-3.5 w-3.5"
                    >
                      <motion.path
                        d="M3.5 8.5L6.5 11.5L12.5 4.75"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.26, ease: "easeOut" }}
                      />
                    </svg>
                  </motion.span>
                ) : isStepActive ? (
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 rounded-full border-2 border-[#E5E7EB] border-t-[#111827] animate-spin"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 rounded-full border-[1.5px] border-[#D1D5DB] bg-[#FFFFFF]"
                  />
                )}
              </div>

              <span
                className={`text-sm leading-snug transition-colors duration-300 ${
                  isStepActive
                    ? "font-semibold text-[#111827]"
                    : isStepCompleted
                      ? "font-medium text-[#111827]"
                      : "font-normal text-[#6B7280]"
                }`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs text-[#6B7280]">
        <span>
          {isComplete
            ? "Analysis complete — opening your dashboard"
            : "This typically takes 30–60 seconds"}
        </span>
        <span className="font-semibold tabular-nums text-[#111827]">
          {isComplete ? "5 / 5" : `${activeIndex + 1} / 5`}
        </span>
      </div>
    </motion.section>
  );
}

interface AnalysisRetryCardProps {
  targetRole: string;
  sourceMethod: "resume" | "manual";
  errorMessage: string;
  diagnosticReason: string | null;
  hasExistingDashboard: boolean;
  onBack: () => void;
  onRetry: () => void;
}

export function AnalysisRetryCard({
  targetRole,
  sourceMethod,
  errorMessage,
  diagnosticReason,
  hasExistingDashboard,
  onBack,
  onRetry,
}: AnalysisRetryCardProps) {
  return (
    <motion.section
      key="analysis-retry"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      role="alert"
      className="w-full max-w-[540px] rounded-2xl border border-[#FCD34D] bg-[#FFFFFF] p-7 sm:p-8 shadow-sm"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FCD34D] bg-[#FFFBEB] text-[#D97706]">
          <AlertCircle className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
            Analysis paused for {targetRole}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
            {errorMessage}
          </p>
          {diagnosticReason && (
            <p className="mt-2.5 inline-flex items-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-1 font-mono text-[11px] font-medium text-[#374151]">
              Reason: {diagnosticReason}
            </p>
          )}
          <p className="mt-2.5 text-xs text-[#6B7280]">
            We won&apos;t substitute generic placeholder results—retry so we can
            evaluate your actual{" "}
            {sourceMethod === "resume" ? "resume" : "profile details"}.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#E5E7EB] pt-5 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#4B5563] transition-colors duration-150 hover:border-[#111827] hover:text-[#111827] whitespace-nowrap"
        >
          {hasExistingDashboard ? "Back to Dashboard" : "Change Target Job"}
        </button>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#111827] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1F2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] whitespace-nowrap"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
          <span>Retry AI Analysis</span>
        </button>
      </div>
    </motion.section>
  );
}

export default AnalysisProgress;

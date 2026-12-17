import { ArrowRight, Check, Lightbulb } from "lucide-react";
import type {
  CareerPathAnalysisResult,
  SkillGapLevelTag,
} from "../../types/career";

interface SkillGapViewProps {
  analysis: CareerPathAnalysisResult;
  onNextRoadmap: () => void;
}

function getSkillGapAccent(levelTag: SkillGapLevelTag) {
  if (levelTag === "Core Focus") {
    return {
      badge: "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]",
      footerBg: "bg-[#FFF1F2] border-[#FECDD3]",
      icon: "text-[#E11D48]",
    };
  }
  if (levelTag === "Quick Win") {
    return {
      badge: "border-[#FCD34D] bg-[#FFFBEB] text-[#B45309]",
      footerBg: "bg-[#FFFBEB] border-[#FDE68A]",
      icon: "text-[#D97706]",
    };
  }
  return {
    badge: "border-[#C7D2FE] bg-[#EEF2FF] text-[#4338CA]",
    footerBg: "bg-[#EEF2FF] border-[#C7D2FE]",
    icon: "text-[#4F46E5]",
  };
}

export function SkillGapView({
  analysis,
  onNextRoadmap,
}: SkillGapViewProps) {
  const clampedScore = Math.max(0, Math.min(100, analysis.readinessScore));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (clampedScore / 100) * circumference;

  return (
    <div className="space-y-7">
      {/* Top Compact Overview Bar */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-6 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold tracking-tight text-[#111827]">
              {analysis.targetRole}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-[#4B5563]">
              {analysis.summary}
            </p>
          </div>

          {/* Clean Readiness Score Ring + Pill */}
          <div className="flex shrink-0 items-center gap-4 sm:border-l sm:border-[#E5E7EB] sm:pl-6">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <svg
                className="h-20 w-20 -rotate-90"
                viewBox="0 0 80 80"
                aria-hidden="true"
              >
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="6"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <span className="absolute text-base font-bold text-[#111827] tabular-nums">
                {clampedScore}%
              </span>
            </div>

            <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#065F46] whitespace-nowrap">
              {clampedScore}% Ready
            </span>
          </div>
        </div>
      </div>

      {/* Section 1: What You Already Have (Bright Mint Green #ECFDF5 Card) */}
      <section
        aria-label="Your Current Strengths"
        className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-6 sm:p-7"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#10B981] text-white">
            <Check className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <h2 className="text-base font-semibold tracking-tight text-[#111827]">
            Your Current Strengths
          </h2>
        </div>

        {analysis.strengths.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2.5">
            {analysis.strengths.map((strength) => (
              <span
                key={strength}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#FFFFFF] px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold text-[#111827]"
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-white">
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
                <span>{strength}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#4B5563]">
            You have a fresh slate to build core skills step by step.
          </p>
        )}
      </section>

      {/* Section 2: Focus Areas to Level Up (Light Gray Cards + Coral/Amber/Indigo Priority Accents) */}
      <section aria-label="Recommended Skills to Build Next">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
            Recommended Skills to Build Next
          </h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Focus on these 4–5 key areas one step at a time.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {analysis.skillGaps.map((gap) => {
            const accent = getSkillGapAccent(gap.levelTag);
            return (
              <article
                key={`${gap.skill}-${gap.levelTag}`}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB]"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[15px] font-bold tracking-tight text-[#111827] leading-snug">
                      {gap.skill}
                    </h3>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${accent.badge}`}
                    >
                      {gap.levelTag}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563]">
                    {gap.whatToLearn}
                  </p>
                </div>

                <div
                  className={`flex items-start gap-2.5 border-t px-5 py-3.5 ${accent.footerBg}`}
                >
                  <Lightbulb
                    className={`mt-0.5 h-4 w-4 shrink-0 ${accent.icon}`}
                    strokeWidth={2}
                  />
                  <p className="text-xs sm:text-[13px] font-medium leading-snug text-[#111827]">
                    {gap.howToImprove}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onNextRoadmap}
          className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1F2937] whitespace-nowrap"
        >
          <span>Next: Personalized Roadmap</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}

export default SkillGapView;

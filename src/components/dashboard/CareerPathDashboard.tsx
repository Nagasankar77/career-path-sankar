import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  FileText,
  FileUp,
  GraduationCap,
  Map,
  PenLine,
  RefreshCw,
  SlidersHorizontal,
  Target,
  X,
} from "lucide-react";
import { ensureMinimumCoursesAndJobs } from "../../data/careerCatalog";
import { fetchLiveCoursesAndJobs as requestLiveCoursesAndJobs } from "../../services/geminiService";
import type {
  CareerPathAnalysisResult,
  GroundingSource,
  JobOpportunity,
  LiveCoursesAndJobsPayload,
  RecommendedCourse,
} from "../../types/career";
import {
  getIsoWeekKey,
  loadCachedLiveCoursesAndJobs,
  saveCachedLiveCoursesAndJobs,
} from "../../utils/storage";
import { TargetJobSelector } from "../onboarding/TargetJobSelector";
import { PersonalizedRoadmap } from "./PersonalizedRoadmap";
import { RecommendedCourses } from "./RecommendedCourses";
import { RelevantJobs } from "./RelevantJobs";
import { SkillGapView } from "./SkillGapView";

type DashboardTab = "gaps" | "roadmap" | "courses" | "jobs";

interface CareerPathDashboardProps {
  profileHash: string;
  analysis: CareerPathAnalysisResult;
  sourceLabel: string;
  sourceType: "resume" | "manual";
  onSwitchTargetRole: (newRole: string) => void;
  onReuploadResume: () => void;
  onEditProfile: () => void;
  isReanalyzing: boolean;
}

const TAB_TRANSITION = {
  duration: 0.18,
  ease: [0.16, 1, 0.3, 1] as const,
};

export function CareerPathDashboard({
  profileHash,
  analysis,
  sourceLabel,
  sourceType,
  onSwitchTargetRole,
  onReuploadResume,
  onEditProfile,
  isReanalyzing,
}: CareerPathDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>("gaps");
  const [isRoleDrawerOpen, setIsRoleDrawerOpen] = useState(false);
  const [draftRole, setDraftRole] = useState(analysis.targetRole);

  const [liveCourses, setLiveCourses] = useState<RecommendedCourse[]>(
    analysis.recommendedCourses
  );
  const [liveJobs, setLiveJobs] = useState<JobOpportunity[]>(
    analysis.jobOpportunities
  );
  const [liveSources, setLiveSources] = useState<GroundingSource[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isSyncingLive, setIsSyncingLive] = useState(false);
  const liveAbortRef = useRef<AbortController | null>(null);

  const refreshLiveCoursesAndJobs = useCallback(async () => {
    liveAbortRef.current?.abort();
    const controller = new AbortController();
    liveAbortRef.current = controller;
    setIsSyncingLive(true);

    try {
      const fresh = await requestLiveCoursesAndJobs(
        {
          targetRole: analysis.targetRole,
          strengths: analysis.strengths,
          skillGaps: analysis.skillGaps.map((g) => ({
            skill: g.skill,
            whatToLearn: g.whatToLearn,
          })),
        },
        controller.signal
      );

      if (fresh) {
        if (fresh.recommendedCourses.length > 0) {
          setLiveCourses(fresh.recommendedCourses);
        }
        if (fresh.jobOpportunities.length > 0) {
          setLiveJobs(fresh.jobOpportunities);
        }
        setLiveSources(fresh.sources ?? []);
        setLastUpdated(fresh.lastUpdated);
        saveCachedLiveCoursesAndJobs(profileHash, analysis.targetRole, fresh);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
    } finally {
      if (liveAbortRef.current === controller) {
        setIsSyncingLive(false);
      }
    }
  }, [profileHash, analysis.targetRole, analysis.strengths, analysis.skillGaps]);

  useEffect(() => {
    setLiveCourses(analysis.recommendedCourses);
    setLiveJobs(analysis.jobOpportunities);
    setLiveSources([]);

    const weekKey = getIsoWeekKey();
    const cached = loadCachedLiveCoursesAndJobs(
      profileHash,
      analysis.targetRole,
      weekKey
    );

    if (cached) {
      if (cached.recommendedCourses.length > 0) {
        setLiveCourses(cached.recommendedCourses);
      }
      if (cached.jobOpportunities.length > 0) {
        setLiveJobs(cached.jobOpportunities);
      }
      setLiveSources(cached.sources ?? []);
      setLastUpdated(cached.lastUpdated);
      return;
    }

    const nowIso = new Date().toISOString();
    const seeded: LiveCoursesAndJobsPayload = {
      targetRole: analysis.targetRole,
      weekKey,
      lastUpdated: nowIso,
      groundedWithSearch: false,
      recommendedCourses: analysis.recommendedCourses,
      jobOpportunities: analysis.jobOpportunities,
      sources: [],
    };
    setLastUpdated(nowIso);
    saveCachedLiveCoursesAndJobs(profileHash, analysis.targetRole, seeded);

    return () => {
      liveAbortRef.current?.abort();
    };
  }, [
    profileHash,
    analysis.targetRole,
    analysis.recommendedCourses,
    analysis.jobOpportunities,
  ]);

  const handleRunNewRole = () => {
    const trimmed = draftRole.trim();
    if (trimmed.length < 2) return;
    setIsRoleDrawerOpen(false);
    onSwitchTargetRole(trimmed);
  };

  const clampedScore = Math.max(0, Math.min(100, analysis.readinessScore));
  const roadmapTaskCount = analysis.roadmapSchedule.weeks.reduce(
    (sum, week) => sum + week.days.length,
    0
  );

  const enrichedLive = useMemo(
    () =>
      ensureMinimumCoursesAndJobs({
        targetRole: analysis.targetRole,
        courses: liveCourses,
        jobs: liveJobs,
        strengths: analysis.strengths,
        skillGaps: analysis.skillGaps,
      }),
    [
      analysis.targetRole,
      analysis.strengths,
      analysis.skillGaps,
      liveCourses,
      liveJobs,
    ]
  );

  const tabs: Array<{
    id: DashboardTab;
    label: string;
    count: number;
    icon: typeof Target;
  }> = [
    {
      id: "gaps",
      label: "Skill Gap Analysis",
      count: analysis.skillGaps.length,
      icon: Target,
    },
    {
      id: "roadmap",
      label: "Personalized Roadmap",
      count: roadmapTaskCount || analysis.roadmapSchedule.weeks.length,
      icon: Map,
    },
    {
      id: "courses",
      label: "Recommended Courses",
      count: enrichedLive.recommendedCourses.length,
      icon: GraduationCap,
    },
    {
      id: "jobs",
      label: "Relevant Job Opportunities",
      count: enrichedLive.jobOpportunities.length,
      icon: Briefcase,
    },
  ];

  return (
    <div className="w-full max-w-[1040px] space-y-7 pb-16">
      <section
        aria-label="Dashboard Header"
        className="rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#FFFFFF] px-3 py-1 font-medium text-[#111827]">
                <Compass
                  className="h-3.5 w-3.5 text-[#111827]"
                  strokeWidth={1.75}
                />
                <span>Career Path Plan</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 font-semibold text-[#065F46] tabular-nums">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#10B981]"
                  strokeWidth={2}
                />
                <span>{clampedScore}% Readiness</span>
              </span>

              <span className="inline-flex items-center gap-1.5 text-[#4B5563] min-w-0">
                {sourceType === "resume" ? (
                  <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                ) : (
                  <PenLine className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                )}
                <span className="max-w-[220px] truncate">{sourceLabel}</span>
              </span>
            </div>

            <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-[#111827]">
              {analysis.targetRole}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={isReanalyzing}
              onClick={() => {
                setDraftRole(analysis.targetRole);
                setIsRoleDrawerOpen((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] whitespace-nowrap ${
                isRoleDrawerOpen
                  ? "border-[#111827] bg-[#111827] text-white"
                  : "border-[#E5E7EB] bg-[#FFFFFF] text-[#111827] hover:border-[#111827]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Switch Target Role</span>
            </button>

            <button
              type="button"
              disabled={isReanalyzing}
              onClick={
                sourceType === "resume" ? onReuploadResume : onEditProfile
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#4B5563] transition-colors duration-150 hover:border-[#111827] hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] whitespace-nowrap"
            >
              {sourceType === "resume" ? (
                <>
                  <FileUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Re-upload Resume</span>
                </>
              ) : (
                <>
                  <PenLine className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Edit Profile</span>
                </>
              )}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {isRoleDrawerOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={TAB_TRANSITION}
              className="mt-6 border-t border-[#E5E7EB] pt-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <TargetJobSelector
                    value={draftRole}
                    onChange={setDraftRole}
                    heading="Switch target job role"
                    helperText="Generate a fresh 4-pillar career plan using your existing resume or profile."
                    disabled={isReanalyzing}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setIsRoleDrawerOpen(false)}
                  aria-label="Close role switcher"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-[#4B5563] transition-colors hover:border-[#111827] hover:text-[#111827]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRoleDrawerOpen(false)}
                  className="rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={draftRole.trim().length < 2 || isReanalyzing}
                  onClick={handleRunNewRole}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1F2937] disabled:opacity-45 whitespace-nowrap"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Generate My Career Path</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          role="tablist"
          aria-label="Career Path sections"
          className="mt-7 flex gap-2 overflow-x-auto border-t border-[#E5E7EB] pt-4"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] whitespace-nowrap shrink-0 ${
                  isActive
                    ? "border-[#111827] bg-[#111827] text-white"
                    : "border-[#E5E7EB] bg-[#FFFFFF] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[#F3F4F6] text-[#4B5563]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <AnimatePresence mode="wait">
        {activeTab === "gaps" && (
          <motion.div
            key="tab-gaps"
            role="tabpanel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={TAB_TRANSITION}
          >
            <SkillGapView
              analysis={analysis}
              onNextRoadmap={() => setActiveTab("roadmap")}
            />
          </motion.div>
        )}

        {activeTab === "roadmap" && (
          <motion.div
            key="tab-roadmap"
            role="tabpanel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={TAB_TRANSITION}
            className="space-y-6"
          >
            <PersonalizedRoadmap
              profileHash={profileHash}
              targetRole={analysis.targetRole}
              strengths={analysis.strengths}
              skillGaps={analysis.skillGaps}
              initialSchedule={analysis.roadmapSchedule}
            />

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setActiveTab("gaps")}
                className="rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
              >
                Back to Skill Gaps
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("courses")}
                className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1F2937] whitespace-nowrap"
              >
                <span>Next: Recommended Courses</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === "courses" && (
          <motion.div
            key="tab-courses"
            role="tabpanel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={TAB_TRANSITION}
            className="space-y-6"
          >
            <RecommendedCourses
              targetRole={analysis.targetRole}
              courses={enrichedLive.recommendedCourses}
              strengths={analysis.strengths}
              skillGaps={analysis.skillGaps}
              sources={liveSources}
              lastUpdated={lastUpdated}
              isSyncing={isSyncingLive}
              onRefreshNow={() => void refreshLiveCoursesAndJobs()}
            />

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setActiveTab("roadmap")}
                className="rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
              >
                Back to Roadmap
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("jobs")}
                className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1F2937] whitespace-nowrap"
              >
                <span>Next: Relevant Job Opportunities</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === "jobs" && (
          <motion.div
            key="tab-jobs"
            role="tabpanel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={TAB_TRANSITION}
            className="space-y-6"
          >
            <RelevantJobs
              targetRole={analysis.targetRole}
              jobs={enrichedLive.jobOpportunities}
              strengths={analysis.strengths}
              skillGaps={analysis.skillGaps}
              sources={liveSources}
              lastUpdated={lastUpdated}
              isSyncing={isSyncingLive}
              onRefreshNow={() => void refreshLiveCoursesAndJobs()}
            />

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setActiveTab("courses")}
                className="rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
              >
                Back to Courses
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("gaps")}
                className="rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937]"
              >
                Return to Overview
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CareerPathDashboard;

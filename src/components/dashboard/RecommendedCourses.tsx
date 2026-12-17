import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Award,
  Clock,
  ExternalLink,
  Gift,
  Globe,
  RefreshCw,
} from "lucide-react";
import { ensureMinimumCoursesAndJobs } from "../../data/careerCatalog";
import {
  formatLastUpdatedDate,
  resolveCourseLink,
} from "../../data/trustedPlatforms";
import type {
  GroundingSource,
  RecommendedCourse,
  SkillGapItem,
} from "../../types/career";

type CourseFilter = "all" | "free" | "paid";

function CourseCard({ course }: { course: RecommendedCourse }) {
  const isFree = course.pricingType === "FREE";

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(17,24,39,0.06)] ${
        isFree
          ? "border-[#A7F3D0] bg-[#ECFDF5] hover:border-[#10B981]"
          : "border-[#FDE68A] bg-[#FFFBEB] hover:border-[#D97706]"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md border border-black/10 bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#111827] whitespace-nowrap">
            {course.platform}
          </span>

          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide whitespace-nowrap ${
              isFree
                ? "border-[#10B981] bg-[#10B981] text-white"
                : "border-[#D97706] bg-[#D97706] text-white"
            }`}
          >
            {isFree ? "FREE" : "PAID"}
          </span>
        </div>

        <h3 className="mt-3 text-[15px] font-bold tracking-tight text-[#111827] leading-snug">
          {course.title}
        </h3>

        {course.skillsCovered.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {course.skillsCovered.slice(0, 2).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center rounded-md border border-black/10 bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium text-[#111827]"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        className={`mt-5 flex items-center justify-between gap-3 border-t pt-3.5 ${
          isFree ? "border-[#A7F3D0]/80" : "border-[#FDE68A]/90"
        }`}
      >
        <span className="inline-flex items-center gap-1.5 text-xs text-[#4B5563]">
          <Clock
            className="h-3.5 w-3.5 shrink-0 text-[#4B5563]"
            strokeWidth={1.75}
          />
          <span>
            {course.duration} · {course.difficulty}
          </span>
        </span>

        <a
          href={resolveCourseLink(course)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] whitespace-nowrap"
        >
          <span>Open Course</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
        </a>
      </div>
    </article>
  );
}

interface RecommendedCoursesProps {
  targetRole: string;
  courses: RecommendedCourse[];
  strengths?: string[];
  skillGaps?: SkillGapItem[];
  sources: GroundingSource[];
  lastUpdated: string | null;
  isSyncing: boolean;
  onRefreshNow: () => void;
}

export function RecommendedCourses({
  targetRole,
  courses,
  strengths,
  skillGaps,
  sources,
  lastUpdated,
  isSyncing,
  onRefreshNow,
}: RecommendedCoursesProps) {
  const [filter, setFilter] = useState<CourseFilter>("all");

  const enrichedCourses = useMemo(
    () =>
      ensureMinimumCoursesAndJobs({
        targetRole,
        courses,
        jobs: [],
        strengths,
        skillGaps,
      }).recommendedCourses,
    [targetRole, courses, strengths, skillGaps]
  );

  const freeCourses = enrichedCourses.filter((c) => c.pricingType === "FREE");
  const paidCourses = enrichedCourses.filter((c) => c.pricingType === "PAID");
  const updatedLabel = formatLastUpdatedDate(lastUpdated);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#111827]">
              Recommended Courses for {targetRole}
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Direct, instant-opening courses from trusted platforms—curated
              into free tracks and top certifications.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#065F46] whitespace-nowrap">
              Updated Weekly · Live Sync
              {updatedLabel ? ` (${updatedLabel})` : ""}
            </span>

            <button
              type="button"
              disabled={isSyncing}
              onClick={onRefreshNow}
              title="Refresh courses and jobs now"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#111827] disabled:opacity-55 whitespace-nowrap"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
                strokeWidth={1.75}
              />
              <span>{isSyncing ? "Syncing..." : "Refresh Now"}</span>
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter courses by price"
          className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-4"
        >
          <button
            type="button"
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === "all"
                ? "border-[#111827] bg-[#111827] text-white"
                : "border-[#E5E7EB] bg-[#FFFFFF] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
            }`}
          >
            <span>All</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                filter === "all"
                  ? "bg-white/20 text-white"
                  : "bg-[#F3F4F6] text-[#4B5563]"
              }`}
            >
              {enrichedCourses.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter("free")}
            aria-pressed={filter === "free"}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === "free"
                ? "border-[#111827] bg-[#111827] text-white"
                : "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] hover:border-[#10B981]"
            }`}
          >
            <Gift className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Free Only</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                filter === "free"
                  ? "bg-white/20 text-white"
                  : "bg-[#FFFFFF] text-[#065F46]"
              }`}
            >
              {freeCourses.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter("paid")}
            aria-pressed={filter === "paid"}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === "paid"
                ? "border-[#111827] bg-[#111827] text-white"
                : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:border-[#D97706]"
            }`}
          >
            <Award className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Paid Only</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                filter === "paid"
                  ? "bg-white/20 text-white"
                  : "bg-[#FFFFFF] text-[#92400E]"
              }`}
            >
              {paidCourses.length}
            </span>
          </button>
        </div>
      </div>

      <div
        className={`transition-opacity duration-200 ${
          isSyncing ? "opacity-60" : "opacity-100"
        }`}
      >
        {filter === "all" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
            <section aria-label="Free Courses" className="space-y-3.5">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#10B981] text-white">
                    <Gift className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                  <h3 className="text-sm font-bold tracking-tight text-[#111827]">
                    Free Courses
                  </h3>
                </div>
                <span className="rounded-full bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-semibold text-[#065F46] tabular-nums">
                  {freeCourses.length} curated
                </span>
              </div>

              <div className="space-y-3.5">
                {freeCourses.map((course) => (
                  <CourseCard
                    key={`free-${course.title}-${course.platform}`}
                    course={course}
                  />
                ))}
              </div>
            </section>

            <section
              aria-label="Paid Courses and Certifications"
              className="space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D97706] text-white">
                    <Award className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                  <h3 className="text-sm font-bold tracking-tight text-[#111827]">
                    Paid Courses &amp; Certifications
                  </h3>
                </div>
                <span className="rounded-full bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-semibold text-[#92400E] tabular-nums">
                  {paidCourses.length} curated
                </span>
              </div>

              <div className="space-y-3.5">
                {paidCourses.map((course) => (
                  <CourseCard
                    key={`paid-${course.title}-${course.platform}`}
                    course={course}
                  />
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 items-stretch">
            {(filter === "free" ? freeCourses : paidCourses).map((course) => (
              <CourseCard
                key={`${filter}-${course.title}-${course.platform}`}
                course={course}
              />
            ))}
          </div>
        )}
      </div>

      {sources.length > 0 && (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
            <Globe
              className="h-3.5 w-3.5 shrink-0 text-[#111827]"
              strokeWidth={1.75}
            />
            <span className="font-semibold text-[#111827]">
              Live web sources:
            </span>
            {sources.map((src) => (
              <a
                key={src.uri}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
              >
                <span className="max-w-[180px] truncate">{src.title}</span>
                <ExternalLink className="h-2.5 w-2.5 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default RecommendedCourses;

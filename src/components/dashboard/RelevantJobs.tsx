import { useMemo, useState } from "react";
import {
  Building2,
  Check,
  ExternalLink,
  Globe,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { ensureMinimumCoursesAndJobs } from "../../data/careerCatalog";
import {
  buildJobPortalUrls,
  formatLastUpdatedDate,
} from "../../data/trustedPlatforms";
import type {
  GroundingSource,
  JobOpportunity,
  SkillGapItem,
} from "../../types/career";

type JobFilter = "all" | "entry" | "fulltime";

const JOB_CARD_TONES = [
  {
    surface: "border-[#BAE6FD] bg-[#F0F9FF] hover:border-[#0284C7]",
    divider: "border-[#BAE6FD]/70",
  },
  {
    surface: "border-[#C7D2FE] bg-[#EEF2FF] hover:border-[#4F46E5]",
    divider: "border-[#C7D2FE]/70",
  },
  {
    surface: "border-[#A7F3D0] bg-[#ECFDF5] hover:border-[#10B981]",
    divider: "border-[#A7F3D0]/70",
  },
  {
    surface: "border-[#FED7AA] bg-[#FFF7ED] hover:border-[#EA580C]",
    divider: "border-[#FED7AA]/70",
  },
] as const;

interface RelevantJobsProps {
  targetRole: string;
  jobs: JobOpportunity[];
  strengths?: string[];
  skillGaps?: SkillGapItem[];
  sources: GroundingSource[];
  lastUpdated: string | null;
  isSyncing: boolean;
  onRefreshNow: () => void;
}

export function RelevantJobs({
  targetRole,
  jobs,
  strengths,
  skillGaps,
  sources,
  lastUpdated,
  isSyncing,
  onRefreshNow,
}: RelevantJobsProps) {
  const [filter, setFilter] = useState<JobFilter>("all");

  const enrichedJobs = useMemo(
    () =>
      ensureMinimumCoursesAndJobs({
        targetRole,
        courses: [],
        jobs,
        strengths,
        skillGaps,
      }).jobOpportunities,
    [targetRole, jobs, strengths, skillGaps]
  );

  const entryJobs = enrichedJobs.filter((j) => j.category === "entry");
  const fullTimeJobs = enrichedJobs.filter((j) => j.category === "fulltime");
  const visibleJobs =
    filter === "entry"
      ? entryJobs
      : filter === "fulltime"
        ? fullTimeJobs
        : enrichedJobs;
  const updatedLabel = formatLastUpdatedDate(lastUpdated);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-semibold tracking-tight text-[#111827]">
                Live Job Matches &amp; Opportunities
              </h2>
              <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46] whitespace-nowrap">
                Refreshed Weekly{updatedLabel ? ` · ${updatedLabel}` : ""}
              </span>
            </div>
            <p className="mt-1 text-sm text-[#4B5563]">
              Resume-matched roles for{" "}
              <span className="font-semibold text-[#111827]">{targetRole}</span>{" "}
              with instant direct search links on LinkedIn, Naukri, and
              Wellfound.
            </p>
          </div>

          <button
            type="button"
            disabled={isSyncing}
            onClick={onRefreshNow}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#111827] disabled:opacity-55 whitespace-nowrap"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
              strokeWidth={1.75}
            />
            <span>{isSyncing ? "Syncing..." : "Refresh Now"}</span>
          </button>
        </div>

        <div
          role="group"
          aria-label="Filter jobs by experience level"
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
            <span>All Roles</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                filter === "all"
                  ? "bg-white/20 text-white"
                  : "bg-[#F3F4F6] text-[#4B5563]"
              }`}
            >
              {enrichedJobs.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter("entry")}
            aria-pressed={filter === "entry"}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === "entry"
                ? "border-[#111827] bg-[#111827] text-white"
                : "border-[#E5E7EB] bg-[#FFFFFF] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
            }`}
          >
            <span>Internships &amp; Entry-Level</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                filter === "entry"
                  ? "bg-white/20 text-white"
                  : "bg-[#F3F4F6] text-[#4B5563]"
              }`}
            >
              {entryJobs.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter("fulltime")}
            aria-pressed={filter === "fulltime"}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === "fulltime"
                ? "border-[#111827] bg-[#111827] text-white"
                : "border-[#E5E7EB] bg-[#FFFFFF] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
            }`}
          >
            <span>Full-Time Roles</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                filter === "fulltime"
                  ? "bg-white/20 text-white"
                  : "bg-[#F3F4F6] text-[#4B5563]"
              }`}
            >
              {fullTimeJobs.length}
            </span>
          </button>
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-5 md:grid-cols-2 items-stretch transition-opacity duration-200 ${
          isSyncing ? "opacity-60" : "opacity-100"
        }`}
      >
        {visibleJobs.map((job, idx) => {
          const portals = buildJobPortalUrls(job.roleTitle);
          const tone = JOB_CARD_TONES[idx % JOB_CARD_TONES.length];

          return (
            <article
              key={`${job.roleTitle}-${job.level}-${job.companyType}`}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(17,24,39,0.06)] ${tone.surface}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center rounded-md border border-black/10 bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#111827] whitespace-nowrap">
                    {job.level}
                  </span>
                  <span className="text-sm font-bold text-[#111827] tabular-nums whitespace-nowrap">
                    {job.salaryRange}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold tracking-tight text-[#111827] leading-snug">
                  {job.roleTitle}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4B5563]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#111827]">
                    <Building2
                      className="h-3.5 w-3.5 text-[#4B5563]"
                      strokeWidth={1.75}
                    />
                    <span>{job.companyType}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin
                      className="h-3.5 w-3.5 text-[#4B5563]"
                      strokeWidth={1.75}
                    />
                    <span>{job.location}</span>
                  </span>
                </div>

                {job.fitNote && (
                  <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[#4B5563]">
                    {job.fitNote}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {job.matchedSkills.map((skill) => (
                    <span
                      key={`match-${skill}`}
                      className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#111827]"
                    >
                      <Check
                        className="h-3 w-3 shrink-0 text-[#10B981]"
                        strokeWidth={2.5}
                      />
                      <span>{skill}</span>
                    </span>
                  ))}
                  {job.skillsToLearn.slice(0, 2).map((skill) => (
                    <span
                      key={`build-${skill}`}
                      className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#111827]"
                    >
                      <span className="text-[#D97706]">Build:</span>
                      <span>{skill}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div
                className={`mt-5 flex flex-wrap items-center gap-2 border-t pt-4 ${tone.divider}`}
              >
                <a
                  href={portals.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] whitespace-nowrap"
                >
                  <span>Apply on LinkedIn</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
                <a
                  href={portals.naukri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#111827] hover:bg-[#111827] hover:text-white whitespace-nowrap"
                >
                  <span>Naukri</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
                <a
                  href={portals.wellfound}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#111827] hover:bg-[#111827] hover:text-white whitespace-nowrap"
                >
                  <span>Wellfound</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </div>
            </article>
          );
        })}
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

export default RelevantJobs;

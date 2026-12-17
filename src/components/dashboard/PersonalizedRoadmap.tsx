import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Moon,
  Sun,
} from "lucide-react";
import type {
  DailyStudyHours,
  PersonalizedRoadmapSchedule,
  RoadmapDurationMonths,
  SkillGapItem,
  StudyDaysPerWeek,
} from "../../types/career";
import {
  loadCachedRoadmap,
  saveCachedRoadmap,
} from "../../utils/storage";
import { buildAdaptiveRoadmapSchedule } from "../../data/careerCatalog";

type TimeSlotChoice = "morning" | "evening";

interface PersonalizedRoadmapProps {
  profileHash: string;
  targetRole: string;
  strengths: string[];
  skillGaps: SkillGapItem[];
  initialSchedule: PersonalizedRoadmapSchedule;
}

const DURATION_OPTIONS: Array<{
  months: RoadmapDurationMonths;
  label: string;
  tag: string;
}> = [
  { months: 3, label: "3 Months", tag: "Fast-Track" },
  { months: 6, label: "6 Months", tag: "Balanced" },
  { months: 9, label: "9 Months", tag: "Deep Mastery" },
];

const PACE_OPTIONS: StudyDaysPerWeek[] = [3, 5, 7];
const HOURS_OPTIONS: DailyStudyHours[] = [1.5, 2];

function formatTimeSlotRange(
  slot: TimeSlotChoice,
  dailyHours: DailyStudyHours
): string {
  if (slot === "morning") {
    return dailyHours === 2
      ? "7:00 AM – 9:00 AM (2 hrs)"
      : "7:00 AM – 8:30 AM (1.5 hrs)";
  }
  return dailyHours === 2
    ? "7:00 PM – 9:00 PM (2 hrs)"
    : "7:00 PM – 8:30 PM (1.5 hrs)";
}

function getScheduleCacheKey(
  months: RoadmapDurationMonths,
  days: StudyDaysPerWeek,
  hours: DailyStudyHours
): string {
  return `${months}m-${days}d-${hours}h`;
}

function getStorageKey(targetRole: string, scheduleKey: string): string {
  const safeRole = targetRole
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `career-path:roadmap-v1:${safeRole}:${scheduleKey}`;
}

function loadCheckedTasks(storageKey: string): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, boolean>;
    }
    return {};
  } catch {
    return {};
  }
}

export function PersonalizedRoadmap({
  profileHash,
  targetRole,
  skillGaps,
  initialSchedule,
}: PersonalizedRoadmapProps) {
  const [durationMonths, setDurationMonths] = useState<RoadmapDurationMonths>(
    initialSchedule.durationMonths
  );
  const [daysPerWeek, setDaysPerWeek] = useState<StudyDaysPerWeek>(
    initialSchedule.daysPerWeek
  );
  const [dailyHours, setDailyHours] = useState<DailyStudyHours>(
    initialSchedule.dailyHours
  );
  const [defaultSlot, setDefaultSlot] = useState<TimeSlotChoice>("evening");
  const [daySlotOverrides, setDaySlotOverrides] = useState<
    Record<string, TimeSlotChoice>
  >({});

  const [schedule, setSchedule] =
    useState<PersonalizedRoadmapSchedule>(initialSchedule);

  // Default to Week 1 expanded so it never feels overwhelming
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({
    1: true,
  });

  const scheduleCacheRef = useRef<Record<string, PersonalizedRoadmapSchedule>>({
    [getScheduleCacheKey(
      initialSchedule.durationMonths,
      initialSchedule.daysPerWeek,
      initialSchedule.dailyHours
    )]: initialSchedule,
  });

  // Reset cleanly if user switches to a completely new Target Role or Profile
  useEffect(() => {
    const initKey = getScheduleCacheKey(
      initialSchedule.durationMonths,
      initialSchedule.daysPerWeek,
      initialSchedule.dailyHours
    );
    scheduleCacheRef.current = { [initKey]: initialSchedule };
    saveCachedRoadmap(
      profileHash,
      targetRole,
      initialSchedule.durationMonths,
      initialSchedule.daysPerWeek,
      initialSchedule.dailyHours,
      initialSchedule
    );
    setDurationMonths(initialSchedule.durationMonths);
    setDaysPerWeek(initialSchedule.daysPerWeek);
    setDailyHours(initialSchedule.dailyHours);
    setSchedule(initialSchedule);
    setExpandedWeeks({ 1: true });
  }, [profileHash, targetRole, initialSchedule]);

  const activeScheduleKey = getScheduleCacheKey(
    schedule.durationMonths,
    schedule.daysPerWeek,
    schedule.dailyHours
  );
  const storageKey = getStorageKey(targetRole, activeScheduleKey);

  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>(
    () => loadCheckedTasks(storageKey)
  );

  // Sync persisted checkboxes when schedule config or target role changes
  useEffect(() => {
    setCheckedTasks(loadCheckedTasks(storageKey));
  }, [storageKey]);

  const toggleTask = (taskKey: string) => {
    setCheckedTasks((prev) => {
      const next = { ...prev, [taskKey]: !prev[taskKey] };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors gracefully
      }
      return next;
    });
  };

  const toggleWeekExpanded = (weekNumber: number) => {
    setExpandedWeeks((prev) => ({
      ...prev,
      [weekNumber]: !prev[weekNumber],
    }));
  };

  const toggleDayTimeSlot = (taskKey: string) => {
    setDaySlotOverrides((prev) => {
      const current = prev[taskKey] ?? defaultSlot;
      return {
        ...prev,
        [taskKey]: current === "evening" ? "morning" : "evening",
      };
    });
  };

  const handleGlobalSlotChange = (nextSlot: TimeSlotChoice) => {
    setDefaultSlot(nextSlot);
    setDaySlotOverrides({});
  };

  // Pure client-side 0ms adaptation from generated milestones (zero extra API calls)
  const regenerateSchedule = (
    nextMonths: RoadmapDurationMonths,
    nextDays: StudyDaysPerWeek,
    nextHours: DailyStudyHours
  ) => {
    setDurationMonths(nextMonths);
    setDaysPerWeek(nextDays);
    setDailyHours(nextHours);

    const cacheKey = getScheduleCacheKey(nextMonths, nextDays, nextHours);

    const cached =
      scheduleCacheRef.current[cacheKey] ??
      loadCachedRoadmap(
        profileHash,
        targetRole,
        nextMonths,
        nextDays,
        nextHours
      );

    if (cached && cached.weeks.length > 0) {
      scheduleCacheRef.current[cacheKey] = cached;
      setSchedule(cached);
      setExpandedWeeks({ 1: true });
      return;
    }

    const adapted = buildAdaptiveRoadmapSchedule({
      targetRole,
      skillGaps,
      baseWeeks: initialSchedule.weeks,
      durationMonths: nextMonths,
      daysPerWeek: nextDays,
      dailyHours: nextHours,
    });

    scheduleCacheRef.current[cacheKey] = adapted;
    saveCachedRoadmap(
      profileHash,
      targetRole,
      nextMonths,
      nextDays,
      nextHours,
      adapted
    );
    setSchedule(adapted);
    setExpandedWeeks({ 1: true });
  };

  // Live completion stats across the active schedule
  const { totalTasks, completedTasks, completionPercent } = useMemo(() => {
    let total = 0;
    let completed = 0;
    for (const week of schedule.weeks) {
      for (const day of week.days) {
        total += 1;
        const key = `w${week.weekNumber}-d${day.dayNumber}`;
        if (checkedTasks[key]) {
          completed += 1;
        }
      }
    }
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      totalTasks: total,
      completedTasks: completed,
      completionPercent: pct,
    };
  }, [schedule.weeks, checkedTasks]);

  const allExpanded =
    schedule.weeks.length > 0 &&
    schedule.weeks.every((w) => Boolean(expandedWeeks[w.weekNumber]));

  const toggleAllWeeks = () => {
    if (allExpanded) {
      setExpandedWeeks({ 1: true });
    } else {
      const next: Record<number, boolean> = {};
      for (const w of schedule.weeks) {
        next[w.weekNumber] = true;
      }
      setExpandedWeeks(next);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP SCHEDULE CUSTOMIZER BAR */}
      <section
        aria-label="Roadmap Schedule Customizer"
        className="rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-5 sm:p-6"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          {/* Left: Timeline & Weekly Pace Selectors */}
          <div className="flex-1 space-y-4">
            {/* Target Timeline */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
                <Calendar className="h-3.5 w-3.5 text-[#111827]" strokeWidth={1.75} />
                <span>Target Timeline</span>
              </div>
              <div
                role="group"
                aria-label="Target Timeline"
                className="mt-2 flex flex-wrap gap-2"
              >
                {DURATION_OPTIONS.map((opt) => {
                  const isActive = durationMonths === opt.months;
                  return (
                    <button
                      key={opt.months}
                      type="button"
                      onClick={() =>
                        regenerateSchedule(
                          opt.months,
                          daysPerWeek,
                          dailyHours
                        )
                      }
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] whitespace-nowrap ${
                        isActive
                          ? "border-[#111827] bg-[#111827] text-white"
                          : "border-[#E5E7EB] bg-[#FFFFFF] text-[#111827] hover:border-[#111827]"
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`text-[11px] font-medium ${
                          isActive ? "text-white/80" : "text-[#6B7280]"
                        }`}
                      >
                        · {opt.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Study Days / Week + Daily Hours + Time Slot */}
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
                  <Clock className="h-3.5 w-3.5 text-[#111827]" strokeWidth={1.75} />
                  <span>Study Days / Week</span>
                </div>
                <div
                  role="group"
                  aria-label="Study days per week"
                  className="mt-2 flex flex-wrap gap-1.5"
                >
                  {PACE_OPTIONS.map((days) => {
                    const isActive = daysPerWeek === days;
                    return (
                      <button
                        key={days}
                        type="button"
                        onClick={() =>
                          regenerateSchedule(
                            durationMonths,
                            days,
                            dailyHours
                          )
                        }
                        aria-pressed={isActive}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#111827] whitespace-nowrap ${
                          isActive
                            ? "border-[#111827] bg-[#111827] text-white"
                            : "border-[#E5E7EB] bg-[#FFFFFF] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
                        }`}
                      >
                        {days} Days/Week
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Daily Hours Pill */}
              <div>
                <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
                  Daily Pace
                </span>
                <div
                  role="group"
                  aria-label="Daily study hours"
                  className="mt-2 flex gap-1.5"
                >
                  {HOURS_OPTIONS.map((hrs) => {
                    const isActive = dailyHours === hrs;
                    return (
                      <button
                        key={hrs}
                        type="button"
                        onClick={() =>
                          regenerateSchedule(
                            durationMonths,
                            daysPerWeek,
                            hrs
                          )
                        }
                        aria-pressed={isActive}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#111827] whitespace-nowrap ${
                          isActive
                            ? "border-[#111827] bg-[#111827] text-white"
                            : "border-[#E5E7EB] bg-[#FFFFFF] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
                        }`}
                      >
                        {hrs} hrs/day
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preferred Study Time Slot */}
              <div>
                <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
                  Time Slot
                </span>
                <div
                  role="group"
                  aria-label="Preferred study time slot"
                  className="mt-2 flex gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => handleGlobalSlotChange("morning")}
                    aria-pressed={defaultSlot === "morning"}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      defaultSlot === "morning"
                        ? "border-[#111827] bg-[#111827] text-white"
                        : "border-[#E5E7EB] bg-[#FFFFFF] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Morning</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGlobalSlotChange("evening")}
                    aria-pressed={defaultSlot === "evening"}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      defaultSlot === "evening"
                        ? "border-[#111827] bg-[#111827] text-white"
                        : "border-[#E5E7EB] bg-[#FFFFFF] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Evening</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Emerald Completion Tracker */}
          <div className="w-full shrink-0 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4 lg:w-[270px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#111827]">
                Your Progress
              </span>
              <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46] tabular-nums whitespace-nowrap">
                {completionPercent}%
              </span>
            </div>

            <p className="mt-1.5 text-xs font-medium text-[#4B5563] tabular-nums">
              <strong className="font-semibold text-[#111827]">
                {completedTasks} / {totalTasks}
              </strong>{" "}
              Tasks Completed · {completionPercent}%
            </p>

            {/* Clean Emerald SVG Progress Bar */}
            <svg
              className="mt-3 h-2 w-full rounded-full"
              viewBox="0 0 100 8"
              preserveAspectRatio="none"
              role="progressbar"
              aria-valuenow={completionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Roadmap completion progress"
            >
              <rect width="100" height="8" rx="4" fill="#E5E7EB" />
              <rect
                width={completionPercent}
                height="8"
                rx="4"
                fill="#10B981"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* Section Sub-Header + Expand/Collapse Control */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
            Your Day-by-Day Study Plan
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[#4B5563]">
            Check off each session as you go. Click any time slot pill to switch
            between Morning and Evening.
          </p>
        </div>

        {schedule.weeks.length > 1 && (
          <button
            type="button"
            onClick={toggleAllWeeks}
            className="shrink-0 text-xs font-semibold text-[#111827] underline-offset-4 hover:underline whitespace-nowrap"
          >
            {allExpanded ? "Collapse weeks" : "Expand all weeks"}
          </button>
        )}
      </div>

      {/* 2. WEEK-BY-WEEK & DAY-BY-DAY INTERACTIVE CHECKLIST */}
      <div className="space-y-4">
        {schedule.weeks.map((week) => {
          const isExpanded = Boolean(expandedWeeks[week.weekNumber]);
          const weekTotal = week.days.length;
          const weekDone = week.days.filter(
            (d) => checkedTasks[`w${week.weekNumber}-d${d.dayNumber}`]
          ).length;
          const isWeekComplete = weekTotal > 0 && weekDone === weekTotal;

          return (
            <article
              key={`month-${week.monthNumber}-week-${week.weekNumber}`}
              className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF]"
            >
              {/* Collapsible Week Header */}
              <button
                type="button"
                onClick={() => toggleWeekExpanded(week.weekNumber)}
                aria-expanded={isExpanded}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 text-left transition-colors hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#111827]"
              >
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                  <span className="inline-flex shrink-0 items-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-1 text-xs font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                    Month {week.monthNumber} · Week {week.weekNumber}
                  </span>

                  <div className="min-w-0">
                    <h3 className="text-[15px] font-semibold tracking-tight text-[#111827] leading-snug">
                      {week.weekTitle}
                    </h3>
                    {week.focusArea && (
                      <p className="mt-0.5 text-xs text-[#4B5563]">
                        {week.focusArea}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums whitespace-nowrap ${
                      isWeekComplete
                        ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                        : "border-[#E5E7EB] bg-[#F9FAFB] text-[#4B5563]"
                    }`}
                  >
                    {isWeekComplete && (
                      <Check
                        className="h-3 w-3 text-[#10B981]"
                        strokeWidth={2.5}
                      />
                    )}
                    <span>
                      {weekDone} / {weekTotal} done
                    </span>
                  </span>

                  <ChevronDown
                    className={`h-4 w-4 text-[#4B5563] transition-transform duration-200 ${
                      isExpanded ? "rotate-180 text-[#111827]" : ""
                    }`}
                    strokeWidth={1.75}
                  />
                </div>
              </button>

              {/* Day-by-Day Interactive Rows */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden border-t border-[#E5E7EB] bg-[#F9FAFB]"
                  >
                    <div className="divide-y divide-[#E5E7EB] px-5 py-2 sm:px-6">
                      {week.days.map((day) => {
                        const taskKey = `w${week.weekNumber}-d${day.dayNumber}`;
                        const isChecked = Boolean(checkedTasks[taskKey]);
                        const activeSlot =
                          daySlotOverrides[taskKey] ?? defaultSlot;
                        const timeLabel = formatTimeSlotRange(
                          activeSlot,
                          schedule.dailyHours
                        );

                        return (
                          <div
                            key={taskKey}
                            className={`flex flex-col gap-3 py-3.5 sm:flex-row sm:items-start sm:justify-between transition-colors ${
                              isChecked ? "opacity-80" : ""
                            }`}
                          >
                            {/* Left: Interactive Emerald Checkbox + Topic & Action */}
                            <div className="flex items-start gap-3.5 min-w-0 flex-1">
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={isChecked}
                                aria-label={`Mark Day ${day.dayNumber}: ${day.topic} as ${
                                  isChecked ? "incomplete" : "complete"
                                }`}
                                onClick={() => toggleTask(taskKey)}
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] ${
                                  isChecked
                                    ? "border-[#10B981] bg-[#10B981] text-white"
                                    : "border-[#D1D5DB] bg-[#FFFFFF] hover:border-[#111827]"
                                }`}
                              >
                                {isChecked && (
                                  <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                                )}
                              </button>

                              <div className="min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={() => toggleTask(taskKey)}
                                  className="text-left focus-visible:outline-none"
                                >
                                  <p
                                    className={`text-sm font-semibold leading-snug transition-colors ${
                                      isChecked
                                        ? "text-[#6B7280] line-through"
                                        : "text-[#111827]"
                                    }`}
                                  >
                                    {day.topic}
                                  </p>
                                  <p className="mt-0.5 text-xs sm:text-[13px] leading-relaxed text-[#4B5563]">
                                    {day.action}
                                  </p>
                                </button>
                              </div>
                            </div>

                            {/* Right: Clickable Day & Time Slot Badge */}
                            <button
                              type="button"
                              onClick={() => toggleDayTimeSlot(taskKey)}
                              title="Click to switch between Morning and Evening slot"
                              className="inline-flex shrink-0 self-start items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#111827] transition-colors hover:border-[#111827] sm:ml-4 whitespace-nowrap"
                            >
                              {activeSlot === "morning" ? (
                                <Sun
                                  className="h-3 w-3 text-[#D97706]"
                                  strokeWidth={2}
                                />
                              ) : (
                                <Moon
                                  className="h-3 w-3 text-[#4B5563]"
                                  strokeWidth={2}
                                />
                              )}
                              <span className="tabular-nums">
                                Day {day.dayNumber} · {timeLabel}
                              </span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default PersonalizedRoadmap;

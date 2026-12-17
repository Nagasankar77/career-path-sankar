import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle2,
  Code2,
  Github,
  Globe,
  GraduationCap,
  Link2,
  Linkedin,
  Pencil,
  Plus,
  Save,
  X,
} from "lucide-react";
import type { AuthUserProfile, UserProfileData } from "../../types/career";
import { CURATED_TARGET_ROLES } from "../../data/jobRoles";
import {
  buildEducationSummary,
  computeProfileCompleteness,
  formatDisplayHandle,
  normalizeSafeExternalUrl,
} from "../../utils/storage";

interface MyProfileDashboardProps {
  user: AuthUserProfile;
  profileData: UserProfileData;
  backLabel: string;
  onBack: () => void;
  onSaveProfile: (updated: UserProfileData) => void;
}

const YEAR_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Final Year",
  "Graduate",
  "Working Professional",
];

const QUICK_SKILL_SUGGESTIONS = [
  "Python",
  "TypeScript",
  "React",
  "SQL",
  "Machine Learning",
  "System Design",
];

function getSafePhotoUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function MyProfileDashboard({
  user,
  profileData,
  backLabel,
  onBack,
  onSaveProfile,
}: MyProfileDashboardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfileData>(profileData);
  const [skillInput, setSkillInput] = useState("");
  const [saveFeedback, setSaveFeedback] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const linkInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraft(profileData);
    }
  }, [profileData, isEditing]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const safePhotoUrl = getSafePhotoUrl(draft.photoURL ?? user.photoURL);
  useEffect(() => {
    setAvatarFailed(false);
  }, [safePhotoUrl]);

  const activeData = isEditing ? draft : profileData;
  const completeness = useMemo(
    () => computeProfileCompleteness(activeData),
    [activeData]
  );
  const educationLine = useMemo(
    () => buildEducationSummary(activeData),
    [activeData]
  );

  const showSavedToast = () => {
    setSaveFeedback(true);
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      setSaveFeedback(false);
      saveTimerRef.current = null;
    }, 2400);
  };

  const commitSave = (nextData?: UserProfileData) => {
    const candidate = nextData ?? draft;
    const cleaned: UserProfileData = {
      ...candidate,
      fullName:
        candidate.fullName.trim() || user.displayName || "Career Path Member",
      email: user.email || candidate.email.trim(),
      collegeName: candidate.collegeName.trim(),
      degreeAndBranch: candidate.degreeAndBranch.trim(),
      currentYear: candidate.currentYear.trim(),
      graduationYear: candidate.graduationYear.trim(),
      cgpa: candidate.cgpa.trim(),
      primaryTargetRole: candidate.primaryTargetRole.trim(),
      linkedinUrl: candidate.linkedinUrl.trim(),
      githubUrl: candidate.githubUrl.trim(),
      portfolioUrl: candidate.portfolioUrl.trim(),
      codingProfileUrl: candidate.codingProfileUrl.trim(),
    };
    setDraft(cleaned);
    onSaveProfile(cleaned);
    setIsEditing(false);
    showSavedToast();
  };

  const handleToggleEdit = () => {
    if (isEditing) {
      commitSave();
    } else {
      setDraft(profileData);
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setDraft(profileData);
    setIsEditing(false);
  };

  const handleAddSkill = (rawSkill: string) => {
    const cleaned = rawSkill.trim();
    if (!cleaned) return;
    const base = isEditing ? draft : profileData;
    const exists = base.skills.some(
      (s) => s.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists || base.skills.length >= 25) {
      setSkillInput("");
      return;
    }

    const updated: UserProfileData = {
      ...base,
      skills: [...base.skills, cleaned],
    };
    setDraft(updated);
    setSkillInput("");

    if (!isEditing) {
      onSaveProfile(updated);
      showSavedToast();
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    const base = isEditing ? draft : profileData;
    const updated: UserProfileData = {
      ...base,
      skills: base.skills.filter((s) => s !== skillToRemove),
    };
    setDraft(updated);
    if (!isEditing) {
      onSaveProfile(updated);
      showSavedToast();
    }
  };

  const handleSkillKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      handleAddSkill(skillInput);
    }
  };

  const openLinkForEdit = (fieldKey: string) => {
    setDraft(profileData);
    setIsEditing(true);
    window.setTimeout(() => {
      linkInputRefs.current[fieldKey]?.focus();
    }, 60);
  };

  const yearDisplay = [
    activeData.currentYear.trim(),
    activeData.graduationYear.trim()
      ? activeData.graduationYear.toLowerCase().includes("class")
        ? activeData.graduationYear.trim()
        : `Class of ${activeData.graduationYear.trim()}`
      : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const linkItems = [
    {
      key: "linkedinUrl" as const,
      label: "LinkedIn Profile",
      placeholder: "https://linkedin.com/in/your-handle",
      icon: Linkedin,
      value: activeData.linkedinUrl,
    },
    {
      key: "githubUrl" as const,
      label: "GitHub Profile",
      placeholder: "https://github.com/username",
      icon: Github,
      value: activeData.githubUrl,
    },
    {
      key: "portfolioUrl" as const,
      label: "Personal Portfolio / Website",
      placeholder: "https://yourportfolio.dev",
      icon: Globe,
      value: activeData.portfolioUrl,
    },
    {
      key: "codingProfileUrl" as const,
      label: "Coding Profile (LeetCode / CodeChef / HF)",
      placeholder: "https://leetcode.com/u/username",
      icon: Code2,
      value: activeData.codingProfileUrl,
    },
  ];

  const isCustomRole =
    draft.primaryTargetRole.trim().length > 0 &&
    !CURATED_TARGET_ROLES.includes(draft.primaryTargetRole);

  return (
    <div className="w-full max-w-[1100px] space-y-6 pb-16">
      {/* Top Return Row + Save Confirmation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#4B5563] transition-colors hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>{backLabel}</span>
        </button>

        {saveFeedback && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#065F46]"
          >
            <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={2.5} />
            <span>Profile saved</span>
          </span>
        )}
      </div>

      {/* TOP IDENTITY HEADER CARD (Bright Sky-Azure #EFF6FF, border #93C5FD) */}
      <section
        aria-label="Account Identity and Completeness"
        className="rounded-2xl border border-[#93C5FD] bg-[#EFF6FF] p-6 sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            {safePhotoUrl && !avatarFailed ? (
              <img
                src={safePhotoUrl}
                alt={activeData.fullName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-2xl border-2 border-[#FFFFFF] bg-[#FFFFFF] object-cover shadow-xs"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-[#FFFFFF] bg-[#111827] text-lg sm:text-xl font-bold text-white shadow-xs"
              >
                {getInitials(activeData.fullName)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              {isEditing ? (
                <div className="max-w-sm">
                  <label
                    htmlFor="profile-dashboard-fullname"
                    className="block text-[11px] font-semibold text-[#4B5563]"
                  >
                    Full Name
                  </label>
                  <input
                    id="profile-dashboard-fullname"
                    type="text"
                    value={draft.fullName}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        fullName: e.target.value,
                      }))
                    }
                    placeholder="Your Full Name"
                    className="mt-1 block w-full rounded-lg border border-[#93C5FD] bg-[#FFFFFF] px-3 py-1.5 text-base font-bold text-[#111827] focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
                  />
                </div>
              ) : (
                <h1 className="truncate text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#111827] leading-tight">
                  {activeData.fullName}
                </h1>
              )}

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#4B5563]">
                <span className="truncate font-medium text-[#111827]">
                  {activeData.email || "Google Account"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46] whitespace-nowrap">
                  <CheckCircle2
                    className="h-3 w-3 text-[#10B981]"
                    strokeWidth={2.25}
                  />
                  <span>Verified Google Account</span>
                </span>
              </div>

              {educationLine && !isEditing && (
                <p className="mt-1.5 truncate text-xs font-medium text-[#4B5563]">
                  {educationLine}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 self-start sm:self-center">
            {isEditing && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="rounded-lg border border-[#93C5FD] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#4B5563] transition-colors hover:border-[#111827] hover:text-[#111827] whitespace-nowrap"
              >
                Cancel
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleEdit}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] whitespace-nowrap"
            >
              {isEditing ? (
                <>
                  <Save className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Save Changes</span>
                </>
              ) : (
                <>
                  <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Edit Profile</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Profile Completeness Progress Bar */}
        <div className="mt-6 border-t border-[#93C5FD]/60 pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-[#111827]">
              Profile Completeness
            </span>
            <span className="text-xs font-bold text-[#059669] tabular-nums">
              {completeness.percent}% Complete
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={completeness.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Profile Completeness"
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-[#93C5FD]/70 bg-[#FFFFFF]"
          >
            <div
              className="h-full rounded-full bg-[#10B981] transition-all duration-300"
              style={{ width: `${completeness.percent}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-[#4B5563]">{completeness.nextHint}</p>
        </div>
      </section>

      {/* CLEAN 2-COLUMN EDITORIAL GRID */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
        {/* CARD 1: EDUCATION & ACADEMIC DETAILS (Bright Sunshine-Amber #FFFBEB, border #FDE68A) */}
        <section
          aria-label="Education and Academic Details"
          className="flex flex-col justify-between rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-6"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FDE68A] bg-[#FFFFFF] text-[#D97706]">
                  <GraduationCap className="h-5 w-5" strokeWidth={1.85} />
                </span>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-[#111827]">
                    Education &amp; Academic Details
                  </h2>
                  <p className="text-xs text-[#4B5563]">
                    Your campus, degree, and graduation timeline
                  </p>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(profileData);
                    setIsEditing(true);
                  }}
                  className="rounded-md border border-[#FDE68A] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#111827] transition-colors hover:border-[#111827] whitespace-nowrap"
                >
                  Edit
                </button>
              )}
            </div>

            {isEditing ? (
              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="edu-college"
                    className="block text-xs font-semibold text-[#111827]"
                  >
                    College / University Name
                  </label>
                  <input
                    id="edu-college"
                    type="text"
                    value={draft.collegeName}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        collegeName: e.target.value,
                      }))
                    }
                    placeholder="e.g. Chalapathi Institute of Technology"
                    className="mt-1.5 block w-full rounded-lg border border-[#FDE68A] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edu-degree"
                    className="block text-xs font-semibold text-[#111827]"
                  >
                    Degree &amp; Branch / Specialization
                  </label>
                  <input
                    id="edu-degree"
                    type="text"
                    value={draft.degreeAndBranch}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        degreeAndBranch: e.target.value,
                      }))
                    }
                    placeholder="e.g. B.Tech – Artificial Intelligence & Machine Learning"
                    className="mt-1.5 block w-full rounded-lg border border-[#FDE68A] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="edu-current-year"
                      className="block text-xs font-semibold text-[#111827]"
                    >
                      Current Year
                    </label>
                    <select
                      id="edu-current-year"
                      value={draft.currentYear}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          currentYear: e.target.value,
                        }))
                      }
                      className="mt-1.5 block w-full rounded-lg border border-[#FDE68A] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111827] focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
                    >
                      <option value="">Select year</option>
                      {YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="edu-grad-year"
                      className="block text-xs font-semibold text-[#111827]"
                    >
                      Expected Graduation Year
                    </label>
                    <input
                      id="edu-grad-year"
                      type="text"
                      inputMode="numeric"
                      maxLength={12}
                      value={draft.graduationYear}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          graduationYear: e.target.value,
                        }))
                      }
                      placeholder="e.g. 2029"
                      className="mt-1.5 block w-full rounded-lg border border-[#FDE68A] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15 tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between">
                    <label
                      htmlFor="edu-cgpa"
                      className="block text-xs font-semibold text-[#111827]"
                    >
                      Current CGPA / Percentage
                    </label>
                    <span className="text-[11px] text-[#6B7280]">Optional</span>
                  </div>
                  <input
                    id="edu-cgpa"
                    type="text"
                    value={draft.cgpa}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, cgpa: e.target.value }))
                    }
                    placeholder="e.g. 7.4 CGPA or 82%"
                    className="mt-1.5 block w-full rounded-lg border border-[#FDE68A] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15 tabular-nums"
                  />
                </div>
              </div>
            ) : (
              <dl className="mt-5 space-y-3.5">
                <div className="rounded-xl border border-[#FDE68A]/80 bg-[#FFFFFF] px-4 py-3">
                  <dt className="text-[11px] font-medium text-[#6B7280]">
                    College / University
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#111827]">
                    {activeData.collegeName || (
                      <span className="font-normal text-[#6B7280]">
                        Add your college or university name
                      </span>
                    )}
                  </dd>
                </div>

                <div className="rounded-xl border border-[#FDE68A]/80 bg-[#FFFFFF] px-4 py-3">
                  <dt className="text-[11px] font-medium text-[#6B7280]">
                    Degree &amp; Branch / Specialization
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#111827]">
                    {activeData.degreeAndBranch || (
                      <span className="font-normal text-[#6B7280]">
                        e.g. B.Tech – Artificial Intelligence &amp; Machine
                        Learning
                      </span>
                    )}
                  </dd>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#FDE68A]/80 bg-[#FFFFFF] px-4 py-3">
                    <dt className="text-[11px] font-medium text-[#6B7280]">
                      Year &amp; Graduation
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#111827] tabular-nums">
                      {yearDisplay || (
                        <span className="font-normal text-[#6B7280]">
                          e.g. 2nd Year · Class of 2029
                        </span>
                      )}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#FDE68A]/80 bg-[#FFFFFF] px-4 py-3">
                    <dt className="text-[11px] font-medium text-[#6B7280]">
                      Current CGPA / Percentage
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#111827] tabular-nums">
                      {activeData.cgpa || (
                        <span className="font-normal text-[#6B7280]">
                          Optional
                        </span>
                      )}
                    </dd>
                  </div>
                </div>
              </dl>
            )}
          </div>
        </section>

        {/* CARD 2: CAREER INTERESTS & PERSONAL SKILLS (Bright Mint-Emerald #ECFDF5, border #A7F3D0) */}
        <section
          aria-label="Career Interests and Core Skills"
          className="flex flex-col justify-between rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-6"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#FFFFFF] text-[#059669]">
                  <Briefcase className="h-5 w-5" strokeWidth={1.85} />
                </span>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-[#111827]">
                    Career Interests &amp; Core Skills
                  </h2>
                  <p className="text-xs text-[#4B5563]">
                    Your personal portfolio summary and skill snapshot
                  </p>
                </div>
              </div>
            </div>

            {/* Primary Career Interest */}
            <div className="rounded-xl border border-[#A7F3D0]/80 bg-[#FFFFFF] px-4 py-3">
              <label
                htmlFor="profile-target-role"
                className="block text-[11px] font-medium text-[#6B7280]"
              >
                Primary Career Interest
              </label>

              {isEditing ? (
                <div className="mt-1.5 space-y-2">
                  <select
                    id="profile-target-role"
                    value={
                      isCustomRole ? "__custom__" : draft.primaryTargetRole
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "__custom__") {
                        setDraft((prev) => ({
                          ...prev,
                          primaryTargetRole: isCustomRole
                            ? prev.primaryTargetRole
                            : "",
                        }));
                      } else {
                        setDraft((prev) => ({
                          ...prev,
                          primaryTargetRole: val,
                        }));
                      }
                    }}
                    className="block w-full rounded-lg border border-[#A7F3D0] bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#111827] focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
                  >
                    <option value="">Choose a role of interest</option>
                    {CURATED_TARGET_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                    <option value="__custom__">Other / Custom Role</option>
                  </select>

                  <input
                    type="text"
                    value={draft.primaryTargetRole}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        primaryTargetRole: e.target.value,
                      }))
                    }
                    placeholder="Or type any custom role (e.g. Robotics Engineer)"
                    className="block w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs text-[#111827] placeholder:text-[#6B7280] focus:border-[#111827] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>
              ) : (
                <p className="mt-0.5 text-sm font-semibold text-[#111827]">
                  {activeData.primaryTargetRole || (
                    <span className="font-normal text-[#6B7280]">
                      Not set yet — click Edit Profile to add your focus area
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Current Top Skills */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="profile-add-skill"
                  className="text-xs font-semibold text-[#111827]"
                >
                  Current Top Skills
                </label>
                <span className="text-[11px] font-medium text-[#065F46] tabular-nums">
                  {activeData.skills.length} listed
                </span>
              </div>

              <div className="mt-2 flex gap-2">
                <input
                  id="profile-add-skill"
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  placeholder="+ Add Skill (e.g. Python, PyTorch, SQL)"
                  className="block w-full rounded-lg border border-[#A7F3D0] bg-[#FFFFFF] px-3 py-2 text-xs sm:text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
                />
                <button
                  type="button"
                  onClick={() => handleAddSkill(skillInput)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#111827] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Add Skill</span>
                </button>
              </div>

              {activeData.skills.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#111827]"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="text-[#6B7280] transition-colors hover:text-[#111827]"
                      >
                        <X className="h-3 w-3" strokeWidth={2} />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#4B5563]">Quick add:</span>
                  {QUICK_SKILL_SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleAddSkill(s)}
                      className="rounded-full border border-[#A7F3D0] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium text-[#111827] transition-colors hover:border-[#111827]"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CARD 3: PROFESSIONAL LINKS & CODING PROFILES (Bright Indigo-Violet #EEF2FF, border #C7D2FE) */}
        <section
          aria-label="Professional Links and Coding Profiles"
          className="rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF] p-6 lg:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C7D2FE] bg-[#FFFFFF] text-[#4F46E5]">
                <Link2 className="h-5 w-5" strokeWidth={1.85} />
              </span>
              <div>
                <h2 className="text-base font-bold tracking-tight text-[#111827]">
                  Professional Links &amp; Coding Profiles
                </h2>
                <p className="text-xs text-[#4B5563]">
                  Connect your public profiles for instant one-click access
                </p>
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => {
                  setDraft(profileData);
                  setIsEditing(true);
                }}
                className="rounded-md border border-[#C7D2FE] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#111827] whitespace-nowrap"
              >
                Manage Links
              </button>
            )}
          </div>

          {isEditing ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {linkItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.key}>
                    <label
                      htmlFor={`link-${item.key}`}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#111827]"
                    >
                      <Icon
                        className="h-3.5 w-3.5 text-[#4F46E5]"
                        strokeWidth={1.85}
                      />
                      <span>{item.label}</span>
                    </label>
                    <input
                      ref={(el) => {
                        linkInputRefs.current[item.key] = el;
                      }}
                      id={`link-${item.key}`}
                      type="url"
                      value={draft[item.key]}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          [item.key]: e.target.value,
                        }))
                      }
                      placeholder={item.placeholder}
                      className="mt-1.5 block w-full rounded-lg border border-[#C7D2FE] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {linkItems.map((item) => {
                const Icon = item.icon;
                const safeHref = normalizeSafeExternalUrl(item.value);

                if (safeHref) {
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#C7D2FE] bg-[#FFFFFF] px-4 py-3.5 transition-colors hover:border-[#4F46E5]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] text-[#111827]">
                          <Icon className="h-4 w-4" strokeWidth={1.85} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-xs font-bold text-[#111827]">
                              {item.label}
                            </p>
                            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#059669] whitespace-nowrap">
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                              />
                              <span>Connected</span>
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[#4B5563]">
                            {formatDisplayHandle(safeHref)}
                          </p>
                        </div>
                      </div>

                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] whitespace-nowrap"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                      </a>
                    </div>
                  );
                }

                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => openLinkForEdit(item.key)}
                    className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-[#A5B4FC] bg-[#FFFFFF]/75 px-4 py-3.5 text-left transition-colors hover:border-[#4F46E5] hover:bg-[#FFFFFF]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] text-[#6B7280]">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#111827]">
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6B7280]">
                          Not connected yet
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-1 text-xs font-semibold text-[#4338CA] whitespace-nowrap">
                      <Plus className="h-3 w-3" strokeWidth={2} />
                      <span>Add</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default MyProfileDashboard;

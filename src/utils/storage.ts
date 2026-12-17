import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore";
import { app, isFirebaseConfigured } from "../services/firebase";
import type {
  AuthUserProfile,
  CareerPathAnalysisResult,
  DailyStudyHours,
  LiveCoursesAndJobsPayload,
  ManualProfileInput,
  PersonalizedRoadmapSchedule,
  ProfileCompletenessSummary,
  ResumeFilePayload,
  RoadmapDurationMonths,
  StudyDaysPerWeek,
  UserProfileData,
} from "../types/career";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const USER_PROFILE_PREFIX = "career_path_user_profile_v1:";

interface TimestampedCache<T> {
  savedAt: string;
  data: T;
}

/* ---------- Generic Safe Storage Helpers ---------- */

function fnv1aHex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0)
    .toString(16)
    .padStart(8, "0")}`;
}

export function slugifyKeyPart(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

export function getIsoWeekKey(date = new Date()): string {
  const utc = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function isTimestampFresh(iso: string, maxAgeMs = SEVEN_DAYS_MS): boolean {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return false;
  return Date.now() - parsed < maxAgeMs;
}

function safeReadJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

/* ---------- Career Analysis & Roadmap Cache ---------- */

export function computeProfileHash(
  mode: "resume" | "manual",
  resume: ResumeFilePayload | null,
  profile: ManualProfileInput
): string {
  if (mode === "resume" && resume) {
    const sampleSource = resume.extractedText || resume.base64Data || "";
    const head = sampleSource.slice(0, 512);
    const tail = sampleSource.slice(-512);
    return `r_${fnv1aHex(
      `${resume.name}|${resume.size}|${resume.mimeType}|${head}|${tail}`
    )}`;
  }

  const normalizedSkills = [...profile.skills]
    .map((s) => s.trim().toLowerCase())
    .sort()
    .join(",");

  return `m_${fnv1aHex(
    `${profile.fullName.trim().toLowerCase()}|${profile.education
      .trim()
      .toLowerCase()}|${normalizedSkills}|${profile.projects
      .trim()
      .toLowerCase()}|${profile.experience.trim().toLowerCase()}`
  )}`;
}

function getAnalysisCacheKey(profileHash: string, targetRole: string): string {
  return `careerpath_analysis_v3_${profileHash}_${slugifyKeyPart(targetRole)}`;
}

export function loadCachedAnalysis(
  profileHash: string,
  targetRole: string
): CareerPathAnalysisResult | null {
  const entry = safeReadJson<TimestampedCache<CareerPathAnalysisResult>>(
    getAnalysisCacheKey(profileHash, targetRole)
  );
  if (
    !entry ||
    typeof entry.savedAt !== "string" ||
    !isTimestampFresh(entry.savedAt) ||
    !entry.data ||
    !entry.data.roadmapSchedule ||
    !Array.isArray(entry.data.skillGaps)
  ) {
    return null;
  }
  return entry.data;
}

export function saveCachedAnalysis(
  profileHash: string,
  targetRole: string,
  analysis: CareerPathAnalysisResult
): void {
  safeWriteJson(getAnalysisCacheKey(profileHash, targetRole), {
    savedAt: new Date().toISOString(),
    data: analysis,
  } satisfies TimestampedCache<CareerPathAnalysisResult>);

  saveCachedRoadmap(
    profileHash,
    targetRole,
    analysis.roadmapSchedule.durationMonths,
    analysis.roadmapSchedule.daysPerWeek,
    analysis.roadmapSchedule.dailyHours,
    analysis.roadmapSchedule
  );
}

export function getRoadmapCacheKey(
  profileHash: string,
  targetRole: string,
  durationMonths: RoadmapDurationMonths,
  daysPerWeek: StudyDaysPerWeek,
  dailyHours: DailyStudyHours
): string {
  return `${profileHash}_${slugifyKeyPart(
    targetRole
  )}_${durationMonths}m_${daysPerWeek}d_${dailyHours}h`;
}

export function loadCachedRoadmap(
  profileHash: string,
  targetRole: string,
  durationMonths: RoadmapDurationMonths,
  daysPerWeek: StudyDaysPerWeek,
  dailyHours: DailyStudyHours
): PersonalizedRoadmapSchedule | null {
  const key = `careerpath_roadmap_${getRoadmapCacheKey(
    profileHash,
    targetRole,
    durationMonths,
    daysPerWeek,
    dailyHours
  )}`;
  const entry = safeReadJson<TimestampedCache<PersonalizedRoadmapSchedule>>(key);
  if (
    !entry ||
    typeof entry.savedAt !== "string" ||
    !isTimestampFresh(entry.savedAt) ||
    !entry.data ||
    !Array.isArray(entry.data.weeks) ||
    entry.data.weeks.length === 0
  ) {
    return null;
  }
  return entry.data;
}

export function saveCachedRoadmap(
  profileHash: string,
  targetRole: string,
  durationMonths: RoadmapDurationMonths,
  daysPerWeek: StudyDaysPerWeek,
  dailyHours: DailyStudyHours,
  schedule: PersonalizedRoadmapSchedule
): void {
  const key = `careerpath_roadmap_${getRoadmapCacheKey(
    profileHash,
    targetRole,
    durationMonths,
    daysPerWeek,
    dailyHours
  )}`;
  safeWriteJson(key, {
    savedAt: new Date().toISOString(),
    data: schedule,
  } satisfies TimestampedCache<PersonalizedRoadmapSchedule>);
}

export function getWeeklyLiveCacheKey(
  profileHash: string,
  targetRole: string,
  weekKey = getIsoWeekKey()
): string {
  return `careerpath_live_${profileHash}_${slugifyKeyPart(
    targetRole
  )}_${weekKey}`;
}

export function loadCachedLiveCoursesAndJobs(
  profileHash: string,
  targetRole: string,
  weekKey = getIsoWeekKey()
): LiveCoursesAndJobsPayload | null {
  const parsed = safeReadJson<LiveCoursesAndJobsPayload>(
    getWeeklyLiveCacheKey(profileHash, targetRole, weekKey)
  );
  if (
    !parsed ||
    typeof parsed.lastUpdated !== "string" ||
    !isTimestampFresh(parsed.lastUpdated) ||
    !Array.isArray(parsed.recommendedCourses) ||
    !Array.isArray(parsed.jobOpportunities)
  ) {
    return null;
  }
  return parsed;
}

export function saveCachedLiveCoursesAndJobs(
  profileHash: string,
  targetRole: string,
  payload: LiveCoursesAndJobsPayload
): void {
  const weekKey = payload.weekKey || getIsoWeekKey();
  safeWriteJson(
    getWeeklyLiveCacheKey(profileHash, targetRole, weekKey),
    payload
  );
}

/* ---------- Standalone My Profile Storage & Helpers ---------- */

function getUserProfileStorageKey(uid: string): string {
  const safeUid = (uid || "guest").trim() || "guest";
  return `${USER_PROFILE_PREFIX}${safeUid}`;
}

export function createDefaultUserProfile(
  user: AuthUserProfile
): UserProfileData {
  return {
    fullName:
      user.displayName || user.email?.split("@")[0] || "Career Path Member",
    email: user.email || "",
    photoURL: user.photoURL || null,
    collegeName: "",
    degreeAndBranch: "",
    currentYear: "",
    graduationYear: "",
    cgpa: "",
    primaryTargetRole: "",
    skills: [],
    linkedinUrl: "",
    githubUrl: "",
    portfolioUrl: "",
    codingProfileUrl: "",
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeStoredProfile(
  raw: Partial<UserProfileData> | null | undefined,
  user: AuthUserProfile
): UserProfileData {
  const defaults = createDefaultUserProfile(user);
  if (!raw || typeof raw !== "object") {
    return defaults;
  }

  const cleanSkills = Array.isArray(raw.skills)
    ? Array.from(
        new Set(
          raw.skills
            .map((s) => String(s ?? "").trim())
            .filter((s) => s.length > 0)
        )
      ).slice(0, 25)
    : [];

  return {
    fullName:
      typeof raw.fullName === "string" && raw.fullName.trim().length > 0
        ? raw.fullName.trim()
        : defaults.fullName,
    email:
      user.email || (typeof raw.email === "string" ? raw.email.trim() : ""),
    photoURL: user.photoURL ?? raw.photoURL ?? null,
    collegeName:
      typeof raw.collegeName === "string" ? raw.collegeName.trim() : "",
    degreeAndBranch:
      typeof raw.degreeAndBranch === "string" ? raw.degreeAndBranch.trim() : "",
    currentYear:
      typeof raw.currentYear === "string" ? raw.currentYear.trim() : "",
    graduationYear:
      typeof raw.graduationYear === "string" ? raw.graduationYear.trim() : "",
    cgpa: typeof raw.cgpa === "string" ? raw.cgpa.trim() : "",
    primaryTargetRole:
      typeof raw.primaryTargetRole === "string"
        ? raw.primaryTargetRole.trim()
        : "",
    skills: cleanSkills,
    linkedinUrl:
      typeof raw.linkedinUrl === "string" ? raw.linkedinUrl.trim() : "",
    githubUrl: typeof raw.githubUrl === "string" ? raw.githubUrl.trim() : "",
    portfolioUrl:
      typeof raw.portfolioUrl === "string" ? raw.portfolioUrl.trim() : "",
    codingProfileUrl:
      typeof raw.codingProfileUrl === "string"
        ? raw.codingProfileUrl.trim()
        : "",
    updatedAt:
      typeof raw.updatedAt === "string" && raw.updatedAt.trim()
        ? raw.updatedAt
        : defaults.updatedAt,
  };
}

export function loadLocalUserProfile(user: AuthUserProfile): UserProfileData {
  try {
    const raw = window.localStorage.getItem(getUserProfileStorageKey(user.uid));
    if (!raw) return createDefaultUserProfile(user);
    const parsed = JSON.parse(raw) as Partial<UserProfileData>;
    return sanitizeStoredProfile(parsed, user);
  } catch {
    return createDefaultUserProfile(user);
  }
}

export function saveLocalUserProfile(
  uid: string,
  profile: UserProfileData
): UserProfileData {
  const stamped: UserProfileData = {
    ...profile,
    updatedAt: new Date().toISOString(),
  };
  safeWriteJson(getUserProfileStorageKey(uid), stamped);
  return stamped;
}

export async function loadRemoteUserProfile(
  user: AuthUserProfile
): Promise<UserProfileData | null> {
  if (!isFirebaseConfigured || !app || user.isDemo || !user.uid) {
    return null;
  }
  try {
    const db = getFirestore(app);
    const snap = await getDoc(doc(db, "userProfiles", user.uid));
    if (!snap.exists()) return null;
    const remote = sanitizeStoredProfile(
      snap.data() as Partial<UserProfileData>,
      user
    );
    saveLocalUserProfile(user.uid, remote);
    return remote;
  } catch {
    return null;
  }
}

export async function saveRemoteUserProfile(
  user: AuthUserProfile,
  profile: UserProfileData
): Promise<void> {
  if (!isFirebaseConfigured || !app || user.isDemo || !user.uid) {
    return;
  }
  try {
    const db = getFirestore(app);
    await setDoc(doc(db, "userProfiles", user.uid), profile, { merge: true });
  } catch {
    // localStorage remains the guaranteed primary persistence layer
  }
}

export function normalizeSafeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes(".") && !trimmed.includes(" ")
      ? `https://${trimmed}`
      : "";

  if (!withProtocol) return null;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatDisplayHandle(rawUrl: string): string {
  const safe = normalizeSafeExternalUrl(rawUrl);
  if (!safe) return rawUrl.trim();
  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, "");
    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    if (!cleanPath || cleanPath === "/") return host;
    const combined = `${host}${cleanPath}`;
    return combined.length > 36 ? `${combined.slice(0, 35)}…` : combined;
  } catch {
    return rawUrl.trim();
  }
}

export function computeProfileCompleteness(
  profile: UserProfileData
): ProfileCompletenessSummary {
  let score = 0;
  const missingHints: string[] = [];

  if (profile.fullName.trim().length >= 2 && profile.email.trim().length >= 3) {
    score += 15;
  } else if (profile.fullName.trim().length >= 2) {
    score += 10;
  }

  if (profile.collegeName.trim().length >= 2) {
    score += 15;
  } else {
    missingHints.push("add your college or university");
  }

  if (profile.degreeAndBranch.trim().length >= 2) {
    score += 15;
  } else {
    missingHints.push("add your degree & specialization");
  }

  if (
    profile.currentYear.trim().length > 0 ||
    profile.graduationYear.trim().length >= 4
  ) {
    score += 10;
  } else {
    missingHints.push("set your graduation year");
  }

  if (profile.primaryTargetRole.trim().length >= 2) {
    score += 15;
  } else {
    missingHints.push("add your career interest");
  }

  if (profile.skills.length >= 3) {
    score += 15;
  } else if (profile.skills.length > 0) {
    score += 8;
    missingHints.push("add at least 3 core skills");
  } else {
    missingHints.push("add your core skills");
  }

  const connectedLinksCount = [
    profile.linkedinUrl,
    profile.githubUrl,
    profile.portfolioUrl,
    profile.codingProfileUrl,
  ].filter((url) => Boolean(normalizeSafeExternalUrl(url))).length;

  if (connectedLinksCount >= 2) {
    score += 15;
  } else if (connectedLinksCount === 1) {
    score += 8;
    missingHints.push("connect one more social or coding profile");
  } else {
    missingHints.push("connect LinkedIn or GitHub");
  }

  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const nextHint =
    clamped >= 100
      ? "Your personal portfolio profile is 100% complete."
      : `Next step: ${missingHints[0] ?? "fill in your remaining details"} to complete your profile.`;

  return { percent: clamped, nextHint };
}

export function buildEducationSummary(profile: UserProfileData): string {
  const parts: string[] = [];
  if (profile.degreeAndBranch.trim()) {
    parts.push(profile.degreeAndBranch.trim());
  }
  if (profile.collegeName.trim()) {
    parts.push(profile.collegeName.trim());
  }

  const yearParts: string[] = [];
  if (profile.currentYear.trim()) {
    yearParts.push(profile.currentYear.trim());
  }
  if (profile.graduationYear.trim()) {
    const rawGrad = profile.graduationYear.trim();
    yearParts.push(
      rawGrad.toLowerCase().includes("class") ? rawGrad : `Class of ${rawGrad}`
    );
  }
  if (yearParts.length > 0) {
    parts.push(yearParts.join(" · "));
  }
  if (profile.cgpa.trim()) {
    parts.push(profile.cgpa.trim());
  }

  return parts.join(" — ");
}

import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import type {
  AnalyzeSkillGapsRequest,
  CareerPathAnalysisResult,
  CourseDifficulty,
  CoursePricingType,
  DailyStudyHours,
  GenerateRoadmapRequest,
  GroundingSource,
  JobCategory,
  JobOpportunity,
  LiveCoursesAndJobsPayload,
  LiveCoursesAndJobsRequest,
  PersonalizedRoadmapSchedule,
  RecommendedCourse,
  RoadmapDayTask,
  RoadmapDurationMonths,
  RoadmapPhase,
  RoadmapWeek,
  SkillGapItem,
  SkillGapLevelTag,
  StudyDaysPerWeek,
} from "./src/types/career.ts";
import {
  ensureMinimumCoursesAndJobs,
  generateLocalCareerAnalysis,
  isCoreTargetRole,
} from "./src/data/careerCatalog.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";
const MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];
const PRIMARY_MODEL = "gemini-2.5-flash";
const SECONDARY_MODEL = "gemini-2.5-flash-lite";
const TERTIARY_MODEL = "gemini-4-hydrogen";
const QUATERNARY_MODEL = "gemini-3.5-flash-lite";

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
    .replace(/^["'`]+|["'`,;]+$/g, "")
    .trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 45000,
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getFileExtension(filename: string): string {
  const lower = filename.trim().toLowerCase();
  const lastDot = lower.lastIndexOf(".");
  return lastDot >= 0 ? lower.slice(lastDot) : "";
}

async function extractPdfText(buffer: Buffer): Promise<string> {
  try {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: true });
    const cleaned = String(text ?? "")
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    if (cleaned.length > 0) {
      return cleaned;
    }
  } catch {
    // Fall back to printable ASCII extraction for malformed or image-only PDFs
  }

  return buffer
    .toString("latin1")
    .replace(/[^\x20-\x7E\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function extractDocText(buffer: Buffer, ext: string): Promise<string> {
  if (ext === ".pdf") {
    return extractPdfText(buffer);
  }

  if (ext === ".docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  try {
    const result = await mammoth.extractRawText({ buffer });
    if (result.value.trim().length > 20) {
      return result.value.trim();
    }
  } catch {
    // Fall back to printable text extraction for legacy .doc files
  }

  return buffer
    .toString("latin1")
    .replace(/[^\x20-\x7E\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function normalizeLevelTag(value: unknown): SkillGapLevelTag {
  if (
    value === "Quick Win" ||
    value === "Core Focus" ||
    value === "Next Step"
  ) {
    return value;
  }
  const lower = String(value ?? "").toLowerCase();
  if (lower.includes("quick") || lower.includes("easy") || lower.includes("win")) {
    return "Quick Win";
  }
  if (lower.includes("core") || lower.includes("crit") || lower.includes("high")) {
    return "Core Focus";
  }
  return "Next Step";
}

function normalizeDifficulty(value: unknown): CourseDifficulty {
  if (
    value === "Beginner" ||
    value === "Intermediate" ||
    value === "Advanced"
  ) {
    return value;
  }
  const lower = String(value ?? "").toLowerCase();
  if (lower.includes("adv")) return "Advanced";
  if (lower.includes("beg") || lower.includes("intro")) return "Beginner";
  return "Intermediate";
}

function toCleanStringArray(value: unknown, maxItems: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => String(item ?? "").trim())
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function sanitizeRoadmapSchedule(
  rawWeeks: unknown,
  durationMonths: RoadmapDurationMonths,
  daysPerWeek: StudyDaysPerWeek,
  dailyHours: DailyStudyHours
): PersonalizedRoadmapSchedule {
  const maxWeeks = durationMonths === 9 ? 9 : durationMonths === 6 ? 6 : 4;
  const weeks: RoadmapWeek[] = Array.isArray(rawWeeks)
    ? rawWeeks
        .map((week, idx) => {
          const obj = (week ?? {}) as Record<string, unknown>;
          const fallbackMonth = Math.min(
            durationMonths,
            Math.max(1, Math.ceil(((idx + 1) / maxWeeks) * durationMonths))
          );
          const monthNumber =
            Number.isFinite(Number(obj.monthNumber)) &&
            Number(obj.monthNumber) >= 1
              ? Math.min(durationMonths, Math.round(Number(obj.monthNumber)))
              : fallbackMonth;

          const rawDays = Array.isArray(obj.days) ? obj.days : [];
          const days: RoadmapDayTask[] = rawDays
            .map((day, dayIdx) => {
              const d = (day ?? {}) as Record<string, unknown>;
              return {
                dayNumber: dayIdx + 1,
                topic: String(d.topic ?? "").trim(),
                action: String(d.action ?? "").trim(),
              };
            })
            .filter((d) => d.topic.length > 0 && d.action.length > 0)
            .slice(0, daysPerWeek);

          return {
            monthNumber,
            weekNumber: idx + 1,
            weekTitle:
              String(obj.weekTitle ?? `Week ${idx + 1} Sprint`).trim() ||
              `Week ${idx + 1} Sprint`,
            focusArea: String(obj.focusArea ?? "").trim(),
            days,
          };
        })
        .filter((w) => w.days.length > 0)
        .slice(0, maxWeeks)
    : [];

  return {
    durationMonths,
    daysPerWeek,
    dailyHours,
    weeks,
  };
}

function sanitizeCourseUrl(_rawUrl: unknown): string | null {
  // Always return null so the client constructs clean, instant-opening direct
  // platform catalog/search URLs (zero guessed deep slugs, zero slow redirect wrappers, zero 404s).
  return null;
}

function normalizePricingType(
  rawPricing: unknown,
  platform: string
): CoursePricingType {
  const upper = String(rawPricing ?? "").trim().toUpperCase();
  if (upper === "FREE") return "FREE";
  if (upper === "PAID") return "PAID";
  const lowerPlatform = platform.toLowerCase();
  if (
    lowerPlatform.includes("freecodecamp") ||
    lowerPlatform.includes("nptel") ||
    lowerPlatform.includes("mit") ||
    lowerPlatform.includes("stanford") ||
    lowerPlatform.includes("microsoft learn") ||
    lowerPlatform.includes("fast.ai") ||
    lowerPlatform.includes("kaggle")
  ) {
    return "FREE";
  }
  return "PAID";
}

function normalizeJobCategory(rawCategory: unknown, level: string): JobCategory {
  const lowerCat = String(rawCategory ?? "").trim().toLowerCase();
  if (lowerCat === "entry" || lowerCat.includes("intern")) return "entry";
  if (lowerCat === "fulltime" || lowerCat.includes("full")) return "fulltime";
  const lowerLevel = level.toLowerCase();
  if (
    lowerLevel.includes("intern") ||
    lowerLevel.includes("entry") ||
    lowerLevel.includes("junior") ||
    lowerLevel.includes("fresher") ||
    lowerLevel.includes("trainee")
  ) {
    return "entry";
  }
  return "fulltime";
}

function getIsoWeekKey(date = new Date()): string {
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

function sanitizeRecommendedCourses(
  rawCourses: unknown,
  targetRole: string
): RecommendedCourse[] {
  if (!Array.isArray(rawCourses)) return [];
  return rawCourses
    .map((course) => {
      const obj = (course ?? {}) as Record<string, unknown>;
      const title = String(obj.title ?? "").trim();
      const platform = String(obj.platform ?? "Coursera").trim() || "Coursera";
      const skillsFromArray = toCleanStringArray(obj.skillsCovered, 2);
      const fallbackSkill = String(obj.skillCovered ?? "").trim();
      const skillsCovered =
        skillsFromArray.length > 0
          ? skillsFromArray
          : fallbackSkill
            ? [fallbackSkill]
            : [targetRole];

      return {
        title,
        platform,
        pricingType: normalizePricingType(obj.pricingType, platform),
        difficulty: normalizeDifficulty(obj.difficulty),
        duration: String(obj.duration ?? "4 Weeks").trim() || "4 Weeks",
        skillsCovered,
        courseUrl: sanitizeCourseUrl(obj.courseUrl),
        searchQuery:
          String(obj.searchQuery ?? `${title} ${platform}`).trim() ||
          `${title} ${platform}`,
      };
    })
    .filter((c) => c.title.length > 0)
    .slice(0, 16);
}

function sanitizeJobOpportunities(rawJobs: unknown): JobOpportunity[] {
  if (!Array.isArray(rawJobs)) return [];
  return rawJobs
    .map((job) => {
      const obj = (job ?? {}) as Record<string, unknown>;
      const level = String(obj.level ?? "Full-Time").trim() || "Full-Time";
      return {
        roleTitle: String(obj.roleTitle ?? "").trim(),
        category: normalizeJobCategory(obj.category, level),
        level,
        companyType: String(obj.companyType ?? "Technology Companies").trim(),
        location:
          String(obj.location ?? "Bengaluru / Remote").trim() ||
          "Bengaluru / Remote",
        salaryRange: String(obj.salaryRange ?? "₹10–18 LPA").trim(),
        matchedSkills: toCleanStringArray(obj.matchedSkills, 6),
        skillsToLearn: toCleanStringArray(obj.skillsToLearn, 2),
        fitNote: String(obj.fitNote ?? "").trim(),
      };
    })
    .filter((j) => j.roleTitle.length > 0)
    .slice(0, 8);
}

function sanitizeAnalysisResult(
  raw: Record<string, unknown>,
  targetRole: string
): CareerPathAnalysisResult {
  const rawScore = Number(raw.readinessScore);
  const readinessScore = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, Math.round(rawScore)))
    : 58;

  const rawSummary = raw.summary ?? raw.candidateSummary;
  const summary =
    typeof rawSummary === "string" && rawSummary.trim()
      ? rawSummary.trim()
      : `You already have a solid base for ${targetRole}. Focus on a few practical skills next to feel interview-ready.`;

  const strengths = toCleanStringArray(
    raw.existingStrengths ?? raw.strengths,
    6
  );

  const tagOrder: Record<SkillGapLevelTag, number> = {
    "Core Focus": 0,
    "Quick Win": 1,
    "Next Step": 2,
  };

  const skillGaps: SkillGapItem[] = Array.isArray(raw.skillGaps)
    ? raw.skillGaps
        .map((item) => {
          const obj = (item ?? {}) as Record<string, unknown>;
          return {
            skill: String(obj.skill ?? obj.skillName ?? "").trim(),
            levelTag: normalizeLevelTag(obj.levelTag ?? obj.priority),
            whatToLearn: String(obj.whatToLearn ?? "").trim(),
            howToImprove: String(
              obj.howToImprove ?? obj.improvementTip ?? ""
            ).trim(),
          };
        })
        .filter((g) => g.skill.length > 0 && g.whatToLearn.length > 0)
        .sort((a, b) => tagOrder[a.levelTag] - tagOrder[b.levelTag])
        .slice(0, 5)
    : [];

  const rawPhases = Array.isArray(raw.roadmapPhases)
    ? raw.roadmapPhases
    : Array.isArray(raw.roadmap)
      ? raw.roadmap
      : [];

  const roadmap: RoadmapPhase[] = rawPhases
    .map((phase, index) => {
      const obj = (phase ?? {}) as Record<string, unknown>;
      return {
        phaseNumber:
          Number.isFinite(Number(obj.phaseNumber)) &&
          Number(obj.phaseNumber) > 0
            ? Math.round(Number(obj.phaseNumber))
            : index + 1,
        phaseTitle:
          String(obj.phaseTitle ?? `Phase ${index + 1}`).trim() ||
          `Phase ${index + 1}`,
        duration:
          String(obj.duration ?? `Month ${index + 1}`).trim() ||
          `Month ${index + 1}`,
        milestones: toCleanStringArray(obj.milestones, 6),
        topics: toCleanStringArray(obj.topics, 6),
        projectIdeas: toCleanStringArray(obj.projectIdeas, 4),
      };
    })
    .filter(
      (p) =>
        p.milestones.length > 0 ||
        p.topics.length > 0 ||
        p.projectIdeas.length > 0
    )
    .slice(0, 3);

  const directSchedule = sanitizeRoadmapSchedule(
    raw.roadmapScheduleWeeks,
    3,
    5,
    1.5
  );

  const roadmapSchedule =
    directSchedule.weeks.length > 0
      ? directSchedule
      : buildScheduleFromPhases({
          targetRole,
          phases: roadmap,
          skillGaps,
          durationMonths: 3,
          daysPerWeek: 5,
          dailyHours: 1.5,
        });

  const sanitizedCourses = sanitizeRecommendedCourses(
    raw.recommendedCourses,
    targetRole
  );

  const sanitizedJobs = sanitizeJobOpportunities(raw.jobOpportunities);

  const enriched = ensureMinimumCoursesAndJobs({
    targetRole,
    courses: sanitizedCourses,
    jobs: sanitizedJobs,
    strengths,
    skillGaps,
  });

  return {
    targetRole,
    readinessScore,
    summary,
    strengths,
    skillGaps,
    roadmap,
    roadmapSchedule,
    recommendedCourses: enriched.recommendedCourses,
    jobOpportunities: enriched.jobOpportunities,
  };
}

function isTransientGeminiError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? error.message.toLowerCase()
      : String(error).toLowerCase();
  const status =
    typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status?: unknown }).status)
      : 0;
  return (
    status === 503 ||
    status === 500 ||
    status === 504 ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("econnreset") ||
    msg.includes("etimedout")
  );
}

function isQuotaGeminiError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? error.message.toLowerCase()
      : String(error).toLowerCase();
  const status =
    typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status?: unknown }).status)
      : 0;
  return (
    status === 429 ||
    msg.includes("resource_exhausted") ||
    msg.includes("quota") ||
    msg.includes("429")
  );
}

function stripJsonFences(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  }
  return trimmed;
}

function formatGeminiError(error: unknown): {
  status: number;
  message: string;
  diagnosticReason: string;
} {
  const rawMessage =
    error instanceof Error ? error.message : "Unable to complete AI analysis.";
  const upper = rawMessage.toUpperCase();
  const statusCode =
    typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status?: unknown }).status)
      : 0;

  if (upper.includes("GEMINI_API_KEY")) {
    return {
      status: 403,
      message:
        "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets and retry.",
      diagnosticReason: "Missing API Key (GEMINI_API_KEY not configured)",
    };
  }

  if (
    statusCode === 403 ||
    upper.includes("API_KEY_INVALID") ||
    upper.includes("PERMISSION_DENIED")
  ) {
    return {
      status: 403,
      message:
        "The configured Gemini API key was rejected. Verify your API key in Settings > Secrets and retry.",
      diagnosticReason: `Invalid or Unauthorized API Key (${statusCode || 403})`,
    };
  }

  if (
    statusCode === 429 ||
    upper.includes("RESOURCE_EXHAUSTED") ||
    upper.includes("QUOTA") ||
    upper.includes("429")
  ) {
    return {
      status: 429,
      message:
        "Gemini API quota limit reached. Wait a moment and retry, or check your key's tier in Settings > Secrets.",
      diagnosticReason: "API Quota Exceeded (429)",
    };
  }

  if (
    statusCode === 504 ||
    upper.includes("TIMED OUT") ||
    upper.includes("ABORT") ||
    upper.includes("ETIMEDOUT")
  ) {
    return {
      status: 504,
      message:
        "The AI model took too long to analyze your resume. Please retry—it usually succeeds right away.",
      diagnosticReason: "Response Timeout (504)",
    };
  }

  if (
    statusCode === 503 ||
    upper.includes("UNAVAILABLE") ||
    upper.includes("HIGH DEMAND") ||
    upper.includes("OVERLOADED") ||
    upper.includes("503")
  ) {
    return {
      status: 503,
      message:
        "Gemini is momentarily experiencing high demand. Please click Retry in a few seconds.",
      diagnosticReason: "Model Unavailable / High Demand (503)",
    };
  }

  if (statusCode === 404 || upper.includes("NOT_FOUND") || upper.includes("404")) {
    return {
      status: 404,
      message:
        "The requested Gemini model endpoint returned Not Found. Please retry.",
      diagnosticReason: "Model Not Found (404)",
    };
  }

  if (
    error instanceof SyntaxError ||
    upper.includes("JSON") ||
    upper.includes("UNEXPECTED END")
  ) {
    return {
      status: 502,
      message:
        "The AI returned an incomplete response. Please click Retry to generate a fresh analysis.",
      diagnosticReason: "Invalid or Truncated JSON Response (502)",
    };
  }

  if (statusCode === 400 || upper.includes("INVALID_ARGUMENT")) {
    return {
      status: 400,
      message:
        "The uploaded file or request format could not be read by Gemini. Try re-exporting your resume as a clean PDF or DOCX.",
      diagnosticReason: "Invalid Request or Unreadable Document (400)",
    };
  }

  const compactDetail = rawMessage.replace(/\s+/g, " ").trim().slice(0, 120);
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message:
      "We couldn't complete the AI analysis right now. Please click Retry in a moment.",
    diagnosticReason: `API Error (${statusCode || 500}): ${compactDetail}`,
  };
}

const CAREER_PATH_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    readinessScore: {
      type: Type.INTEGER,
      description:
        "Honest readiness percentage from 0 to 100 indicating how ready the candidate currently is for the chosen target job.",
    },
    summary: {
      type: Type.STRING,
      description:
        "Maximum 2 short, warm, encouraging sentences (strictly under 25 words total) highlighting what the candidate already does well and their clear next step.",
    },
    existingStrengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "Strictly evidence-based list of 4 to 6 real skills EXPLICITLY present in the candidate's uploaded resume or profile. NEVER guess or assume unmentioned skills. Keep each item crisp (1 to 3 words each).",
    },
    skillGaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: {
            type: Type.STRING,
            description:
              "Short, clear skill name (2 to 4 words, e.g., 'Docker & Containers').",
          },
          levelTag: {
            type: Type.STRING,
            enum: ["Core Focus", "Quick Win", "Next Step"],
            description:
              "Supportive priority tag: 'Core Focus', 'Quick Win', or 'Next Step'. Never use intimidating wording.",
          },
          whatToLearn: {
            type: Type.STRING,
            description:
              "Exactly 1 crisp, plain-English sentence (max 12–15 words) explaining what to focus on.",
          },
          howToImprove: {
            type: Type.STRING,
            description:
              "Exactly 1 simple, practical action (max 12 words), e.g., 'Containerize one existing Python project this weekend.'",
          },
        },
        required: ["skill", "levelTag", "whatToLearn", "howToImprove"],
      },
      description:
        "Strictly the top 4 to 5 highest-impact skills to build next (never more than 5).",
    },
    roadmapPhases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phaseNumber: {
            type: Type.INTEGER,
            description: "Phase number: 1, 2, or 3.",
          },
          phaseTitle: {
            type: Type.STRING,
            description:
              "Short phase title (3 to 6 words, e.g., 'Core Foundations & Tooling').",
          },
          duration: {
            type: Type.STRING,
            description:
              "Concise timeframe label, e.g., 'Month 1', 'Month 2', or 'Month 3'.",
          },
          milestones: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              "4 to 5 concise, actionable milestones (8 to 14 words each) directly bridging this candidate's skill gaps.",
          },
        },
        required: ["phaseNumber", "phaseTitle", "duration", "milestones"],
      },
      description:
        "Compact 3-Phase Roadmap (exactly 3 phases, 4 to 5 milestones per phase) tailored to the candidate's exact skill gaps.",
    },
    recommendedCourses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description:
              "Real, reputable course title from a trusted education platform.",
          },
          platform: {
            type: Type.STRING,
            description:
              "Trusted platform ONLY: Coursera, DeepLearning.AI, edX, freeCodeCamp, NPTEL, Google Cloud Skills Boost, Microsoft Learn, Stanford/MIT OpenCourseWare, Udemy, or Udacity.",
          },
          pricingType: {
            type: Type.STRING,
            enum: ["FREE", "PAID"],
            description:
              "Course pricing tier: 'FREE' (free courses/audits/OCW/NPTEL/freeCodeCamp/Microsoft Learn) or 'PAID' (paid certificates/specializations/Udemy/Udacity).",
          },
          difficulty: {
            type: Type.STRING,
            enum: ["Beginner", "Intermediate", "Advanced"],
            description: "Course difficulty level.",
          },
          duration: {
            type: Type.STRING,
            description:
              'Estimated duration, e.g. "4 Weeks", "6 Weeks", or "12 Hours".',
          },
          skillsCovered: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              "1 to 2 short tags showing which exact skill gaps this course fixes.",
          },
          searchQuery: {
            type: Type.STRING,
            description:
              "Clean search phrase to locate the exact course on its platform.",
          },
        },
        required: [
          "title",
          "platform",
          "pricingType",
          "difficulty",
          "duration",
          "skillsCovered",
          "searchQuery",
        ],
      },
      description:
        "12 curated courses from trusted platforms ONLY—exactly 6 FREE courses and 6 PAID courses/certifications.",
    },
    jobOpportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          roleTitle: {
            type: Type.STRING,
            description:
              "Realistic job title aligned with the candidate's target path.",
          },
          category: {
            type: Type.STRING,
            enum: ["entry", "fulltime"],
            description:
              "'entry' for Internships & Entry-Level roles, or 'fulltime' for Full-Time / Mid-Level roles.",
          },
          level: {
            type: Type.STRING,
            description:
              'Concise seniority tag, e.g. "Internship", "Entry-Level", or "Full-Time".',
          },
          companyType: {
            type: Type.STRING,
            description:
              'Typical hiring companies or domains, e.g. "Product Startups & AI Teams".',
          },
          location: {
            type: Type.STRING,
            description:
              'Typical work hub / remote tag, e.g. "Bengaluru / Remote" or "Hyderabad / Hybrid".',
          },
          salaryRange: {
            type: Type.STRING,
            description:
              'Realistic Indian market compensation, e.g. "₹12–22 LPA" or "₹35K–60K / mo stipend".',
          },
          matchedSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              "3 to 4 skills for this role that the candidate ALREADY has in their resume.",
          },
          skillsToLearn: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              "1 to 2 key skills to build next for this role.",
          },
          fitNote: {
            type: Type.STRING,
            description:
              "One crisp sentence (max 14 words) on why this role is a strong fit.",
          },
        },
        required: [
          "roleTitle",
          "category",
          "level",
          "companyType",
          "location",
          "salaryRange",
          "matchedSkills",
          "skillsToLearn",
          "fitNote",
        ],
      },
      description:
        "6 realistic job opportunities balanced between 'entry' (3 Internships & Entry-Level) and 'fulltime' (3 Full-Time Roles).",
    },
  },
  required: [
    "readinessScore",
    "summary",
    "existingStrengths",
    "skillGaps",
    "roadmapPhases",
    "recommendedCourses",
    "jobOpportunities",
  ],
};

const ROADMAP_SCHEDULE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    weeks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          monthNumber: {
            type: Type.INTEGER,
            description: "Month number within the selected timeline.",
          },
          weekTitle: {
            type: Type.STRING,
            description:
              "Short, clear week title (3 to 6 words, e.g., 'Containers & Local Deployment').",
          },
          focusArea: {
            type: Type.STRING,
            description:
              "Short 2 to 5 word theme label (e.g., 'Core Foundations', 'Applied Build', 'Capstone & Prep').",
          },
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dayNumber: {
                  type: Type.INTEGER,
                  description: "Sequential study day number starting at 1.",
                },
                topic: {
                  type: Type.STRING,
                  description:
                    "Short bold topic title (4 to 7 words max, no fluff).",
                },
                action: {
                  type: Type.STRING,
                  description:
                    "One short, practical action line (8 to 14 words max) sized for the chosen daily hours.",
                },
              },
              required: ["dayNumber", "topic", "action"],
            },
          },
        },
        required: ["monthNumber", "weekTitle", "focusArea", "days"],
      },
    },
  },
  required: ["weeks"],
};

function isNotFoundGeminiError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? error.message.toLowerCase()
      : String(error).toLowerCase();
  const status =
    typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status?: unknown }).status)
      : 0;
  return status === 404 || msg.includes("not_found") || msg.includes("404");
}

function isRetryableFallbackError(error: unknown): boolean {
  return (
    isQuotaGeminiError(error) ||
    isTransientGeminiError(error) ||
    isNotFoundGeminiError(error)
  );
}

function extractGroundingSources(
  response: {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
      };
    }>;
  }
): GroundingSource[] {
  const sources: GroundingSource[] = [];
  const chunks =
    response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seenUris = new Set<string>();
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (typeof uri === "string" && uri.startsWith("https://")) {
      if (!seenUris.has(uri)) {
        seenUris.add(uri);
        try {
          sources.push({
            title:
              typeof title === "string" && title.trim()
                ? title.trim()
                : new URL(uri).hostname.replace(/^www\./, ""),
            uri,
          });
        } catch {
          // Ignore malformed URI
        }
      }
    }
    if (sources.length >= 6) break;
  }
  return sources;
}

function buildAdaptedRoadmapSchedule(params: {
  targetRole: string;
  skillGaps: Array<{ skill: string; whatToLearn: string }>;
  durationMonths: RoadmapDurationMonths;
  daysPerWeek: StudyDaysPerWeek;
  dailyHours: DailyStudyHours;
}): PersonalizedRoadmapSchedule {
  const { targetRole, skillGaps, durationMonths, daysPerWeek, dailyHours } =
    params;
  const weekCount = durationMonths === 9 ? 9 : durationMonths === 6 ? 6 : 4;
  const gaps =
    skillGaps.length > 0
      ? skillGaps
      : [
          {
            skill: `${targetRole} Core Foundations`,
            whatToLearn: `Core concepts, workflows, and architecture for ${targetRole}.`,
          },
          {
            skill: "Production Engineering & Testing",
            whatToLearn: "Reliable implementation, testing, and clean code habits.",
          },
          {
            skill: "Applied Portfolio Delivery",
            whatToLearn: "End-to-end deployed project with crisp technical documentation.",
          },
        ];

  const dayPatterns = [
    (skill: string, what: string) => ({
      topic: `${skill}: Core Foundations`,
      action: `Study key concepts (${dailyHours} hrs): ${what}`,
    }),
    (skill: string) => ({
      topic: `${skill}: Hands-On Drills`,
      action: `Complete 2 practical exercises implementing ${skill} from scratch.`,
    }),
    (skill: string) => ({
      topic: `${skill}: Mini-Project Feature`,
      action: `Build one focused working module demonstrating ${skill} in a repo.`,
    }),
    (skill: string) => ({
      topic: `${skill}: Edge Cases & Tests`,
      action: `Add clean tests, error handling, and notes for your ${skill} build.`,
    }),
    (skill: string) => ({
      topic: `${skill}: Weekly Checkpoint`,
      action: `Write a crisp README summary and push your ${skill} work to GitHub.`,
    }),
    (skill: string) => ({
      topic: `${skill}: Performance & Polish`,
      action: `Profile and refactor your ${skill} code for production readability.`,
    }),
    (skill: string) => ({
      topic: `${skill}: Interview Walkthrough`,
      action: `Practice explaining your ${skill} architecture tradeoffs in 3 minutes.`,
    }),
  ];

  const weeks: RoadmapWeek[] = Array.from({ length: weekCount }, (_, idx) => {
    const weekNumber = idx + 1;
    const monthNumber = Math.min(
      durationMonths,
      Math.max(1, Math.ceil((weekNumber / weekCount) * durationMonths))
    );
    const gap = gaps[idx % gaps.length];
    const isFinalWeek = weekNumber === weekCount;

    const weekTitle = isFinalWeek
      ? `${targetRole} Portfolio & Readiness`
      : idx < gaps.length
        ? `${gap.skill} Foundations & Practice`
        : `Applied ${gap.skill} Project Sprint`;

    const focusArea = isFinalWeek
      ? "Portfolio & Interview Prep"
      : idx === 0
        ? "Core Foundations"
        : idx < Math.ceil(weekCount * 0.65)
          ? "Core Skill Building"
          : "Applied Project Build";

    const days: RoadmapDayTask[] = Array.from(
      { length: daysPerWeek },
      (_, dayIdx) => {
        const template = dayPatterns[dayIdx % dayPatterns.length];
        const built = template(gap.skill, gap.whatToLearn);
        return {
          dayNumber: dayIdx + 1,
          topic: built.topic,
          action: built.action,
        };
      }
    );

    return {
      weekNumber,
      monthNumber,
      weekTitle,
      focusArea,
      days,
    };
  });

  return {
    durationMonths,
    daysPerWeek,
    dailyHours,
    weeks,
  };
}

function buildScheduleFromPhases(params: {
  targetRole: string;
  phases: RoadmapPhase[];
  skillGaps: SkillGapItem[];
  durationMonths: RoadmapDurationMonths;
  daysPerWeek: StudyDaysPerWeek;
  dailyHours: DailyStudyHours;
}): PersonalizedRoadmapSchedule {
  const {
    targetRole,
    phases,
    skillGaps,
    durationMonths,
    daysPerWeek,
    dailyHours,
  } = params;

  if (phases.length === 0) {
    return buildAdaptedRoadmapSchedule({
      targetRole,
      skillGaps: skillGaps.map((g) => ({
        skill: g.skill,
        whatToLearn: g.whatToLearn,
      })),
      durationMonths,
      daysPerWeek,
      dailyHours,
    });
  }

  const weekCount = durationMonths === 9 ? 9 : durationMonths === 6 ? 6 : 4;
  const allMilestones: Array<{
    phaseTitle: string;
    milestone: string;
    monthNumber: number;
  }> = [];

  phases.forEach((phase, idx) => {
    const phaseMonth = Math.min(durationMonths, idx + 1);
    const items =
      phase.milestones.length > 0
        ? phase.milestones
        : phase.topics.length > 0
          ? phase.topics
          : [`Build core fluency for ${phase.phaseTitle}`];
    items.forEach((milestone) => {
      allMilestones.push({
        phaseTitle: phase.phaseTitle,
        milestone,
        monthNumber: phaseMonth,
      });
    });
  });

  const weeks: RoadmapWeek[] = Array.from({ length: weekCount }, (_, wIdx) => {
    const phase = phases[Math.min(phases.length - 1, Math.floor((wIdx / weekCount) * phases.length))];
    const monthNumber = Math.min(
      durationMonths,
      Math.max(1, Math.ceil(((wIdx + 1) / weekCount) * durationMonths))
    );
    const phaseMilestones =
      phase.milestones.length > 0
        ? phase.milestones
        : allMilestones.map((m) => m.milestone);

    const days: RoadmapDayTask[] = Array.from(
      { length: daysPerWeek },
      (_, dIdx) => {
        const milestone =
          phaseMilestones[(wIdx + dIdx) % phaseMilestones.length] ||
          allMilestones[(wIdx * daysPerWeek + dIdx) % allMilestones.length]
            ?.milestone ||
          `Practice ${targetRole} fundamentals`;
        const cleanTopic =
          milestone.length > 48
            ? `${milestone.slice(0, 45).trimEnd()}...`
            : milestone;
        return {
          dayNumber: dIdx + 1,
          topic: cleanTopic,
          action: `${milestone} (${dailyHours} hrs focused session).`,
        };
      }
    );

    return {
      weekNumber: wIdx + 1,
      monthNumber,
      weekTitle: phase.phaseTitle,
      focusArea: phase.duration || `Phase ${phase.phaseNumber}`,
      days,
    };
  });

  return {
    durationMonths,
    daysPerWeek,
    dailyHours,
    weeks,
  };
}

interface FallbackGenerationResult {
  text: string;
  modelUsed: string;
  groundedWithSearch: boolean;
  sources: GroundingSource[];
}

/**
 * Unified Gemini generator with automatic multi-model fallback chain
 * across active high-quota models and maxOutputTokens: 8192 to prevent JSON truncation.
 */
async function generateWithFallback(
  ai: GoogleGenAI,
  params: {
    parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    >;
    systemInstruction: string;
    responseSchema: Record<string, unknown>;
    preferLiteFirst?: boolean;
    useGoogleSearch?: boolean;
  }
): Promise<FallbackGenerationResult> {
  const modelChain = params.preferLiteFirst
    ? [PRIMARY_MODEL, SECONDARY_MODEL, QUATERNARY_MODEL, TERTIARY_MODEL]
    : [PRIMARY_MODEL, SECONDARY_MODEL, TERTIARY_MODEL, QUATERNARY_MODEL];

  const runSingleModel = async (
    modelName: string,
    withSearch: boolean
  ): Promise<FallbackGenerationResult> => {
    const timeoutMs = 45000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: modelName,
          contents: { parts: params.parts },
          config: {
            abortSignal: controller.signal,
            systemInstruction: params.systemInstruction,
            responseMimeType: "application/json",
            responseSchema: params.responseSchema,
            maxOutputTokens: 8192,
            ...(withSearch ? { tools: [{ googleSearch: {} }] } : {}),
            ...(modelName === TERTIARY_MODEL
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        }),
        new Promise<never>((_resolve, reject) =>
          setTimeout(
            () => reject(new Error(`Model ${modelName} timed out (504)`)),
            timeoutMs
          )
        ),
      ]);

      const text = stripJsonFences(response.text ?? "");
      if (!text) {
        throw new Error(`Empty response from ${modelName}`);
      }

      return {
        text,
        modelUsed: modelName,
        groundedWithSearch: withSearch,
        sources: withSearch ? extractGroundingSources(response) : [],
      };
    } finally {
      clearTimeout(timer);
    }
  };

  const runChainPass = async (): Promise<FallbackGenerationResult> => {
    let lastError: unknown = null;

    if (params.useGoogleSearch) {
      for (const modelName of modelChain) {
        try {
          return await runSingleModel(modelName, true);
        } catch (err) {
          lastError = err;
          if (!isRetryableFallbackError(err)) {
            throw err;
          }
        }
      }
    }

    for (const modelName of modelChain) {
      try {
        return await runSingleModel(modelName, false);
      } catch (err) {
        lastError = err;
        if (!isRetryableFallbackError(err)) {
          throw err;
        }
      }
    }

    throw lastError ?? new Error("All Gemini models are currently busy.");
  };

  try {
    return await runChainPass();
  } catch (firstPassError) {
    if (!isTransientGeminiError(firstPassError)) {
      throw firstPassError;
    }

    await new Promise((resolve) => setTimeout(resolve, 1500));
    return await runChainPass();
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));

  // Local-only resume text extractor (PDF via unpdf, DOCX via mammoth) — ZERO Gemini API calls
  app.post("/api/extract-resume-text", async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        name?: string;
        base64Data?: string;
      };
      const fileName = typeof body.name === "string" ? body.name.trim() : "";
      const rawBase64 =
        typeof body.base64Data === "string" ? body.base64Data.trim() : "";

      if (!fileName || !rawBase64) {
        return res.status(400).json({ error: "Missing resume file payload." });
      }

      const ext = getFileExtension(fileName);
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        return res.status(400).json({
          error: "Unsupported file format. Please upload PDF, DOC, or DOCX.",
        });
      }

      const cleanBase64 = (
        rawBase64.includes(",") ? rawBase64.split(",").pop() ?? "" : rawBase64
      ).replace(/\s+/g, "");
      const fileBuffer = Buffer.from(cleanBase64, "base64");

      if (fileBuffer.length === 0) {
        return res.status(400).json({ error: "Uploaded file is empty." });
      }
      if (fileBuffer.length > MAX_RESUME_BYTES) {
        return res
          .status(400)
          .json({ error: "Resume file exceeds the 10 MB size limit." });
      }

      const text = await extractDocText(fileBuffer, ext);
      return res.json({ text });
    } catch {
      return res.json({ text: "" });
    }
  });

  app.post("/api/analyze-skill-gaps", async (req, res) => {
    let extractedResumeTextForFallback = "";
    let parsedTargetRole = "Software Developer (SDE)";
    let parsedMode: "resume" | "manual" = "manual";
    let parsedProfile: AnalyzeSkillGapsRequest["profile"];

    try {
      const body = (req.body ?? {}) as Partial<AnalyzeSkillGapsRequest>;
      const targetRole =
        typeof body.targetRole === "string" ? body.targetRole.trim() : "";
      parsedTargetRole = targetRole || parsedTargetRole;

      if (targetRole.length < 2 || targetRole.length > 120) {
        return res.status(400).json({
          error: "Please specify a valid target job role (2–120 characters).",
        });
      }

      if (body.mode !== "resume" && body.mode !== "manual") {
        return res.status(400).json({
          error: "Invalid analysis mode. Expected 'resume' or 'manual'.",
        });
      }
      parsedMode = body.mode;
      parsedProfile = body.profile;

      // FAST PATH: Instant Local-First Engine for all 9 Core Built-In Target Jobs (Zero Gemini API Calls)
      if (isCoreTargetRole(targetRole)) {
        let localResumeText = "";
        if (body.mode === "resume" && body.resumeFile) {
          const clientText =
            typeof body.resumeFile.extractedText === "string"
              ? body.resumeFile.extractedText.trim()
              : "";
          if (clientText.length >= 25) {
            localResumeText = clientText;
          } else if (typeof body.resumeFile.base64Data === "string") {
            const ext = getFileExtension(body.resumeFile.name || ".pdf");
            const cleanBase64 = (
              body.resumeFile.base64Data.includes(",")
                ? body.resumeFile.base64Data.split(",").pop() ?? ""
                : body.resumeFile.base64Data
            ).replace(/\s+/g, "");
            const fileBuffer = Buffer.from(cleanBase64, "base64");
            if (fileBuffer.length > 0 && fileBuffer.length <= MAX_RESUME_BYTES) {
              localResumeText = await extractDocText(fileBuffer, ext);
            }
          }
        }

        const localResult = generateLocalCareerAnalysis({
          targetRole,
          resumeText: localResumeText,
          profile: body.mode === "manual" ? body.profile : undefined,
        });
        return res.json(localResult);
      }

      const systemInstruction = [
        "You are a rigorous, supportive technical career evaluator and learning architect.",
        "Read EVERY single line of the attached resume (PDF/DOCX) or candidate profile—including name, college, CGPA, programming languages, frameworks, libraries, tools, projects, internships, work experience, and certifications.",
        "STRICT GROUNDING RULES (NON-NEGOTIABLE):",
        "1. Evidence-Based Extraction Only: Every item in 'existingStrengths' MUST be explicitly present in the candidate's uploaded resume or manual profile. NEVER invent, guess, or assume unmentioned skills.",
        "2. True Delta Calculation: Compare the candidate's exact extracted skills, project depth, and experience against real-world industry hiring standards for the chosen Target Job Role to calculate an honest, calibrated 'readinessScore' (0–100) and pinpoint the exact top 4–5 missing 'skillGaps'. NEVER list a skill the candidate already demonstrates strongly as a gap.",
        "3. Compact, Tailored Single-Call Output: Keep every string crisp and concise so the complete JSON response stays fast and never truncates.",
        "Generate ALL FOUR sections in this SINGLE unified JSON response:",
        "(1) Skill Gap Analysis: 'readinessScore' (0–100), 'summary' (max 2 short encouraging sentences under 25 words total referencing their real background), 'existingStrengths' (4–6 skills explicitly found in the resume, 1–3 words each), 'skillGaps' (top 4–5 highest-impact missing skills, 1 short sentence each for 'whatToLearn' and 'howToImprove').",
        "(2) 3-Phase Roadmap: 'roadmapPhases' (exactly 3 phases with 'phaseNumber' 1–3, concise 'phaseTitle', 'duration', and 4–5 crisp actionable 'milestones' per phase directly targeting their identified skillGaps).",
        "(3) Recommended Courses: 12 real courses (6 FREE + 6 PAID) ONLY from trusted platforms (Coursera, DeepLearning.AI, edX, freeCodeCamp, NPTEL, Google Cloud Skills Boost, Microsoft Learn, Stanford Online, MIT OpenCourseWare, Kaggle Learn, fast.ai, Udemy, Udacity) with duration and 1–2 skillsCovered tags matching their skillGaps.",
        "(4) Relevant Job Opportunities: 6 realistic Indian-market roles (3 Internships & Entry-Level with category='entry' and 3 Full-Time Roles with category='fulltime') with ₹ LPA or monthly internship stipend, location, matchedSkills taken strictly from the candidate's real resume, and 1–2 skillsToLearn from their skillGaps.",
        "Return ONLY valid JSON conforming to the responseSchema.",
      ].join(" ");

      const parts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (body.mode === "resume") {
        const resumeFile = body.resumeFile;
        const clientExtractedText =
          typeof resumeFile?.extractedText === "string"
            ? resumeFile.extractedText.trim()
            : "";
        const hasBase64 =
          typeof resumeFile?.base64Data === "string" &&
          resumeFile.base64Data.trim().length > 0;

        if (
          !resumeFile ||
          typeof resumeFile.name !== "string" ||
          (!clientExtractedText && !hasBase64)
        ) {
          return res.status(400).json({
            error: "Please upload a valid resume file before running analysis.",
            diagnosticReason: "Missing Resume Payload (400)",
          });
        }

        const ext = getFileExtension(resumeFile.name);
        if (!ALLOWED_EXTENSIONS.includes(ext)) {
          return res.status(400).json({
            error:
              "Unsupported file format. Please upload a PDF, DOC, or DOCX resume.",
            diagnosticReason: `Unsupported File Extension (${ext || "unknown"})`,
          });
        }

        if (ext === ".pdf") {
          const cleanBase64 = (
            (resumeFile.base64Data ?? "").includes(",")
              ? (resumeFile.base64Data ?? "").split(",").pop() ?? ""
              : (resumeFile.base64Data ?? "")
          ).replace(/\s+/g, "");

          const fileBuffer = Buffer.from(cleanBase64, "base64");
          if (fileBuffer.length === 0) {
            return res.status(400).json({
              error: "The uploaded PDF resume file appears to be empty.",
              diagnosticReason: "Empty PDF File (400)",
            });
          }
          if (fileBuffer.length > MAX_RESUME_BYTES) {
            return res.status(400).json({
              error: "Resume file exceeds the 10 MB size limit.",
              diagnosticReason: "File Size Limit Exceeded (413)",
            });
          }

          // Pre-extract text via unpdf for seamless deterministic fallback if Gemini is rate-limited/unconfigured
          extractedResumeTextForFallback = await extractPdfText(fileBuffer);

          parts.push({
            inlineData: {
              mimeType: "application/pdf",
              data: cleanBase64,
            },
          });
          parts.push({
            text: `Read EVERY line of the attached PDF resume (name, college, CGPA, languages, frameworks, tools, projects, internships, certifications). Ground EVERY strength strictly in what is explicitly written in this PDF, calculate the true delta against real hiring expectations for Target Job "${targetRole}", and generate ALL FOUR compact sections in JSON: readinessScore (0-100), summary (<=25 words), 4-6 evidence-based existingStrengths, top 4-5 missing skillGaps, 3 roadmapPhases (4-5 milestones each), 12 trusted courses (6 FREE + 6 PAID), and 6 Indian-market jobOpportunities (3 entry + 3 fulltime).`,
          });
        } else {
          let extractedText = clientExtractedText;
          if (!extractedText && hasBase64) {
            const cleanBase64 = (
              (resumeFile.base64Data ?? "").includes(",")
                ? (resumeFile.base64Data ?? "").split(",").pop() ?? ""
                : (resumeFile.base64Data ?? "")
            ).replace(/\s+/g, "");
            const fileBuffer = Buffer.from(cleanBase64, "base64");
            if (fileBuffer.length > MAX_RESUME_BYTES) {
              return res.status(400).json({
                error: "Resume file exceeds the 10 MB size limit.",
                diagnosticReason: "File Size Limit Exceeded (413)",
              });
            }
            extractedText = await extractDocText(fileBuffer, ext);
          }

          if (extractedText.length < 25) {
            return res.status(400).json({
              error:
                "Could not extract readable text from this file. Please export your resume as a PDF or DOCX and try again.",
              diagnosticReason: "Empty or Unreadable Document Text (400)",
            });
          }

          extractedResumeTextForFallback = extractedText;

          parts.push({
            text: [
              `Target Job: ${targetRole}`,
              "",
              "<candidate_resume>",
              extractedText.slice(0, 30000),
              "</candidate_resume>",
              "",
              `Read EVERY line of the candidate resume above. Ground EVERY strength strictly in what is explicitly written in this resume, calculate the true delta against real hiring expectations for Target Job "${targetRole}", and generate ALL FOUR compact sections in JSON: readinessScore (0-100), summary (<=25 words), 4-6 evidence-based existingStrengths, top 4-5 missing skillGaps, 3 roadmapPhases (4-5 milestones each), 12 trusted courses (6 FREE + 6 PAID), and 6 Indian-market jobOpportunities (3 entry + 3 fulltime).`,
            ].join("\n"),
          });
        }
      } else {
        const profile = body.profile;
        if (!profile) {
          return res.status(400).json({
            error: "Profile details are required for manual analysis.",
            diagnosticReason: "Missing Manual Profile (400)",
          });
        }

        const fullName = String(profile.fullName ?? "").trim().slice(0, 120);
        const education = String(profile.education ?? "").trim().slice(0, 240);
        const projects = String(profile.projects ?? "").trim().slice(0, 2000);
        const experience = String(profile.experience ?? "")
          .trim()
          .slice(0, 2000);
        const skills = Array.isArray(profile.skills)
          ? profile.skills
              .map((s) => String(s ?? "").trim().slice(0, 60))
              .filter((s) => s.length > 0)
              .slice(0, 25)
          : [];

        if (fullName.length < 2 || education.length < 2 || skills.length === 0) {
          return res.status(400).json({
            error:
              "Please complete your name, education, and at least one skill.",
            diagnosticReason: "Incomplete Manual Profile Fields (400)",
          });
        }

        parts.push({
          text: [
            `Target Job: ${targetRole}`,
            "",
            "<candidate_profile>",
            `Name: ${fullName}`,
            `Education: ${education}`,
            `Skills: ${skills.join(", ")}`,
            projects ? `Projects: ${projects}` : "Projects: None listed",
            experience
              ? `Experience: ${experience}`
              : "Experience: None listed",
            "</candidate_profile>",
            "",
            `Evaluate this candidate profile with strict evidence grounding. List ONLY explicitly provided skills in existingStrengths, calculate the true delta against Target Job "${targetRole}", and generate ALL FOUR compact sections in JSON: readinessScore (0-100), summary (<=25 words), 4-6 evidence-based existingStrengths, top 4-5 missing skillGaps, 3 roadmapPhases (4-5 milestones each), 12 trusted courses (6 FREE + 6 PAID), and 6 Indian-market jobOpportunities (3 entry + 3 fulltime).`,
          ].join("\n"),
        });
      }

      const ai = createGeminiClient();
      const { text: rawText } = await generateWithFallback(ai, {
        parts,
        systemInstruction,
        responseSchema: CAREER_PATH_RESPONSE_SCHEMA,
        preferLiteFirst: false,
        useGoogleSearch: false,
      });

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const normalized = sanitizeAnalysisResult(parsed, targetRole);
      return res.json(normalized);
    } catch {
      // Seamless deterministic resume-keyword matching fallback for custom roles if Gemini hits quota/missing key
      const localFallback = generateLocalCareerAnalysis({
        targetRole: parsedTargetRole,
        resumeText: extractedResumeTextForFallback,
        profile: parsedMode === "manual" ? parsedProfile : undefined,
      });
      return res.json(localFallback);
    }
  });

  app.post("/api/generate-roadmap", async (req, res) => {
    try {
      const body = (req.body ?? {}) as Partial<GenerateRoadmapRequest>;
      const targetRole =
        typeof body.targetRole === "string" ? body.targetRole.trim() : "";

      if (targetRole.length < 2 || targetRole.length > 120) {
        return res.status(400).json({
          error: "Please specify a valid target job role.",
        });
      }

      const durationMonths: RoadmapDurationMonths =
        body.durationMonths === 6 || body.durationMonths === 9
          ? body.durationMonths
          : 3;
      const daysPerWeek: StudyDaysPerWeek =
        body.daysPerWeek === 3 || body.daysPerWeek === 7 ? body.daysPerWeek : 5;
      const dailyHours: DailyStudyHours = body.dailyHours === 2 ? 2 : 1.5;

      const strengths = toCleanStringArray(body.strengths, 8);
      const skillGaps = Array.isArray(body.skillGaps)
        ? body.skillGaps
            .map((g) => ({
              skill: String(g?.skill ?? "").trim(),
              whatToLearn: String(g?.whatToLearn ?? "").trim(),
            }))
            .filter((g) => g.skill.length > 0)
            .slice(0, 6)
        : [];

      const weekCount =
        durationMonths === 9 ? 9 : durationMonths === 6 ? 6 : 4;
      const paceLabel =
        durationMonths === 3
          ? "Fast-Track (3 Months)"
          : durationMonths === 6
            ? "Balanced (6 Months)"
            : "Deep Mastery (9 Months)";

      const systemInstruction = [
        "You are a concise, practical learning schedule architect.",
        "Build a clean, calm, day-by-day study roadmap tailored to the candidate's target job, existing strengths, and priority skill gaps.",
        "Keep every topic short (4–7 words) and every action ultra-practical and bite-sized (8–14 words max) so it fits cleanly inside the chosen daily study duration without walls of text.",
        "Return ONLY valid JSON conforming to the responseSchema.",
      ].join(" ");

      const promptText = [
        `Target Job: ${targetRole}`,
        `Target Timeline: ${paceLabel}`,
        `Weekly Pace: EXACTLY ${daysPerWeek} study days per week`,
        `Daily Study Time: ${dailyHours} hours per day`,
        strengths.length > 0
          ? `Existing Strengths (skip basics here): ${strengths.join(", ")}`
          : "",
        skillGaps.length > 0
          ? `Priority Skill Gaps to Close: ${skillGaps
              .map((g) => `${g.skill} (${g.whatToLearn})`)
              .join("; ")}`
          : "",
        "",
        `Generate EXACTLY ${weekCount} progressive weekly study sprints spanning Months 1 to ${durationMonths}.`,
        `Every week MUST contain EXACTLY ${daysPerWeek} days (dayNumber 1 through ${daysPerWeek}).`,
        "Progress logically from foundations -> core tools -> applied portfolio projects -> interview readiness.",
      ]
        .filter(Boolean)
        .join("\n");

      if (isCoreTargetRole(targetRole)) {
        return res.json(
          buildAdaptedRoadmapSchedule({
            targetRole,
            skillGaps,
            durationMonths,
            daysPerWeek,
            dailyHours,
          })
        );
      }

      try {
        const ai = createGeminiClient();
        // Roadmap regeneration prefers lightweight high-quota model first, strictly without Google Search grounding
        const { text: rawText } = await generateWithFallback(ai, {
          parts: [{ text: promptText }],
          systemInstruction,
          responseSchema: ROADMAP_SCHEDULE_RESPONSE_SCHEMA,
          preferLiteFirst: true,
          useGoogleSearch: false,
        });

        const parsed = JSON.parse(rawText) as { weeks?: unknown };
        const schedule = sanitizeRoadmapSchedule(
          parsed.weeks,
          durationMonths,
          daysPerWeek,
          dailyHours
        );

        return res.json(schedule);
      } catch {
        const adapted = buildAdaptedRoadmapSchedule({
          targetRole,
          skillGaps,
          durationMonths,
          daysPerWeek,
          dailyHours,
        });
        return res.json(adapted);
      }
    } catch {
      return res.json(
        buildAdaptedRoadmapSchedule({
          targetRole: "Software Developer (SDE)",
          skillGaps: [],
          durationMonths: 3,
          daysPerWeek: 5,
          dailyHours: 1.5,
        })
      );
    }
  });

  app.post("/api/live-courses-and-jobs", async (req, res) => {
    try {
      const body = (req.body ?? {}) as Partial<LiveCoursesAndJobsRequest>;
      const targetRole =
        typeof body.targetRole === "string" ? body.targetRole.trim() : "";

      if (targetRole.length < 2 || targetRole.length > 120) {
        return res.status(400).json({
          error: "Please specify a valid target job role.",
        });
      }

      const strengths = toCleanStringArray(body.strengths, 8);
      const skillGaps = Array.isArray(body.skillGaps)
        ? body.skillGaps
            .map((g) => ({
              skill: String(g?.skill ?? "").trim(),
              whatToLearn: String(g?.whatToLearn ?? "").trim(),
            }))
            .filter((g) => g.skill.length > 0)
            .slice(0, 6)
        : [];

      const liveSchema = {
        type: Type.OBJECT,
        properties: {
          recommendedCourses:
            CAREER_PATH_RESPONSE_SCHEMA.properties.recommendedCourses,
          jobOpportunities:
            CAREER_PATH_RESPONSE_SCHEMA.properties.jobOpportunities,
        },
        required: ["recommendedCourses", "jobOpportunities"],
      };

      const systemInstruction = [
        "You are a live career intelligence curator powered by current market data.",
        "Recommend ONLY real, reputable courses from trusted platforms (Coursera, DeepLearning.AI, edX, freeCodeCamp, NPTEL, Google Cloud Skills Boost, Microsoft Learn, Stanford Online, MIT OpenCourseWare, Kaggle Learn, fast.ai, Udemy, Udacity).",
        "Return at least 6 FREE courses and at least 6 PAID certifications (12+ total) directly targeting the user's skill gaps, plus 6–8 realistic job opportunities (3–4 Internships & Entry-Level with category='entry', and 3–4 Full-Time Roles with category='fulltime') with realistic Indian market compensation (₹ LPA or monthly internship stipend).",
        "Return ONLY valid JSON conforming to the responseSchema.",
      ].join(" ");

      const promptText = [
        `Target Job Role: ${targetRole}`,
        `Current Week: ${getIsoWeekKey()}`,
        strengths.length > 0
          ? `Candidate Existing Strengths: ${strengths.join(", ")}`
          : "",
        skillGaps.length > 0
          ? `Skill Gaps to Bridge: ${skillGaps
              .map((g) => `${g.skill} (${g.whatToLearn})`)
              .join("; ")}`
          : "",
        "",
        "Find current, up-to-date courses (at least 6 FREE + at least 6 PAID from trusted platforms only, with 1-2 short skillsCovered tags and duration) and 6-8 relevant current job opportunities (3-4 Internships & Entry-Level with category='entry' and 3-4 Full-Time Roles with category='fulltime', Indian market salary/stipend, location/remote tag, matchedSkills from candidate strengths, and 1-2 skillsToLearn).",
      ]
        .filter(Boolean)
        .join("\n");

      // Instant zero-API curated response for the 9 Core Target Jobs
      if (isCoreTargetRole(targetRole)) {
        const localPlan = generateLocalCareerAnalysis({
          targetRole,
          profile: { skills: strengths },
        });
        const enriched = ensureMinimumCoursesAndJobs({
          targetRole,
          courses: localPlan.recommendedCourses,
          jobs: localPlan.jobOpportunities,
          strengths,
          skillGaps: localPlan.skillGaps,
        });
        return res.json({
          targetRole: localPlan.targetRole,
          weekKey: getIsoWeekKey(),
          lastUpdated: new Date().toISOString(),
          groundedWithSearch: false,
          recommendedCourses: enriched.recommendedCourses,
          jobOpportunities: enriched.jobOpportunities,
          sources: [],
        } satisfies LiveCoursesAndJobsPayload);
      }

      try {
        const ai = createGeminiClient();
        const {
          text: rawText,
          groundedWithSearch,
          sources,
        } = await generateWithFallback(ai, {
          parts: [{ text: promptText }],
          systemInstruction,
          responseSchema: liveSchema,
          preferLiteFirst: false,
          useGoogleSearch: true,
        });

        const parsed = JSON.parse(rawText) as {
          recommendedCourses?: unknown;
          jobOpportunities?: unknown;
        };

        const enriched = ensureMinimumCoursesAndJobs({
          targetRole,
          courses: sanitizeRecommendedCourses(
            parsed.recommendedCourses,
            targetRole
          ),
          jobs: sanitizeJobOpportunities(parsed.jobOpportunities),
          strengths,
        });

        const payload: LiveCoursesAndJobsPayload = {
          targetRole,
          weekKey: getIsoWeekKey(),
          lastUpdated: new Date().toISOString(),
          groundedWithSearch,
          recommendedCourses: enriched.recommendedCourses,
          jobOpportunities: enriched.jobOpportunities,
          sources,
        };

        return res.json(payload);
      } catch {
        // Silent smart local fallback so Courses & Jobs refresh NEVER shows a quota error
        const localPlan = generateLocalCareerAnalysis({
          targetRole,
          profile: { skills: strengths },
        });
        const payload: LiveCoursesAndJobsPayload = {
          targetRole,
          weekKey: getIsoWeekKey(),
          lastUpdated: new Date().toISOString(),
          groundedWithSearch: false,
          recommendedCourses: localPlan.recommendedCourses,
          jobOpportunities: localPlan.jobOpportunities,
          sources: [],
        };
        return res.json(payload);
      }
    } catch {
      const safeRole =
        typeof (req.body as Partial<LiveCoursesAndJobsRequest>)?.targetRole ===
        "string"
          ? String((req.body as Partial<LiveCoursesAndJobsRequest>).targetRole)
          : "Software Engineer";
      const localPlan = generateLocalCareerAnalysis({ targetRole: safeRole });
      return res.json({
        targetRole: safeRole,
        weekKey: getIsoWeekKey(),
        lastUpdated: new Date().toISOString(),
        groundedWithSearch: false,
        recommendedCourses: localPlan.recommendedCourses,
        jobOpportunities: localPlan.jobOpportunities,
        sources: [],
      } satisfies LiveCoursesAndJobsPayload);
    }
  });

  // Ensure unmatched /api/* routes always return JSON (never SPA HTML)
  app.all("/api/{*path}", (_req, res) => {
    res.status(404).json({ error: "API route not found." });
  });

  // Ensure JSON/body-parser/Express errors on /api/* always return JSON (never HTML)
  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith("/api/")) {
        const errObj = err as { status?: number; type?: string; message?: string };
        const status =
          typeof errObj?.status === "number" && errObj.status >= 400
            ? errObj.status
            : 500;
        const message =
          errObj?.type === "entity.too.large"
            ? "Uploaded resume payload is too large. Please upload a file under 10 MB."
            : errObj?.message || "Unexpected server error while processing request.";
        return res.status(status).json({ error: message });
      }
      return next(err);
    }
  );

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Not Found");
      }
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Career Path server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

import {
  ensureMinimumCoursesAndJobs,
  generateLocalCareerAnalysis,
  isCoreTargetRole,
} from "../data/careerCatalog";
import { getIsoWeekKey } from "../utils/storage";
import type {
  AnalyzeSkillGapsRequest,
  CareerPathAnalysisResult,
  LiveCoursesAndJobsPayload,
  LiveCoursesAndJobsRequest,
} from "../types/career";

export interface HybridAnalysisResponse {
  result: CareerPathAnalysisResult;
  engine: "local-core" | "gemini-custom" | "local-fallback";
}

/**
 * Lightweight browser-safe fallback text scanner if the local PDF extraction route is unreachable.
 */
function fallbackScanBase64Text(base64Data: string): string {
  try {
    const clean = base64Data.includes(",")
      ? base64Data.split(",").pop() ?? ""
      : base64Data;
    const raw = atob(clean.slice(0, 350000));
    return raw
      .replace(/[^\x20-\x7E\r\n\t]+/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
  } catch {
    return "";
  }
}

/**
 * Extracts full plain text from an uploaded resume (PDF / DOCX / DOC) without invoking Gemini.
 * - DOCX files already have client-extracted text from mammoth (0ms).
 * - PDF files call the local Express `/api/extract-resume-text` endpoint powered by `unpdf` (~40–80ms, zero API key needed).
 */
async function resolveResumeTextLocally(
  resumeFile?: AnalyzeSkillGapsRequest["resumeFile"]
): Promise<string> {
  if (!resumeFile) return "";
  const existing = (resumeFile.extractedText ?? "").trim();
  if (existing.length >= 25) {
    return existing;
  }

  const base64Data = (resumeFile.base64Data ?? "").trim();
  if (!base64Data) return existing;

  try {
    const response = await fetch("/api/extract-resume-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: resumeFile.name,
        mimeType: resumeFile.mimeType,
        base64Data,
      }),
    });

    if (response.ok) {
      const data = (await response.json()) as { text?: string };
      if (typeof data.text === "string" && data.text.trim().length > 0) {
        return data.text.trim();
      }
    }
  } catch {
    // Seamlessly fall back to lightweight browser scan below
  }

  return fallbackScanBase64Text(base64Data);
}

/**
 * Hybrid Local-First + AI Career Path Analysis Engine:
 *
 * 1. Core 9 Target Jobs -> Deterministic local-first pipeline (< 300ms, ZERO Gemini API calls):
 *    Extracts resume/profile skills -> True Delta calculation -> Curated roadmap, 6+ Free & 6+ Paid courses, 8 jobs.
 * 2. Custom User-Typed Job Roles -> Server-side Gemini AI route (`/api/analyze-skill-gaps`)
 *    with automatic model fallback, silent retry, and seamless deterministic fallback so analysis NEVER pauses or fails.
 */
export async function analyzeCareerPath(
  payload: AnalyzeSkillGapsRequest
): Promise<HybridAnalysisResponse> {
  const targetRole = payload.targetRole.trim();

  // PATH 1: Instant Local-First Engine for all 9 Core Built-In Target Jobs (Zero API Dependency)
  if (isCoreTargetRole(targetRole)) {
    const resumeText =
      payload.mode === "resume"
        ? await resolveResumeTextLocally(payload.resumeFile)
        : "";

    const localResult = generateLocalCareerAnalysis({
      targetRole,
      resumeText,
      profile: payload.mode === "manual" ? payload.profile : undefined,
    });

    return {
      result: localResult,
      engine: "local-core",
    };
  }

  // PATH 2: Custom Typed Job Roles -> Gemini AI via server proxy (with seamless deterministic fallback)
  try {
    const response = await fetch("/api/analyze-skill-gaps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    if (response.ok && responseText) {
      const parsed = JSON.parse(responseText) as
        | CareerPathAnalysisResult
        | { error?: string };
      if (
        parsed &&
        !("error" in parsed) &&
        "skillGaps" in parsed &&
        Array.isArray(parsed.skillGaps)
      ) {
        return {
          result: parsed,
          engine: "gemini-custom",
        };
      }
    }
  } catch {
    // Seamless fallback below so custom roles never hit an Analysis Paused dead end
  }

  const fallbackResumeText =
    payload.mode === "resume"
      ? await resolveResumeTextLocally(payload.resumeFile)
      : "";

  return {
    result: generateLocalCareerAnalysis({
      targetRole,
      resumeText: fallbackResumeText,
      profile: payload.mode === "manual" ? payload.profile : undefined,
    }),
    engine: "local-fallback",
  };
}

/**
 * Refreshes Recommended Courses & Relevant Jobs:
 * - Instant zero-API local catalog refresh for the 9 Core Target Jobs.
 * - Live Gemini search refresh with seamless local fallback for Custom Typed Job Roles.
 */
export async function fetchLiveCoursesAndJobs(
  payload: LiveCoursesAndJobsRequest,
  signal?: AbortSignal
): Promise<LiveCoursesAndJobsPayload> {
  const targetRole = payload.targetRole.trim();

  if (isCoreTargetRole(targetRole)) {
    const localPlan = generateLocalCareerAnalysis({
      targetRole,
      profile: { skills: payload.strengths },
    });
    const enriched = ensureMinimumCoursesAndJobs({
      targetRole,
      courses: localPlan.recommendedCourses,
      jobs: localPlan.jobOpportunities,
      strengths: payload.strengths,
      skillGaps: localPlan.skillGaps,
    });

    return {
      targetRole: localPlan.targetRole,
      weekKey: getIsoWeekKey(),
      lastUpdated: new Date().toISOString(),
      groundedWithSearch: false,
      recommendedCourses: enriched.recommendedCourses,
      jobOpportunities: enriched.jobOpportunities,
      sources: [],
    };
  }

  try {
    const response = await fetch("/api/live-courses-and-jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });

    const responseText = await response.text();
    if (response.ok && responseText) {
      const data = JSON.parse(responseText) as
        | LiveCoursesAndJobsPayload
        | { error?: string };
      if (data && !("error" in data)) {
        return data as LiveCoursesAndJobsPayload;
      }
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
  }

  const fallbackPlan = generateLocalCareerAnalysis({
    targetRole,
    profile: { skills: payload.strengths },
  });
  return {
    targetRole: fallbackPlan.targetRole,
    weekKey: getIsoWeekKey(),
    lastUpdated: new Date().toISOString(),
    groundedWithSearch: false,
    recommendedCourses: fallbackPlan.recommendedCourses,
    jobOpportunities: fallbackPlan.jobOpportunities,
    sources: [],
  };
}

import type { RecommendedCourse } from "../types/career";

export function cleanPlatformQuery(course: RecommendedCourse): string {
  const raw = (course.title || course.searchQuery || "").trim();
  const stripped = raw
    .replace(
      /\b(coursera|udemy|udacity|edx|nptel|freecodecamp|deeplearning\.ai|microsoft learn|google cloud skills boost|mit opencourseware|stanford online|kaggle learn|fast\.ai)\b/gi,
      ""
    )
    .replace(/\s+/g, " ")
    .trim();

  return stripped.length >= 3 ? stripped : raw;
}

/**
 * Constructs a clean, instant-opening direct URL on the official trusted platform.
 * Avoids AI-guessed deep slugs or slow redirect wrappers that hang or 404.
 */
export function resolveCourseLink(course: RecommendedCourse): string {
  const queryText = cleanPlatformQuery(course);
  const q = encodeURIComponent(queryText);
  const platform = course.platform.toLowerCase();

  if (platform.includes("coursera")) {
    return `https://www.coursera.org/search?query=${q}`;
  }
  if (platform.includes("deeplearning")) {
    return `https://www.deeplearning.ai/courses/?query=${q}`;
  }
  if (platform.includes("edx")) {
    return `https://www.edx.org/search?q=${q}`;
  }
  if (platform.includes("freecodecamp")) {
    return `https://www.freecodecamp.org/news/search/?query=${q}`;
  }
  if (platform.includes("nptel")) {
    return `https://onlinecourses.nptel.ac.in/explorer?searchText=${q}`;
  }
  if (platform.includes("google cloud") || platform.includes("skills boost")) {
    return `https://www.cloudskillsboost.google/catalog?keywords=${q}`;
  }
  if (platform.includes("microsoft")) {
    return `https://learn.microsoft.com/en-us/training/browse/?terms=${q}`;
  }
  if (platform.includes("mit")) {
    return `https://ocw.mit.edu/search/?q=${q}`;
  }
  if (platform.includes("stanford")) {
    return `https://online.stanford.edu/search-catalog?keywords=${q}`;
  }
  if (platform.includes("udemy")) {
    return `https://www.udemy.com/courses/search/?q=${q}`;
  }
  if (platform.includes("udacity")) {
    return `https://www.udacity.com/catalog?searchValue=${q}`;
  }
  if (platform.includes("kaggle")) {
    return "https://www.kaggle.com/learn";
  }
  if (platform.includes("fast.ai")) {
    return "https://course.fast.ai/";
  }
  if (platform.includes("google")) {
    return `https://developers.google.com/s/results?q=${q}`;
  }

  return `https://www.coursera.org/search?query=${q}`;
}

export function buildJobPortalUrls(roleTitle: string) {
  const cleanTitle = roleTitle.trim();
  const encoded = encodeURIComponent(cleanTitle);
  const naukriSlug = encodeURIComponent(
    cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  );

  return {
    linkedin: `https://www.linkedin.com/jobs/search/?keywords=${encoded}`,
    naukri: `https://www.naukri.com/${naukriSlug}-jobs?k=${encoded}`,
    wellfound: `https://wellfound.com/jobs?query=${encoded}`,
  };
}

export function formatLastUpdatedDate(iso: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

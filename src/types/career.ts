export type SkillGapLevelTag = "Quick Win" | "Core Focus" | "Next Step";

export type CourseDifficulty = "Beginner" | "Intermediate" | "Advanced";

export interface SkillGapItem {
  skill: string;
  levelTag: SkillGapLevelTag;
  whatToLearn: string;
  howToImprove: string;
}

export type RoadmapDurationMonths = 3 | 6 | 9;
export type StudyDaysPerWeek = 3 | 5 | 7;
export type DailyStudyHours = 1.5 | 2;

export interface RoadmapDayTask {
  dayNumber: number;
  topic: string;
  action: string;
}

export interface RoadmapWeek {
  monthNumber: number;
  weekNumber: number;
  weekTitle: string;
  focusArea: string;
  days: RoadmapDayTask[];
}

export interface PersonalizedRoadmapSchedule {
  durationMonths: RoadmapDurationMonths;
  daysPerWeek: StudyDaysPerWeek;
  dailyHours: DailyStudyHours;
  weeks: RoadmapWeek[];
}

export interface GenerateRoadmapRequest {
  targetRole: string;
  strengths: string[];
  skillGaps: Array<{ skill: string; whatToLearn: string }>;
  durationMonths: RoadmapDurationMonths;
  daysPerWeek: StudyDaysPerWeek;
  dailyHours: DailyStudyHours;
}

export interface RoadmapPhase {
  phaseNumber: number;
  phaseTitle: string;
  duration: string;
  milestones: string[];
  topics: string[];
  projectIdeas: string[];
}

export type CoursePricingType = "FREE" | "PAID";
export type JobCategory = "entry" | "fulltime";

export interface RecommendedCourse {
  title: string;
  platform: string;
  pricingType: CoursePricingType;
  difficulty: CourseDifficulty;
  duration: string;
  skillsCovered: string[];
  courseUrl: string | null;
  searchQuery: string;
}

export interface JobOpportunity {
  roleTitle: string;
  category: JobCategory;
  level: string;
  companyType: string;
  location: string;
  salaryRange: string;
  matchedSkills: string[];
  skillsToLearn: string[];
  fitNote: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface LiveCoursesAndJobsRequest {
  targetRole: string;
  strengths: string[];
  skillGaps: Array<{ skill: string; whatToLearn: string }>;
}

export interface LiveCoursesAndJobsPayload {
  targetRole: string;
  weekKey: string;
  lastUpdated: string;
  groundedWithSearch: boolean;
  recommendedCourses: RecommendedCourse[];
  jobOpportunities: JobOpportunity[];
  sources: GroundingSource[];
}

export interface CareerPathAnalysisResult {
  targetRole: string;
  readinessScore: number;
  summary: string;
  strengths: string[];
  skillGaps: SkillGapItem[];
  roadmap: RoadmapPhase[];
  roadmapSchedule: PersonalizedRoadmapSchedule;
  recommendedCourses: RecommendedCourse[];
  jobOpportunities: JobOpportunity[];
}

export interface ManualProfileInput {
  fullName: string;
  education: string;
  skills: string[];
  projects: string;
  experience: string;
}

export interface ResumeFilePayload {
  name: string;
  mimeType: string;
  size: number;
  base64Data: string;
  extractedText?: string;
}

export type ResumeData = ResumeFilePayload;

export interface AnalyzeSkillGapsRequest {
  mode: "resume" | "manual";
  targetRole: string;
  resumeFile?: {
    name: string;
    mimeType: string;
    base64Data?: string;
    extractedText?: string;
  };
  profile?: ManualProfileInput;
}

export type RoleIconKey =
  | "ai-ml"
  | "fde"
  | "sde"
  | "data-scientist"
  | "full-stack"
  | "data-analyst"
  | "cloud-devops"
  | "cybersecurity"
  | "product-manager";

export interface CuratedRoleCard {
  id: string;
  title: string;
  description: string;
  skills: readonly string[];
  salaryRange: string;
  demandLevel: "Very High Demand" | "High Demand";
  icon: RoleIconKey;
}

export interface AuthUserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  isDemo: boolean;
}

/**
 * Standalone User Profile data model for the "My Profile" portfolio page.
 * Strictly decoupled from the Career Path Analysis engine.
 */
export interface UserProfileData {
  fullName: string;
  email: string;
  photoURL: string | null;
  collegeName: string;
  degreeAndBranch: string;
  currentYear: string;
  graduationYear: string;
  cgpa: string;
  primaryTargetRole: string;
  skills: string[];
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  codingProfileUrl: string;
  updatedAt: string;
}

export type UserProfile = UserProfileData;

export interface ProfileCompletenessSummary {
  percent: number;
  nextHint: string;
}

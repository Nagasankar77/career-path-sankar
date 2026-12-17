import React from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileUp,
  PenLine,
  Plus,
  X,
} from "lucide-react";
import type { ManualProfileInput, ResumeFilePayload } from "../../types/career";
import { formatFileSize } from "../../utils/fileParser";

const VIEW_TRANSITION = {
  duration: 0.2,
  ease: [0.16, 1, 0.3, 1] as const,
};

const SUGGESTED_SKILLS = [
  "TypeScript",
  "React",
  "Python",
  "SQL",
  "Node.js",
  "System Design",
  "Data Analysis",
  "Cloud / AWS",
];

interface ProfileSetupChoiceProps {
  uploadedResume: ResumeFilePayload | null;
  uploadError: string | null;
  isDraggingOver: boolean;
  onDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: (event: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
  onBrowseResume: () => void;
  onRemoveResume: () => void;
  onContinueFromUpload: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onOpenManualForm: () => void;
}

export function ProfileSetup({
  uploadedResume,
  uploadError,
  isDraggingOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onBrowseResume,
  onRemoveResume,
  onContinueFromUpload,
  onOpenManualForm,
}: ProfileSetupChoiceProps) {
  return (
    <motion.section
      key="select"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={VIEW_TRANSITION}
      className="w-full max-w-[840px]"
    >
      <div className="mx-auto max-w-xl text-center">
        <h1 className="text-3xl sm:text-[2.25rem] font-semibold tracking-tight text-[#111827] leading-tight text-balance">
          How would you like to build your profile?
        </h1>
        <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#4B5563]">
          Choose a starting point so we can tailor your career roadmap, courses,
          and job opportunities.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 items-stretch">
        {/* Card 1: Upload Resume (Bright Sky-Azure #EFF6FF) */}
        <div
          role="button"
          tabIndex={0}
          onClick={onBrowseResume}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onBrowseResume();
            }
          }}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`group flex flex-col justify-between rounded-2xl border p-7 text-left transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(37,99,235,0.1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] ${
            isDraggingOver
              ? "border-[#2563EB] bg-[#DBEAFE] ring-2 ring-[#2563EB]/20 -translate-y-0.5"
              : "border-[#93C5FD] bg-[#EFF6FF] hover:border-[#2563EB]"
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#93C5FD] bg-[#FFFFFF] text-[#2563EB] shadow-2xs transition-colors duration-150 group-hover:bg-[#2563EB] group-hover:text-white group-hover:border-[#2563EB]">
                <FileUp className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <span className="rounded-md border border-[#93C5FD]/60 bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                PDF, DOC, DOCX
              </span>
            </div>

            <h2 className="mt-6 text-lg font-semibold tracking-tight text-[#111827]">
              Upload Resume
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
              Import your PDF or DOCX resume to automatically extract your
              skills, projects, education, and experience.
            </p>
          </div>

          <div className="mt-7">
            {uploadedResume ? (
              <div onClick={(e) => e.stopPropagation()} className="space-y-3">
                <div className="flex items-center justify-between gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#FFFFFF] px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#10B981]"
                      strokeWidth={2}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#111827]">
                        {uploadedResume.name}
                      </p>
                      <p className="text-[11px] text-[#059669] tabular-nums">
                        Ready · {formatFileSize(uploadedResume.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveResume();
                    }}
                    aria-label="Remove uploaded file"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-[#111827]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onContinueFromUpload}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#111827] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1F2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] whitespace-nowrap"
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onBrowseResume();
                    }}
                    className="rounded-lg border border-[#93C5FD] bg-[#FFFFFF] px-3 py-2.5 text-xs font-semibold text-[#111827] transition-colors duration-150 hover:border-[#111827] focus-visible:outline-2 focus-visible:outline-[#111827] whitespace-nowrap"
                  >
                    Change
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`rounded-xl border border-dashed px-4 py-4 text-center transition-colors duration-150 ${
                  isDraggingOver
                    ? "border-[#2563EB] bg-[#FFFFFF]"
                    : "border-[#93C5FD] bg-[#FFFFFF] group-hover:border-[#2563EB]"
                }`}
              >
                <p className="text-xs font-semibold text-[#111827]">
                  {isDraggingOver
                    ? "Drop your resume to attach"
                    : "Drop your file here, or click to browse"}
                </p>
                <p className="mt-1 text-[11px] text-[#6B7280]">
                  Supports .pdf, .doc, .docx up to 10 MB
                </p>
              </div>
            )}

            {uploadError && (
              <p
                role="alert"
                onClick={(e) => e.stopPropagation()}
                className="mt-3 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs font-medium text-[#BE123C]"
              >
                {uploadError}
              </p>
            )}
          </div>
        </div>

        {/* Card 2: Fill Manually (Bright Warm Sunshine-Amber #FFFBEB) */}
        <button
          type="button"
          onClick={onOpenManualForm}
          className="group flex flex-col justify-between rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] p-7 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#D97706] hover:shadow-[0_12px_28px_rgba(217,119,6,0.1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827]"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FCD34D] bg-[#FFFFFF] text-[#D97706] shadow-2xs transition-colors duration-150 group-hover:bg-[#D97706] group-hover:text-white group-hover:border-[#D97706]">
                <PenLine className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <ArrowRight
                className="h-4 w-4 text-[#D97706] transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </div>

            <h2 className="mt-6 text-lg font-semibold tracking-tight text-[#111827]">
              Fill Manually
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
              Enter your education, technical skills, projects, and experience
              step-by-step.
            </p>
          </div>

          <div className="mt-7 border-t border-[#FCD34D]/70 pt-4 flex items-center justify-between text-xs text-[#4B5563]">
            <span>Education, skills, projects &amp; experience</span>
            <span className="font-semibold text-[#111827] group-hover:text-[#B45309] transition-colors duration-150">
              Start form
            </span>
          </div>
        </button>
      </div>
    </motion.section>
  );
}

interface ManualProfileFormProps {
  profile: ManualProfileInput;
  skillInput: string;
  manualError: string | null;
  onChangeProfile: React.Dispatch<React.SetStateAction<ManualProfileInput>>;
  onChangeSkillInput: (value: string) => void;
  onAddSkill: (raw: string) => void;
  onRemoveSkill: (skill: string) => void;
  onSkillKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  onBack: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function ManualProfileForm({
  profile,
  skillInput,
  manualError,
  onChangeProfile,
  onChangeSkillInput,
  onAddSkill,
  onRemoveSkill,
  onSkillKeyDown,
  onBack,
  onSubmit,
}: ManualProfileFormProps) {
  return (
    <motion.section
      key="manual"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={VIEW_TRANSITION}
      className="w-full max-w-[680px]"
    >
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4B5563] transition-colors duration-150 hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] rounded-md"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        <span>Back to options</span>
      </button>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-6 sm:p-8"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FCD34D] bg-[#FFFBEB] text-[#D97706]">
            <PenLine className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
              Build your profile
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">
              Provide your education, skills, projects, and experience. Next,
              choose your target job role.
            </p>
          </div>
        </div>

        <div className="mt-7 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-fullname"
                className="block text-sm font-medium text-[#111827]"
              >
                Full Name
              </label>
              <input
                id="profile-fullname"
                type="text"
                required
                value={profile.fullName}
                onChange={(e) =>
                  onChangeProfile((prev) => ({
                    ...prev,
                    fullName: e.target.value,
                  }))
                }
                placeholder="Jordan Taylor"
                className="mt-1.5 block w-full rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] transition-colors duration-150 focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
              />
            </div>

            <div>
              <label
                htmlFor="profile-education"
                className="block text-sm font-medium text-[#111827]"
              >
                Education
              </label>
              <input
                id="profile-education"
                type="text"
                required
                value={profile.education}
                onChange={(e) =>
                  onChangeProfile((prev) => ({
                    ...prev,
                    education: e.target.value,
                  }))
                }
                placeholder="e.g. B.Tech CS, Final Year"
                className="mt-1.5 block w-full rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] transition-colors duration-150 focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
              />
            </div>
          </div>

          {/* Key Skills */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="profile-skills"
                className="block text-sm font-medium text-[#111827]"
              >
                Skills
              </label>
              <span className="text-xs text-[#6B7280] tabular-nums">
                {profile.skills.length} added
              </span>
            </div>

            <div className="mt-1.5 flex gap-2">
              <input
                id="profile-skills"
                type="text"
                value={skillInput}
                onChange={(e) => onChangeSkillInput(e.target.value)}
                onKeyDown={onSkillKeyDown}
                placeholder="Type a skill and press Enter"
                className="block w-full rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] transition-colors duration-150 focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
              />
              <button
                type="button"
                onClick={() => onAddSkill(skillInput)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-semibold text-[#111827] transition-colors duration-150 hover:border-[#111827] hover:bg-[#111827] hover:text-white focus-visible:outline-2 focus-visible:outline-[#111827] whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" strokeWidth={1.75} />
                <span>Add</span>
              </button>
            </div>

            {profile.skills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-medium text-[#065F46]"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="text-[#059669] transition-colors hover:text-[#111827] focus-visible:outline-none"
                    >
                      <X className="h-3 w-3" strokeWidth={2} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-[#6B7280]">Suggestions:</span>
              {SUGGESTED_SKILLS.filter(
                (s) =>
                  !profile.skills.some(
                    (added) => added.toLowerCase() === s.toLowerCase()
                  )
              ).map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onAddSkill(suggestion)}
                  className="rounded-md border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#4B5563] transition-colors duration-150 hover:border-[#111827] hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-[#111827] whitespace-nowrap"
                >
                  + {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div>
            <div className="flex items-baseline justify-between">
              <label
                htmlFor="profile-projects"
                className="block text-sm font-medium text-[#111827]"
              >
                Projects
              </label>
              <span className="text-xs text-[#6B7280]">Optional</span>
            </div>
            <textarea
              id="profile-projects"
              rows={2}
              value={profile.projects}
              onChange={(e) =>
                onChangeProfile((prev) => ({
                  ...prev,
                  projects: e.target.value,
                }))
              }
              placeholder="Briefly describe 1–2 notable projects you have built (tools used and outcomes)..."
              className="mt-1.5 block w-full resize-none rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] transition-colors duration-150 focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
            />
          </div>

          {/* Experience */}
          <div>
            <div className="flex items-baseline justify-between">
              <label
                htmlFor="profile-experience"
                className="block text-sm font-medium text-[#111827]"
              >
                Experience &amp; Internships
              </label>
              <span className="text-xs text-[#6B7280]">Optional</span>
            </div>
            <textarea
              id="profile-experience"
              rows={2}
              value={profile.experience}
              onChange={(e) =>
                onChangeProfile((prev) => ({
                  ...prev,
                  experience: e.target.value,
                }))
              }
              placeholder="Share internships, work roles, hackathons, or research experience..."
              className="mt-1.5 block w-full resize-none rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] transition-colors duration-150 focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15"
            />
          </div>
        </div>

        {manualError && (
          <p
            role="alert"
            className="mt-5 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-medium text-[#BE123C]"
          >
            {manualError}
          </p>
        )}

        <div className="mt-7 flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-5">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#4B5563] transition-colors duration-150 hover:border-[#111827] hover:text-[#111827] whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1F2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] whitespace-nowrap"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </form>
    </motion.section>
  );
}

export default ProfileSetup;

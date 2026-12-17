import React from "react";
import {
  BarChart3,
  BrainCircuit,
  Briefcase,
  Check,
  Cloud,
  Code2,
  Compass,
  Layers,
  PieChart,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import { CURATED_ROLE_CARDS, ROLE_CARD_PALETTE } from "../../data/jobRoles";
import type { RoleIconKey } from "../../types/career";

interface TargetJobSelectorProps {
  value: string;
  onChange: (role: string) => void;
  heading?: string;
  helperText?: string;
  disabled?: boolean;
}

const ROLE_ICON_MAP: Record<RoleIconKey, React.ElementType> = {
  "ai-ml": BrainCircuit,
  fde: Rocket,
  sde: Code2,
  "data-scientist": BarChart3,
  "full-stack": Layers,
  "data-analyst": PieChart,
  "cloud-devops": Cloud,
  cybersecurity: ShieldCheck,
  "product-manager": Compass,
};

export function TargetJobSelector({
  value,
  onChange,
  heading = "What is your target job?",
  helperText = "Choose a career track below to benchmark your skills, or enter any custom job title.",
  disabled = false,
}: TargetJobSelectorProps) {
  const normalizedValue = value.trim().toLowerCase();

  return (
    <div className="space-y-6">
      {/* Section Heading */}
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#111827]">
          <Briefcase className="h-4.5 w-4.5" strokeWidth={1.75} />
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#111827] leading-tight">
            {heading}
          </h2>
          {helperText && (
            <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">
              {helperText}
            </p>
          )}
        </div>
      </div>

      {/* 3-Column Detailed Career Role Grid */}
      <div
        role="group"
        aria-label="Popular career role tracks"
        className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        {CURATED_ROLE_CARDS.map((role) => {
          const isSelected = normalizedValue === role.title.toLowerCase();
          const IconComponent = ROLE_ICON_MAP[role.icon];
          const palette = ROLE_CARD_PALETTE[role.icon];

          return (
            <button
              key={role.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(role.title)}
              aria-pressed={isSelected}
              className={`group relative flex h-full flex-col rounded-2xl text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] disabled:cursor-not-allowed disabled:opacity-50 ${palette.bg} ${
                isSelected
                  ? "border-2 border-[#111827] p-[19px] shadow-md"
                  : `border ${palette.border} p-5 hover:-translate-y-0.5 hover:border-[#111827] hover:shadow-[0_10px_24px_rgba(17,24,39,0.08)]`
              }`}
            >
              {/* Top Row: Solid White Icon Badge + Solid Jet Black Active Checkmark */}
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-[#FFFFFF] shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition-colors duration-150 ${
                    isSelected
                      ? "border-[#111827]/20 text-[#111827]"
                      : `border-black/10 ${palette.iconColor}`
                  }`}
                >
                  <IconComponent className="h-5 w-5" strokeWidth={1.75} />
                </div>

                {isSelected && (
                  <span
                    aria-label="Selected role"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111827] text-white shadow-xs"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                  </span>
                )}
              </div>

              {/* Role Title & Concise 2-Line Description */}
              <h3 className="mt-4 text-[16px] font-bold tracking-tight text-[#111827] leading-snug">
                {role.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#4B5563] line-clamp-2">
                {role.description}
              </p>

              {/* Essential Competencies */}
              <div className="mt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B7280]">
                  Essential Competencies
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {role.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-black/10 bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium leading-tight text-[#111827]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer: Indian Market Compensation + Demand Pill */}
              <div className="mt-auto pt-5">
                <div className="flex items-center justify-between gap-2 border-t border-black/10 pt-3.5">
                  <span className="text-sm font-bold text-[#111827] tabular-nums whitespace-nowrap">
                    {role.salaryRange}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] whitespace-nowrap">
                    {role.demandLevel}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Job Title Input Box */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-5">
        <label
          htmlFor="custom-target-role"
          className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B7280]"
        >
          Custom Job Title
        </label>
        <input
          id="custom-target-role"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="Selected role appears here — or type any custom job title (e.g., Robotics Software Engineer, Quantitative Researcher)..."
          className="mt-2 block w-full rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-3 text-sm font-medium text-[#111827] placeholder:font-normal placeholder:text-[#6B7280] transition-colors duration-150 focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/15 disabled:opacity-60"
        />
      </div>
    </div>
  );
}

export default TargetJobSelector;

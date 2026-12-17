import React from "react";

interface WorkspaceShellProps {
  alignTop: boolean;
  showTwoStepIndicator: boolean;
  currentStepNumber: 1 | 2;
  children: React.ReactNode;
}

export function WorkspaceShell({
  alignTop,
  showTwoStepIndicator,
  currentStepNumber,
  children,
}: WorkspaceShellProps) {
  return (
    <div
      className={`relative flex flex-1 flex-col items-center px-6 sm:px-8 ${
        alignTop ? "justify-start py-8 sm:py-10" : "justify-center py-12 sm:py-16"
      }`}
    >
      {showTwoStepIndicator && (
        <nav
          aria-label="Setup steps"
          className="mb-8 flex items-center gap-3 text-xs font-medium"
        >
          <span
            className={
              currentStepNumber === 1
                ? "text-[#111827] font-semibold"
                : "text-[#059669] font-medium"
            }
          >
            Step 1 · Profile Input
          </span>
          <span aria-hidden="true" className="h-px w-6 bg-[#D1D5DB]" />
          <span
            className={
              currentStepNumber === 2
                ? "text-[#111827] font-semibold"
                : "text-[#6B7280]"
            }
          >
            Step 2 · Target Job
          </span>
        </nav>
      )}

      {children}
    </div>
  );
}

export default WorkspaceShell;

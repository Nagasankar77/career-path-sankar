import { Compass, LogOut, User } from "lucide-react";

interface NavbarProps {
  isProfileOpen: boolean;
  isBusy: boolean;
  onBrandClick: () => void;
  onToggleProfile: () => void;
  onSignOut: () => void;
}

export function Navbar({
  isProfileOpen,
  isBusy,
  onBrandClick,
  onToggleProfile,
  onSignOut,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-[#FFFFFF]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-6 sm:px-8">
        <button
          type="button"
          onClick={onBrandClick}
          className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#111827] whitespace-nowrap shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111827]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111827] text-white">
            <Compass className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span>Career Path</span>
        </button>

        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <button
            type="button"
            disabled={isBusy}
            onClick={onToggleProfile}
            aria-pressed={isProfileOpen}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] disabled:opacity-50 whitespace-nowrap shrink-0 ${
              isProfileOpen
                ? "border-[#111827] bg-[#111827] text-white"
                : "border-[#E5E7EB] bg-[#F9FAFB] text-[#111827] hover:border-[#111827] hover:bg-[#FFFFFF]"
            }`}
          >
            <User className="h-3.5 w-3.5" strokeWidth={2} />
            <span>My Profile</span>
          </button>

          <div aria-hidden="true" className="h-4 w-px bg-[#E5E7EB]" />

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#4B5563] transition-colors duration-150 hover:bg-[#F9FAFB] hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] whitespace-nowrap shrink-0"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

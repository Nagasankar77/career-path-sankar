import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Lightbulb, RotateCw } from "lucide-react";

const DAILY_CAREER_TIPS: readonly string[] = [
  "Lead every resume bullet with measurable impact—latency cut, revenue lift, or hours saved—before listing the tools used.",
  "Ship one small, live-deployed project with a clear architecture diagram; working proof beats ten unfinished repositories.",
  "Mirror the exact engineering terminology from your target job description when describing skills you genuinely practiced.",
  "Prepare a crisp 3-minute walkthrough of your strongest system or project: problem, trade-offs, metrics, and what you would change.",
  "Write a short README with setup steps, screenshots, and design decisions on every pinned repository—recruiters scan it in 20 seconds.",
  "Practice explaining technical trade-offs out loud; senior interviews reward clear reasoning over memorized textbook definitions.",
  "Close one high-priority skill gap completely with a small capstone before moving to the next topic on your roadmap.",
  "Keep a weekly brag document noting bugs resolved, designs shipped, and teammates unblocked—it powers effortless resume updates.",
  "Contribute a clean documentation fix or small bug patch to an open-source library in your target stack to sharpen code-review habits.",
  "Follow up on applications by sharing a brief, relevant artifact—like a live demo or short write-up—showing how you solve similar problems.",
];

function getInitialTipIndex(): number {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return Math.abs(dayOfYear) % DAILY_CAREER_TIPS.length;
}

export function Footer() {
  const [tipIndex, setTipIndex] = useState<number>(getInitialTipIndex);
  const [spinCount, setSpinCount] = useState<number>(0);

  const handleNextTip = () => {
    setTipIndex((prev) => (prev + 1) % DAILY_CAREER_TIPS.length);
    setSpinCount((prev) => prev + 1);
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentTip = DAILY_CAREER_TIPS[tipIndex];

  return (
    <footer className="mt-auto w-full border-t border-[#E5E7EB] bg-[#FFFFFF] pt-10 overflow-hidden">
      {/* 1. Centered Daily Career Tip Micro-Card */}
      <div className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-xl mx-auto rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-5 py-4 shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
              <Lightbulb className="h-4 w-4" strokeWidth={2} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#111827]">
                DAILY CAREER TIP
              </p>
              <div className="mt-1 min-h-[2.5rem] overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={tipIndex}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="text-sm leading-relaxed text-[#374151]"
                  >
                    {currentTip}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextTip}
              aria-label="Next daily career tip"
              title="Next tip"
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#FDE68A] bg-[#FFFFFF]/80 text-[#374151] transition-colors hover:bg-[#FFFFFF] hover:text-[#111827] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]/20 cursor-pointer"
            >
              <motion.span
                animate={{ rotate: spinCount * 180 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center justify-center"
              >
                <RotateCw className="h-3.5 w-3.5" strokeWidth={2} />
              </motion.span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Clean Creator Credit & Back-to-Top Row */}
      <div className="border-t border-[#E5E7EB]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-6 sm:flex-row sm:px-8">
          <p className="text-center text-sm text-[#4B5563] sm:text-left">
            <span className="font-medium text-[#111827]">© 2026 Career Path</span>
            <span className="mx-2 text-[#9CA3AF]">·</span>
            <span>All Rights Reserved by </span>
            <span className="font-bold text-[#111827]">Nagasankar</span>
            <span> &amp; </span>
            <span className="font-bold text-[#111827]">Harika</span>
          </p>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]/30 cursor-pointer"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.25} />
          </button>
        </div>
      </div>

      {/* 3. Signature Oversized Watermark Typography */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden pt-2 select-none pointer-events-none"
      >
        <p className="text-center font-black uppercase tracking-[-0.04em] text-[#F3F4F6] text-[clamp(3.25rem,12.5vw,10rem)] leading-[0.82] -mb-[0.17em] whitespace-nowrap">
          CAREER PATH
        </p>
      </div>
    </footer>
  );
}

export default Footer;

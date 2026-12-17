import { SparklesCore } from "../ui/sparkles";

interface LandingPageProps {
  onOpenLogin: () => void;
}

export function LandingPage({ onOpenLogin }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-black">
      {/* Top-right Login trigger */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-end px-5 py-5 sm:px-8 sm:py-6">
        <nav
          aria-label="Account navigation"
          className="pointer-events-auto flex items-center gap-3"
        >
          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#27272A] bg-[#111111] px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:border-white/50 hover:bg-[#1A1A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
          >
            Login
          </button>
        </nav>
      </header>

      {/* Pure Black Particle Wave Hero */}
      <section
        aria-label="Career Path Hero"
        className="relative w-full min-h-[34rem] md:min-h-[40rem] bg-black flex flex-col items-center justify-center overflow-hidden px-6 py-20"
      >
        <div className="relative z-20 flex flex-col items-center text-center">
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-balance">
            <span className="text-white">Career</span>{" "}
            <span className="text-[#00E5FF]">Path</span>
          </h1>
          <p className="mt-4 text-xs sm:text-sm md:text-base font-medium uppercase tracking-[0.35em] text-[#A1A1AA]">
            NAVIGATE YOUR FUTURE
          </p>
        </div>

        <div className="relative mt-6 w-full max-w-[40rem] h-40">
          {/* Crisp silver and subtle cyan horizon line on pure jet-black */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 top-0 bg-gradient-to-r from-transparent via-zinc-300/60 to-transparent h-[2px] w-3/4 blur-sm"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 top-0 bg-gradient-to-r from-transparent via-zinc-300/80 to-transparent h-px w-3/4"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 top-0 bg-gradient-to-r from-transparent via-[#00E5FF]/80 to-transparent h-[4px] w-1/3 blur-sm"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 top-0 bg-gradient-to-r from-transparent via-[#00E5FF] to-transparent h-px w-1/3"
          />

          {/* Crisp white sparkles on pure black */}
          <SparklesCore
            background="transparent"
            minSize={0.4}
            maxSize={1}
            particleDensity={1200}
            className="w-full h-full"
            particleColor="#FFFFFF"
          />

          {/* Radial mask to blend sparkle edges seamlessly into pure #000000 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full bg-black [mask-image:radial-gradient(350px_200px_at_top,transparent_20%,white)]"
          />
        </div>
      </section>
    </div>
  );
}

export default LandingPage;

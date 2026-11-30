import { portfolioData } from "../data/portfolioData";

export default function AnimatedGirl() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center">
      {/* Bottom anticipation energy beam */}
      <div
        aria-hidden="true"
        className="hero-bottom-glow opacity-0 absolute -bottom-10 w-[300px] sm:w-[420px] lg:w-[500px] h-[56vh] bg-[radial-gradient(ellipse_at_bottom,rgba(255,248,236,0.9)_0%,rgba(255,243,223,0.45)_45%,rgba(255,243,223,0)_76%)] origin-bottom will-change-transform"
      />

      <div className="hero-girl opacity-0 relative flex flex-col items-center will-change-transform">
        <div className="hero-girl-float relative flex flex-col items-center will-change-transform">
          <div className="hero-girl-center relative flex flex-col items-center">
            {/* Sparkle PNG */}
            <div
              aria-hidden="true"
              className="hero-sparkle-cluster pointer-events-none absolute top-[2%] right-[6%] sm:top-[-3%] sm:right-[9%] z-20 w-10 h-10 sm:w-14 sm:h-14 lg:w-16 lg:h-16"
            >
              <img
                src={portfolioData.sparkleImage || "/sparkle.png"}
                alt=""
                draggable={false}
                decoding="async"
                className="hero-sparkle opacity-0 w-full h-full object-contain select-none will-change-transform"
              />
            </div>

            {/* Avatar PNG */}
            <img
              src={portfolioData.avatarImage}
              alt={`${portfolioData.name} avatar`}
              draggable={false}
              decoding="async"
              className="hero-girl-img relative z-10 h-[56dvh] sm:h-[72dvh] lg:h-[min(82dvh,700px)] w-auto max-w-[82vw] sm:max-w-[72vw] lg:max-w-[88vw] object-contain object-bottom select-none drop-shadow-[0_14px_22px_rgba(41,28,14,0.16)] will-change-transform [backface-visibility:hidden]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
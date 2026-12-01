import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PROFILE = {
  greetingPrefixLines: ["HELLO!", "MY NAME", "IS"],
  nameLetters: "RINA".split(""),
  aboutHeading: "ABOUT ME",
  paragraphs: [
    <>
      A <strong className="font-semibold text-[#F9DDB1]">Fullstack Developer</strong>{" "}
      passionate about transforming ideas into fast, functional, and
      user-friendly digital experiences.
    </>,
    <>
      My journey combines modern frontend craft with{" "}
      <span className="font-medium text-[#F9DDB1]">
        React, Tailwind CSS, and smooth GSAP animations
      </span>{" "}
      alongside reliable backend engineering using{" "}
      <span className="font-medium text-[#F9DDB1]">
        Node.js, Express, REST APIs, and databases
      </span>
      .
    </>,
    <>
      I enjoy learning by building real-world projects and solving practical
      problems—focusing on clean code, responsive design, and thoughtful details
      that help teams ship products users genuinely love.
    </>,
  ],
};

export default function AboutMe() {
  const sectionRef = useRef(null);

  // Outer parallax wrappers (kept separate from inner entrance tweens)
  const leftParallaxRef = useRef(null);
  const centerParallaxRef = useRef(null);
  const rightParallaxRef = useRef(null);

  const videoStageRef = useRef(null);
  const videoRef = useRef(null);
  const headingRef = useRef(null);
  const cardRef = useRef(null);
  const spotlightRef = useRef(null);
  const nameLetterRefs = useRef([]);
  const isReadyRef = useRef(false);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    reducedMotionRef.current = prefersReducedMotion;

    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    let intersectionObserver;
    let handleCardEnter;
    let handleCardMove;
    let handleCardLeave;

    const cardEl = cardRef.current;

    const ctx = gsap.context(() => {
      const root = sectionRef.current;
      if (!root) return;

      const greetingLines = gsap.utils.toArray(".about-greeting-line", root);
      const greetingMasks = gsap.utils.toArray(".about-greeting-mask", root);
      const bodyParagraphs = gsap.utils.toArray(".about-body-line", root);
      nameLetterRefs.current = gsap.utils.toArray(".about-name-letter", root);

      if (prefersReducedMotion) {
        isReadyRef.current = true;
        gsap.set(greetingMasks, { overflow: "visible" });
        gsap.set(
          [
            videoStageRef.current,
            headingRef.current,
            cardEl,
            ...greetingLines,
            ...bodyParagraphs,
          ],
          {
            opacity: 1,
            x: 0,
            y: 0,
            yPercent: 0,
            scale: 1,
            rotate: 0,
          }
        );
        return;
      }

      // 1. Initial States
      gsap.set(videoStageRef.current, {
        opacity: 0,
        y: 40,
        scale: 0.94,
        force3D: true,
      });
      gsap.set(greetingLines, {
        opacity: 0,
        yPercent: 108,
        force3D: true,
      });
      gsap.set(headingRef.current, { opacity: 0, y: 22, force3D: true });
      gsap.set(cardEl, { opacity: 0, y: 36, scale: 0.97, force3D: true });
      gsap.set(bodyParagraphs, { opacity: 0, y: 12, force3D: true });

      // 2. Single Choreographed Entrance Timeline
      const tl = gsap.timeline({
        defaults: { force3D: true },
        scrollTrigger: {
          trigger: root,
          start: "top 80%",
          once: true,
        },
        onComplete: () => {
          isReadyRef.current = true;
          gsap.set(greetingMasks, { overflow: "visible" });
        },
      });

      tl.to(videoStageRef.current, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.85,
        ease: "power3.out",
      })
        .to(
          greetingLines,
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.78,
            stagger: 0.09,
            ease: "power4.out",
          },
          "-=0.65"
        )
        .to(
          headingRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power3.out",
          },
          "-=0.55"
        )
        .to(
          cardEl,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            ease: "power3.out",
          },
          "-=0.45"
        )
        .to(
          bodyParagraphs,
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: "power2.out",
          },
          "-=0.4"
        );

      // 3. Desktop Gentle Scroll Parallax Between Columns
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        if (leftParallaxRef.current) {
          gsap.fromTo(
            leftParallaxRef.current,
            { y: 18 },
            {
              y: -20,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            }
          );
        }

        if (centerParallaxRef.current) {
          gsap.fromTo(
            centerParallaxRef.current,
            { y: 26 },
            {
              y: -16,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            }
          );
        }

        if (rightParallaxRef.current) {
          gsap.fromTo(
            rightParallaxRef.current,
            { y: 32 },
            {
              y: -18,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            }
          );
        }
      });

      // 4. Subtle Hover Spotlight & Tilt on the About Card
      if (canHover && cardEl) {
        const rx = gsap.quickTo(cardEl, "rotateX", {
          duration: 0.4,
          ease: "power3.out",
          force3D: true,
        });
        const ry = gsap.quickTo(cardEl, "rotateY", {
          duration: 0.4,
          ease: "power3.out",
          force3D: true,
        });
        const spotX = spotlightRef.current
          ? gsap.quickTo(spotlightRef.current, "x", {
              duration: 0.35,
              ease: "power3.out",
              force3D: true,
            })
          : null;
        const spotY = spotlightRef.current
          ? gsap.quickTo(spotlightRef.current, "y", {
              duration: 0.35,
              ease: "power3.out",
              force3D: true,
            })
          : null;

        handleCardEnter = () => {
          if (spotlightRef.current) {
            gsap.to(spotlightRef.current, {
              opacity: 1,
              duration: 0.3,
              ease: "power2.out",
            });
          }
        };

        handleCardMove = (e) => {
          const rect = cardEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const localX = e.clientX - rect.left;
          const localY = e.clientY - rect.top;
          const xNorm = localX / rect.width - 0.5;
          const yNorm = localY / rect.height - 0.5;
          ry(xNorm * 4);
          rx(yNorm * -4);
          spotX?.(localX);
          spotY?.(localY);
        };

        handleCardLeave = () => {
          rx(0);
          ry(0);
          if (spotlightRef.current) {
            gsap.to(spotlightRef.current, {
              opacity: 0,
              duration: 0.35,
              ease: "power2.out",
            });
          }
        };

        cardEl.addEventListener("mouseenter", handleCardEnter);
        cardEl.addEventListener("mousemove", handleCardMove, { passive: true });
        cardEl.addEventListener("mouseleave", handleCardLeave);
      }

      // 5. Auto-play video only when visible
      if (typeof IntersectionObserver !== "undefined") {
        intersectionObserver = new IntersectionObserver(
          ([entry]) => {
            const visible = Boolean(entry?.isIntersecting);
            if (visible) {
              videoRef.current?.play().catch(() => {});
            } else {
              videoRef.current?.pause();
            }
          },
          { threshold: 0.08 }
        );
        intersectionObserver.observe(root);
      }
    }, sectionRef);

    return () => {
      if (cardEl) {
        if (handleCardEnter) cardEl.removeEventListener("mouseenter", handleCardEnter);
        if (handleCardMove) cardEl.removeEventListener("mousemove", handleCardMove);
        if (handleCardLeave) cardEl.removeEventListener("mouseleave", handleCardLeave);
      }
      intersectionObserver?.disconnect();
      ctx.revert();
    };
  }, []);

  // Matching Hero's playful interactive letter hover & elastic click
  const handleLetterHover = (index, entering) => {
    if (!isReadyRef.current || reducedMotionRef.current) return;
    const el = nameLetterRefs.current[index];
    if (!el) return;

    gsap.to(el, {
      y: entering ? -10 : 0,
      scale: entering ? 1.08 : 1,
      rotate: entering ? (index % 2 === 0 ? -4 : 4) : 0,
      duration: 0.35,
      ease: entering ? "back.out(1.7)" : "power3.out",
      overwrite: "auto",
      force3D: true,
    });
  };

  const handleLetterClick = (index) => {
    if (!isReadyRef.current || reducedMotionRef.current) return;
    const el = nameLetterRefs.current[index];
    if (!el) return;

    gsap
      .timeline({ overwrite: "auto" })
      .to(el, {
        scaleX: 1.16,
        scaleY: 0.84,
        y: 4,
        duration: 0.1,
        ease: "power2.out",
        force3D: true,
      })
      .to(el, {
        scaleX: 1,
        scaleY: 1,
        scale: 1,
        y: 0,
        duration: 0.55,
        ease: "elastic.out(1.05, 0.45)",
        force3D: true,
      });
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative min-h-[100dvh] flex items-center bg-[#291C0E] text-[#F9DDB1] py-16 sm:py-20 lg:py-16 overflow-x-clip"
    >
      {/* Subtle warm ambient glows on the dark espresso canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-[16%] -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(249,221,177,0.14)_0%,rgba(41,28,14,0)_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-[8%] w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,rgba(110,71,59,0.32)_0%,rgba(41,28,14,0)_72%)]"
      />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8 xl:gap-12 items-center">
          {/* LEFT: Warm Cream Arch Portal */}
          <div
            ref={leftParallaxRef}
            className="md:col-span-5 lg:col-span-4 flex justify-center will-change-transform"
          >
            <div className="relative w-full max-w-[320px] sm:max-w-[360px] lg:max-w-[390px]">
              <div
                ref={videoStageRef}
                className="relative overflow-hidden rounded-t-[200px] rounded-b-[34px] border-2 border-[#F9DDB1]/80 bg-[#F7E3BA] shadow-[0_24px_60px_rgba(0,0,0,0.45),0_0_45px_rgba(249,221,177,0.12)] aspect-[3/4] will-change-transform"
              >
                <video
                  ref={videoRef}
                  src="/vedio/Rina.mp4"
                  poster="/RinaAavtar.png"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  onEnded={(e) => {
                    e.currentTarget.currentTime = 0;
                    e.currentTarget.play().catch(() => {});
                  }}
                  style={{
                    maskImage:
                      "radial-gradient(ellipse 84% 92% at 50% 48%, black 66%, transparent 100%)",
                    WebkitMaskImage:
                      "radial-gradient(ellipse 84% 92% at 50% 48%, black 66%, transparent 100%)",
                  }}
                  className="h-full w-full object-cover object-top pointer-events-none select-none"
                />
              </div>
            </div>
          </div>

          {/* CENTER: Bold Stacked "HELLO! / MY NAME / IS / RINA" */}
          <div
            ref={centerParallaxRef}
            className="md:col-span-7 lg:col-span-4 flex flex-col items-center md:items-start lg:items-center justify-center will-change-transform"
          >
            <h2 className="font-bagel uppercase leading-[0.98] tracking-tight text-center md:text-left select-none text-[clamp(3.1rem,7vw,5rem)] lg:text-[clamp(3.3rem,4.9vw,5.2rem)]">
              {PROFILE.greetingPrefixLines.map((line) => (
                <span
                  key={line}
                  className="about-greeting-mask block overflow-hidden py-0.5"
                >
                  <span className="about-greeting-line inline-block text-[#C9A37C] transition-transform duration-300 hover:translate-x-1.5">
                    {line}
                  </span>
                </span>
              ))}

              {/* Interactive "RINA" letters matching Hero.jsx physics */}
              <span className="about-greeting-mask block overflow-hidden py-1">
                <span className="about-greeting-line inline-flex items-baseline gap-[0.04em]">
                  {PROFILE.nameLetters.map((char, i) => (
                    <span
                      key={`${char}-${i}`}
                      onMouseEnter={() => handleLetterHover(i, true)}
                      onMouseLeave={() => handleLetterHover(i, false)}
                      onClick={() => handleLetterClick(i)}
                      className="about-name-letter inline-block cursor-pointer text-[#F9DDB1] [text-shadow:0_6px_26px_rgba(249,221,177,0.22)] will-change-transform"
                    >
                      {char}
                    </span>
                  ))}
                </span>
              </span>
            </h2>
          </div>

          {/* RIGHT: Centered "ABOUT ME" + High-Contrast Roasted Cocoa Card */}
          <div
            ref={rightParallaxRef}
            className="md:col-span-12 lg:col-span-4 flex flex-col items-center will-change-transform [perspective:1000px]"
          >
            <h3
              ref={headingRef}
              className="font-bagel text-center text-[clamp(1.95rem,3.6vw,2.6rem)] leading-none tracking-wide text-[#F9DDB1] mb-4 will-change-transform"
            >
              {PROFILE.aboutHeading}
            </h3>

            <div
              ref={cardRef}
              className="relative w-full max-w-[440px] lg:max-w-[420px] overflow-hidden rounded-[28px] border border-[#F9DDB1]/40 bg-[#58382B] px-7 py-7 sm:px-8 sm:py-8 shadow-[0_24px_54px_rgba(0,0,0,0.42)] transition-colors duration-300 hover:border-[#F9DDB1]/65 will-change-transform"
            >
              {/* Warm cursor spotlight */}
              <div
                ref={spotlightRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(249,221,177,0.16)_0%,rgba(249,221,177,0)_70%)] opacity-0 will-change-transform"
              />

              <div className="relative z-10 space-y-4 text-[15px] sm:text-[15.5px] leading-[1.68] text-[#FFF3DF]/90">
                {PROFILE.paragraphs.map((text, idx) => (
                  <p key={idx} className="about-body-line">
                    {text}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
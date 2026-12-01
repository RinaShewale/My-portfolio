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
      A{" "}
      <strong className="font-semibold text-[#F9DDB1] underline decoration-[#F9DDB1]/30 decoration-2 underline-offset-4 transition-colors duration-300 hover:decoration-[#F9DDB1]">
        Fullstack Developer
      </strong>{" "}
      passionate about transforming ideas into fast, functional, and
      user-friendly digital experiences.
    </>,
    <>
      My journey combines modern frontend craft with{" "}
      <span className="font-medium text-[#F9DDB1] underline decoration-[#F9DDB1]/25 decoration-2 underline-offset-4 transition-colors duration-300 hover:decoration-[#F9DDB1]">
        React, Tailwind CSS, and smooth GSAP animations
      </span>{" "}
      alongside reliable backend engineering using{" "}
      <span className="font-medium text-[#F9DDB1] underline decoration-[#F9DDB1]/25 decoration-2 underline-offset-4 transition-colors duration-300 hover:decoration-[#F9DDB1]">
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

  const glowLeftRef = useRef(null);
  const glowRightRef = useRef(null);

  const leftParallaxRef = useRef(null);
  const centerParallaxRef = useRef(null);
  const rightParallaxRef = useRef(null);

  const archHaloRef = useRef(null);
  const videoStageRef = useRef(null);
  const videoRef = useRef(null);
  const greetingBlockRef = useRef(null);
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
    let isMounted = true;
    const cleanups = [];

    const cardEl = cardRef.current;
    const archEl = videoStageRef.current;

    const ctx = gsap.context(() => {
      const root = sectionRef.current;
      if (!root) return;

      const greetingLines = gsap.utils.toArray(".about-greeting-line", root);
      const greetingMasks = gsap.utils.toArray(".about-greeting-mask", root);
      const bodyParagraphs = gsap.utils.toArray(".about-body-line", root);
      nameLetterRefs.current = gsap.utils.toArray(".about-name-letter", root);

      const syncGreetingInteractiveState = (progress) => {
        if (progress >= 0.72 && !isReadyRef.current) {
          isReadyRef.current = true;
          gsap.set(greetingMasks, { overflow: "visible" });
        } else if (progress < 0.72 && isReadyRef.current) {
          isReadyRef.current = false;
          gsap.set(greetingMasks, { overflow: "hidden" });
          gsap.to(nameLetterRefs.current, {
            y: 0,
            scale: 1,
            rotate: 0,
            duration: 0.2,
            overwrite: "auto",
            force3D: true,
          });
        }
      };

      if (prefersReducedMotion) {
        isReadyRef.current = true;
        gsap.set(greetingMasks, { overflow: "visible" });
        gsap.set(
          [
            archEl,
            archHaloRef.current,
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

      // 1. Universal Scroll-Scrubbed Ambient Motion (keeps -50% centering on left glow)
      if (glowLeftRef.current) {
        gsap.fromTo(
          glowLeftRef.current,
          { yPercent: -58, scale: 0.94 },
          {
            yPercent: -42,
            scale: 1.06,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.5,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (glowRightRef.current) {
        gsap.fromTo(
          glowRightRef.current,
          { y: 30, scale: 1.04 },
          {
            y: -30,
            scale: 0.96,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.5,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // Subtle inner portrait depth inside the arch on scroll
      if (videoRef.current && archEl) {
        gsap.fromTo(
          videoRef.current,
          { scale: 1.06, yPercent: -2 },
          {
            scale: 1.0,
            yPercent: 2,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: leftParallaxRef.current || archEl,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 2. Responsive Scroll-Scrubbed Forward & Backward Entrance + Parallax via gsap.matchMedia
      const mm = gsap.matchMedia();

      // DESKTOP (1024px+)
      mm.add("(min-width: 1024px)", () => {
        gsap.set(greetingMasks, { overflow: "hidden" });
        gsap.set(archEl, { opacity: 0, y: 48, scale: 0.92, force3D: true });
        gsap.set(archHaloRef.current, { opacity: 0, scale: 0.88, force3D: true });
        gsap.set(greetingLines, { opacity: 0, yPercent: 112, force3D: true });
        gsap.set(headingRef.current, { opacity: 0, y: 28, force3D: true });
        gsap.set(cardEl, { opacity: 0, y: 42, scale: 0.95, force3D: true });
        gsap.set(bodyParagraphs, { opacity: 0, y: 18, force3D: true });

        const tl = gsap.timeline({
          defaults: { force3D: true },
          scrollTrigger: {
            trigger: root,
            start: "top 92%",
            end: "top 18%",
            scrub: 0.85,
            invalidateOnRefresh: true,
            onUpdate: (self) => syncGreetingInteractiveState(self.progress),
          },
        });

        tl.to(archEl, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          ease: "power2.out",
        })
          .to(
            archHaloRef.current,
            {
              opacity: 1,
              scale: 1,
              duration: 0.85,
              ease: "power2.out",
            },
            "<+0.1"
          )
          .to(
            greetingLines,
            {
              opacity: 1,
              yPercent: 0,
              duration: 0.78,
              stagger: 0.08,
              ease: "power3.out",
            },
            "<+0.08"
          )
          .to(
            headingRef.current,
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
            },
            "<+0.15"
          )
          .to(
            cardEl,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.75,
              ease: "power2.out",
            },
            "<+0.1"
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
            "<+0.15"
          );

        const parallaxConfig = [
          { ref: leftParallaxRef.current, fromY: 24, toY: -24 },
          { ref: centerParallaxRef.current, fromY: 34, toY: -34 },
          { ref: rightParallaxRef.current, fromY: 44, toY: -44 },
        ];

        parallaxConfig.forEach(({ ref, fromY, toY }) => {
          if (!ref) return;
          gsap.fromTo(
            ref,
            { y: fromY },
            {
              y: toY,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.1,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      });

      // MOBILE & TABLET (< 1024px)
      mm.add("(max-width: 1023px)", () => {
        gsap.set(greetingMasks, { overflow: "hidden" });
        gsap.set(archEl, { opacity: 0, y: 36, scale: 0.92, force3D: true });
        gsap.set(archHaloRef.current, { opacity: 0, scale: 0.88, force3D: true });
        gsap.set(greetingLines, { opacity: 0, yPercent: 112, force3D: true });
        gsap.set(headingRef.current, { opacity: 0, y: 24, force3D: true });
        gsap.set(cardEl, { opacity: 0, y: 32, scale: 0.96, force3D: true });
        gsap.set(bodyParagraphs, { opacity: 0, y: 16, force3D: true });

        gsap
          .timeline({
            defaults: { force3D: true },
            scrollTrigger: {
              trigger: leftParallaxRef.current || archEl,
              start: "top 92%",
              end: "top 45%",
              scrub: 0.85,
              invalidateOnRefresh: true,
            },
          })
          .to(archEl, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            ease: "power2.out",
          })
          .to(
            archHaloRef.current,
            { opacity: 1, scale: 1, duration: 0.75, ease: "power2.out" },
            "<+0.1"
          );

        gsap.to(greetingLines, {
          opacity: 1,
          yPercent: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
          force3D: true,
          scrollTrigger: {
            trigger: greetingBlockRef.current,
            start: "top 92%",
            end: "top 50%",
            scrub: 0.85,
            invalidateOnRefresh: true,
            onUpdate: (self) => syncGreetingInteractiveState(self.progress),
          },
        });

        gsap
          .timeline({
            defaults: { force3D: true },
            scrollTrigger: {
              trigger: rightParallaxRef.current || headingRef.current,
              start: "top 94%",
              end: "bottom 98%",
              scrub: 0.85,
              invalidateOnRefresh: true,
            },
          })
          .to(headingRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out",
          })
          .to(
            cardEl,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.65,
              ease: "power2.out",
            },
            "<+0.1"
          )
          .to(
            bodyParagraphs,
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.08,
              ease: "power2.out",
            },
            "<+0.15"
          );
      });

      // 3. Desktop Interactive Hover: Spotlight + Gentle 3D Tilt on Card & Arch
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
              duration: 0.3,
              ease: "power3.out",
              force3D: true,
            })
          : null;
        const spotY = spotlightRef.current
          ? gsap.quickTo(spotlightRef.current, "y", {
              duration: 0.3,
              ease: "power3.out",
              force3D: true,
            })
          : null;

        const handleCardEnter = () => {
          if (spotlightRef.current) {
            gsap.to(spotlightRef.current, {
              opacity: 1,
              duration: 0.3,
              ease: "power2.out",
            });
          }
        };

        const handleCardMove = (e) => {
          const rect = cardEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const localX = e.clientX - rect.left;
          const localY = e.clientY - rect.top;
          const xNorm = localX / rect.width - 0.5;
          const yNorm = localY / rect.height - 0.5;
          ry(xNorm * 4.5);
          rx(yNorm * -4.5);
          spotX?.(localX);
          spotY?.(localY);
        };

        const handleCardLeave = () => {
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

        cleanups.push(() => {
          cardEl.removeEventListener("mouseenter", handleCardEnter);
          cardEl.removeEventListener("mousemove", handleCardMove);
          cardEl.removeEventListener("mouseleave", handleCardLeave);
        });
      }

      if (canHover && archEl) {
        const archRx = gsap.quickTo(archEl, "rotateX", {
          duration: 0.45,
          ease: "power3.out",
          force3D: true,
        });
        const archRy = gsap.quickTo(archEl, "rotateY", {
          duration: 0.45,
          ease: "power3.out",
          force3D: true,
        });

        const handleArchMove = (e) => {
          if (!isReadyRef.current) return;
          const rect = archEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const xNorm = (e.clientX - rect.left) / rect.width - 0.5;
          const yNorm = (e.clientY - rect.top) / rect.height - 0.5;
          archRy(xNorm * 5);
          archRx(yNorm * -5);
        };

        const handleArchLeave = () => {
          archRx(0);
          archRy(0);
        };

        archEl.addEventListener("mousemove", handleArchMove, { passive: true });
        archEl.addEventListener("mouseleave", handleArchLeave);

        cleanups.push(() => {
          archEl.removeEventListener("mousemove", handleArchMove);
          archEl.removeEventListener("mouseleave", handleArchLeave);
        });
      }

      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (isMounted) ScrollTrigger.refresh();
        });
      }

      // 4. Play Video Only When Section Is Visible
      if (typeof IntersectionObserver !== "undefined") {
        intersectionObserver = new IntersectionObserver(
          ([entry]) => {
            if (entry?.isIntersecting) {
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
      isMounted = false;
      cleanups.forEach((fn) => fn());
      intersectionObserver?.disconnect();
      ctx.revert();
    };
  }, []);

  const handleLetterHover = (index, entering) => {
    if (!isReadyRef.current || reducedMotionRef.current) return;
    const el = nameLetterRefs.current[index];
    if (!el) return;

    gsap.to(el, {
      y: entering ? -10 : 0,
      scale: entering ? 1.09 : 1,
      rotate: entering ? (index % 2 === 0 ? -5 : 5) : 0,
      duration: 0.35,
      ease: entering ? "back.out(1.8)" : "power3.out",
      overwrite: "auto",
      force3D: true,
    });
  };

  const handleLetterBounce = (index) => {
    if (!isReadyRef.current || reducedMotionRef.current) return;
    const el = nameLetterRefs.current[index];
    if (!el) return;

    gsap
      .timeline({ overwrite: "auto" })
      .to(el, {
        scaleX: 1.18,
        scaleY: 0.82,
        y: 5,
        duration: 0.1,
        ease: "power2.out",
        force3D: true,
      })
      .to(el, {
        scaleX: 1,
        scaleY: 1,
        scale: 1,
        y: 0,
        rotate: 0,
        duration: 0.58,
        ease: "elastic.out(1.08, 0.42)",
        force3D: true,
      });
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative min-h-[100dvh] flex items-center bg-[#291C0E] text-[#F9DDB1] py-12 sm:py-16 lg:py-12 overflow-hidden"
    >
      {/* Scroll-scrubbed warm ambient glows */}
      <div
        ref={glowLeftRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-[10%] sm:left-[16%] -translate-y-1/2 w-[340px] sm:w-[500px] h-[340px] sm:h-[500px] rounded-full bg-[radial-gradient(circle,rgba(249,221,177,0.14)_0%,rgba(41,28,14,0)_72%)] will-change-transform"
      />
      <div
        ref={glowRightRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-[4%] sm:right-[8%] w-[320px] sm:w-[460px] h-[320px] sm:h-[460px] rounded-full bg-[radial-gradient(circle,rgba(110,71,59,0.34)_0%,rgba(41,28,14,0)_72%)] will-change-transform"
      />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-5 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-x-8 md:gap-y-12 lg:gap-8 xl:gap-12 items-center">
          {/* LEFT: Warm Cream Arch Portal */}
          <div
            ref={leftParallaxRef}
            className="md:col-span-5 lg:col-span-4 flex justify-center will-change-transform [perspective:1000px]"
          >
            <div className="relative w-full max-w-[270px] sm:max-w-[330px] md:max-w-[340px] lg:max-w-[350px] xl:max-w-[390px]">
              <div
                ref={archHaloRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 rounded-t-[212px] rounded-b-[42px] border border-[#F9DDB1]/15 will-change-transform"
              />

              <div
                ref={videoStageRef}
                className="group relative overflow-hidden rounded-t-[200px] rounded-b-[34px] border-2 border-[#F9DDB1]/80 bg-[#F7E3BA] shadow-[0_24px_60px_rgba(0,0,0,0.45),0_0_45px_rgba(249,221,177,0.12)] aspect-[3/4] will-change-transform transition-shadow duration-500 hover:shadow-[0_28px_70px_rgba(0,0,0,0.55),0_0_55px_rgba(249,221,177,0.2)]"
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
                  className="h-full w-full object-cover object-top pointer-events-none select-none will-change-transform"
                />
              </div>
            </div>
          </div>

          {/* CENTER: Bold Stacked "HELLO! / MY NAME / IS / RINA" */}
          <div
            ref={centerParallaxRef}
            className="md:col-span-7 lg:col-span-4 flex flex-col items-center md:items-start lg:items-center justify-center will-change-transform"
          >
            <h2
              ref={greetingBlockRef}
              className="font-bagel uppercase leading-[0.98] tracking-tight text-center md:text-left select-none text-[clamp(2.55rem,11vw,3.8rem)] sm:text-[clamp(3.1rem,8vw,4.6rem)] md:text-[clamp(3rem,5.5vw,4.3rem)] lg:text-[clamp(3.2rem,4.7vw,5.1rem)]"
            >
              {PROFILE.greetingPrefixLines.map((line) => (
                <span
                  key={line}
                  className="about-greeting-mask block overflow-hidden py-0.5"
                >
                  <span className="about-greeting-line inline-block text-[#C9A37C] transition-all duration-300 hover:translate-x-1.5 hover:text-[#DFBE9A]">
                    {line}
                  </span>
                </span>
              ))}

              <span className="about-greeting-mask block overflow-hidden py-1">
                <span
                  className="about-greeting-line inline-flex items-baseline gap-[0.04em]"
                  aria-label="RINA"
                >
                  {PROFILE.nameLetters.map((char, i) => (
                    <span
                      key={`${char}-${i}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Bounce letter ${char}`}
                      onMouseEnter={() => handleLetterHover(i, true)}
                      onMouseLeave={() => handleLetterHover(i, false)}
                      onClick={() => handleLetterBounce(i)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleLetterBounce(i);
                        }
                      }}
                      className="about-name-letter inline-block cursor-pointer touch-manipulation text-[#F9DDB1] [text-shadow:0_6px_26px_rgba(249,221,177,0.22)] focus:outline-none focus-visible:text-[#FFF3DF] will-change-transform"
                    >
                      {char}
                    </span>
                  ))}
                </span>
              </span>
            </h2>
          </div>

          {/* RIGHT: Centered "ABOUT ME" + Roasted Cocoa Card */}
          <div
            ref={rightParallaxRef}
            className="md:col-span-12 lg:col-span-4 flex flex-col items-center will-change-transform [perspective:1000px]"
          >
            <h3
              ref={headingRef}
              className="font-bagel text-center text-[clamp(1.85rem,6vw,2.5rem)] lg:text-[clamp(1.95rem,3.4vw,2.6rem)] leading-none tracking-wide text-[#F9DDB1] mb-4 will-change-transform"
            >
              {PROFILE.aboutHeading}
            </h3>

            <div
              ref={cardRef}
              className="relative w-full max-w-[440px] md:max-w-[580px] lg:max-w-[420px] overflow-hidden rounded-[26px] sm:rounded-[28px] border border-[#F9DDB1]/40 bg-[#58382B]/95 px-6 py-6 sm:px-8 sm:py-8 shadow-[0_24px_54px_rgba(0,0,0,0.42)] transition-colors duration-300 hover:border-[#F9DDB1]/70 active:scale-[0.995] will-change-transform"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#F9DDB1]/45 to-transparent"
              />

              <div
                ref={spotlightRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(249,221,177,0.18)_0%,rgba(249,221,177,0)_70%)] opacity-0 will-change-transform"
              />

              <div className="relative z-10 space-y-4 text-[14.5px] sm:text-[15.5px] leading-[1.68] text-[#FFF3DF]/90">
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
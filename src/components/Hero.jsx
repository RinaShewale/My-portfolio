import { useEffect, useRef } from "react";
import gsap from "gsap";
import AnimatedGirl from "./AnimatedGirl";

const LETTERS = "PORTFOLiO".split("");
const LEFT_LETTERS = LETTERS.slice(0, 4); // PORT
const RIGHT_LETTERS = LETTERS.slice(4); // FOLiO
const MID_INDEX = (LETTERS.length - 1) / 2;

const DEFAULT_GIRL_METRICS = {
  centerRatio: 0.5,
  leftExtentRatio: 0.21,
  rightExtentRatio: 0.21,
};

const measureGirlVisualMetrics = (img) => {
  if (!img || !img.naturalWidth || !img.naturalHeight) {
    return DEFAULT_GIRL_METRICS;
  }

  try {
    const sampleW = 240;
    const sampleH = Math.max(
      1,
      Math.round((img.naturalHeight / img.naturalWidth) * sampleW)
    );
    const canvas = document.createElement("canvas");
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return DEFAULT_GIRL_METRICS;

    ctx.drawImage(img, 0, 0, sampleW, sampleH);
    const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

    // Find vertical bounds of opaque pixels
    let minY = sampleH;
    let maxY = -1;
    for (let y = 0; y < sampleH; y++) {
      for (let x = 0; x < sampleW; x++) {
        if (data[(y * sampleW + x) * 4 + 3] > 24) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxY <= minY) return DEFAULT_GIRL_METRICS;

    // Scan torso/waist band (36% - 72% down her height) where PORT | FOLiO sits
    const bandStart = Math.floor(minY + (maxY - minY) * 0.36);
    const bandEnd = Math.ceil(minY + (maxY - minY) * 0.72);

    let bandMinX = sampleW;
    let bandMaxX = -1;
    let centerSum = 0;
    let rowCount = 0;

    for (let y = bandStart; y <= bandEnd; y++) {
      let rowMin = sampleW;
      let rowMax = -1;
      for (let x = 0; x < sampleW; x++) {
        if (data[(y * sampleW + x) * 4 + 3] > 24) {
          if (x < rowMin) rowMin = x;
          if (x > rowMax) rowMax = x;
        }
      }
      if (rowMax >= rowMin) {
        if (rowMin < bandMinX) bandMinX = rowMin;
        if (rowMax > bandMaxX) bandMaxX = rowMax;
        centerSum += (rowMin + rowMax) / 2;
        rowCount++;
      }
    }

    if (bandMaxX <= bandMinX || rowCount === 0) return DEFAULT_GIRL_METRICS;

    const avgCenter = centerSum / rowCount;
    return {
      centerRatio: avgCenter / sampleW,
      leftExtentRatio: Math.max(0.12, (avgCenter - bandMinX) / sampleW),
      rightExtentRatio: Math.max(0.12, (bandMaxX - avgCenter) / sampleW),
    };
  } catch {
    return DEFAULT_GIRL_METRICS;
  }
};

export default function Hero() {
  const heroRef = useRef(null);
  const glowRef = useRef(null);
  const wordmarkRef = useRef(null);
  const isReadyRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const hoveredIndexRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    reducedMotionRef.current = prefersReducedMotion;

    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    let handleMouseMove;
    let handleMouseLeave;
    let handleResize;
    let handleImgLoad;
    let resizeObserver;
    let isMounted = true;
    let girlMetrics = DEFAULT_GIRL_METRICS;

    const ctx = gsap.context(() => {
      const root = heroRef.current;
      if (!root) return;

      const letters = gsap.utils.toArray(".letter-inner", root);
      const letterMasks = gsap.utils.toArray(".letter-mask", root);
      const leftEl = root.querySelector(".wordmark-left");
      const rightEl = root.querySelector(".wordmark-right");
      const girlEl = root.querySelector(".hero-girl");
      const girlFloatEl = root.querySelector(".hero-girl-float");
      const girlCenterEl = root.querySelector(".hero-girl-center");
      const girlImg = root.querySelector(".hero-girl-img");

      const getLayoutOffsets = () => {
        if (!root || !leftEl || !rightEl || !girlImg) {
          return { leftX: 0, rightX: 0, girlOffsetX: 0 };
        }

        const heroRect = root.getBoundingClientRect();
        const leftRect = leftEl.getBoundingClientRect();
        const rightRect = rightEl.getBoundingClientRect();

        const heroCenter = heroRect.left + heroRect.width / 2;
        const wmScale =
          Number(gsap.getProperty(wordmarkRef.current, "scale")) || 1;
        const currentWordX =
          Number(gsap.getProperty(wordmarkRef.current, "x")) || 0;
        const currentLeftX = Number(gsap.getProperty(leftEl, "x")) || 0;
        const currentRightX = Number(gsap.getProperty(rightEl, "x")) || 0;

        // Scale- & parallax-invariant base edge positions relative to heroCenter
        const baseLeftRight =
          heroCenter +
          (leftRect.right - heroCenter - currentWordX) / wmScale -
          currentLeftX;
        const baseRightLeft =
          heroCenter +
          (rightRect.left - heroCenter - currentWordX) / wmScale -
          currentRightX;

        const leftWidth = leftRect.width / wmScale;
        const rightWidth = rightRect.width / wmScale;

        const imgW = girlImg.clientWidth || 320;
        const girlOffsetX = (0.5 - girlMetrics.centerRatio) * imgW;

        const clearance = Math.max(14, Math.min(34, heroRect.width * 0.024));
        const leftHalfGap = Math.min(
          girlMetrics.leftExtentRatio * imgW + clearance,
          heroRect.width * 0.14
        );
        const rightHalfGap = Math.min(
          girlMetrics.rightExtentRatio * imgW + clearance,
          heroRect.width * 0.14
        );
        const opticalLeftNudge = Math.min(8, clearance * 0.25);

        // Keep wordmark cleanly inside viewport edges on narrow screens
        const edgePad = Math.max(12, heroRect.width * 0.025);
        const desiredLeftRight = heroCenter - leftHalfGap + opticalLeftNudge;
        const minLeftRight = Math.min(
          heroCenter - 10,
          heroRect.left + edgePad + leftWidth
        );
        const targetLeftRight = Math.max(desiredLeftRight, minLeftRight);

        const desiredRightLeft = heroCenter + rightHalfGap;
        const maxRightLeft = Math.max(
          heroCenter + 10,
          heroRect.right - edgePad - rightWidth
        );
        const targetRightLeft = Math.min(desiredRightLeft, maxRightLeft);

        return {
          girlOffsetX,
          leftX: targetLeftRight - baseLeftRight,
          rightX: targetRightLeft - baseRightLeft,
        };
      };

      const syncCentering = (smooth = false) => {
        if (!isMounted) return;
        if (girlImg?.complete && girlImg.naturalWidth > 0) {
          girlMetrics = measureGirlVisualMetrics(girlImg);
        }

        const { girlOffsetX, leftX, rightX } = getLayoutOffsets();

        if (smooth && isReadyRef.current) {
          if (girlCenterEl) {
            gsap.to(girlCenterEl, {
              x: girlOffsetX,
              duration: 0.45,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
          gsap.to(leftEl, {
            x: leftX,
            duration: 0.45,
            ease: "power2.out",
            overwrite: "auto",
          });
          gsap.to(rightEl, {
            x: rightX,
            duration: 0.45,
            ease: "power2.out",
            overwrite: "auto",
          });
          return;
        }

        if (girlCenterEl) {
          gsap.set(girlCenterEl, { x: girlOffsetX });
        }
        if (isReadyRef.current) {
          gsap.set(leftEl, { x: leftX });
          gsap.set(rightEl, { x: rightX });
        }
      };

      if (girlImg) {
        if (girlImg.complete && girlImg.naturalWidth > 0) {
          girlMetrics = measureGirlVisualMetrics(girlImg);
        } else {
          handleImgLoad = () => {
            girlMetrics = measureGirlVisualMetrics(girlImg);
            syncCentering(true);
          };
          girlImg.addEventListener("load", handleImgLoad, { once: true });
        }
      }

      if (prefersReducedMotion) {
        gsap.set(letters, {
          opacity: 1,
          yPercent: 0,
          y: 0,
          scale: 1,
          rotate: 0,
        });
        gsap.set(glowRef.current, { opacity: 1, scale: 1 });
        gsap.set(letterMasks, { overflow: "visible" });
        isReadyRef.current = true;
        syncCentering(false);
        gsap.set(".hero-girl", {
          opacity: 1,
          y: 0,
          scale: 1,
          rotate: 0,
        });
        gsap.set(".hero-sparkle", { opacity: 1, scale: 1, rotate: 0 });
        return;
      }

      // Initial states
      gsap.set(letters, {
        opacity: 0,
        yPercent: 112,
        scale: 0.94,
        rotate: (i) => (i - MID_INDEX) * 1.15,
        transformOrigin: "50% 100%",
      });
      gsap.set(leftEl, { transformOrigin: "100% 50%" });
      gsap.set(rightEl, { transformOrigin: "0% 50%" });

      gsap.set(girlCenterEl, { x: () => getLayoutOffsets().girlOffsetX });

      gsap.set(".hero-girl", {
        y: () =>
          Math.max((girlEl?.offsetHeight || 0) * 0.82, window.innerHeight * 0.48),
        scale: 0.9,
        rotate: -1.4,
        opacity: 0,
        transformOrigin: "50% 100%",
      });
      gsap.set(".hero-bottom-glow", { scaleY: 0, scaleX: 0.72, opacity: 0 });
      gsap.set(".hero-sparkle", { scale: 0, rotate: -25, opacity: 0 });

      const tl = gsap.timeline({
        delay: 0.06,
        onComplete: () => {
          isReadyRef.current = true;
          syncCentering(true);

          // Subtle ambient breathing on background glow + sparkle
          gsap.to(glowRef.current, {
            scale: 1.06,
            duration: 4.4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".hero-sparkle", {
            scale: 1.07,
            rotate: 5,
            duration: 3.0,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        },
      });

      // 1. Wordmark camera settle + silky masked slice reveal
      tl.fromTo(
        wordmarkRef.current,
        { scale: 1.04 },
        {
          scale: 1,
          duration: 0.95,
          ease: "power3.out",
        },
        0
      )
        .to(
          letters,
          {
            opacity: 1,
            duration: 0.32,
            stagger: { each: 0.042, from: "edges" },
            ease: "power2.out",
          },
          0
        )
        .to(
          letters,
          {
            yPercent: 0,
            scale: 1,
            rotate: 0,
            duration: 0.95,
            stagger: { each: 0.042, from: "edges" },
            ease: "power4.out",
          },
          0
        )
        .fromTo(
          glowRef.current,
          { scale: 0.75, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 1.1,
            ease: "power2.out",
          },
          0.04
        )

        // 2. Smooth anticipation: clean breath + bottom beam rise
        .addLabel("charge", 0.78)
        .to(
          wordmarkRef.current,
          {
            scale: 0.986,
            duration: 0.3,
            ease: "sine.inOut",
          },
          "charge"
        )
        .to(
          ".hero-bottom-glow",
          {
            scaleY: 1,
            scaleX: 1,
            opacity: 0.85,
            duration: 0.55,
            ease: "power2.inOut",
          },
          "charge+=0.02"
        )

        // 3. Parting leads smoothly so the curtain opens for the avatar
        .addLabel("part", "charge+=0.3")
        .set(letterMasks, { overflow: "visible" }, "part+=0.05")
        .to(
          wordmarkRef.current,
          {
            scale: 1,
            duration: 0.85,
            ease: "power3.out",
          },
          "part"
        )
        .to(
          leftEl,
          {
            x: () => getLayoutOffsets().leftX,
            duration: 1.2,
            ease: "power3.inOut",
          },
          "part"
        )
        .to(
          rightEl,
          {
            x: () => getLayoutOffsets().rightX,
            duration: 1.2,
            ease: "power3.inOut",
          },
          "part"
        )
        // Organic air-cushion ripple radiating outward from the gap
        .to(
          letters,
          {
            y: (i) => {
              const distFromGap = i <= 3 ? 3 - i : i - 4;
              return -Math.max(2, 9 - distFromGap * 2.1);
            },
            rotate: (i) => {
              const distFromGap = i <= 3 ? 3 - i : i - 4;
              const dir = i <= 3 ? -1 : 1;
              return dir * Math.max(0.45, 2.1 - distFromGap * 0.45);
            },
            duration: 0.48,
            stagger: { each: 0.03, from: "center" },
            ease: "sine.out",
          },
          "part+=0.14"
        )
        .to(
          letters,
          {
            y: 0,
            rotate: 0,
            duration: 0.72,
            stagger: { each: 0.03, from: "center" },
            ease: "sine.inOut",
          },
          "part+=0.62"
        )

        // 4. Silky avatar glide into the opening
        .addLabel("revealGirl", "part+=0.18")
        .to(
          ".hero-girl",
          {
            opacity: 1,
            duration: 0.48,
            ease: "power2.out",
          },
          "revealGirl"
        )
        .to(
          ".hero-girl",
          {
            y: 0,
            duration: 1.32,
            ease: "power3.out",
          },
          "revealGirl"
        )
        .to(
          ".hero-girl",
          {
            rotate: 0,
            duration: 1.18,
            ease: "power2.out",
          },
          "revealGirl"
        )
        .to(
          ".hero-girl",
          {
            scale: 1.014,
            duration: 0.88,
            ease: "power2.out",
          },
          "revealGirl"
        )
        .to(
          ".hero-girl",
          {
            scale: 1,
            duration: 0.62,
            ease: "sine.inOut",
          },
          "revealGirl+=0.88"
        )

        // 5. Bottom beam settle
        .to(
          ".hero-bottom-glow",
          {
            opacity: 0.2,
            duration: 0.95,
            ease: "power2.out",
          },
          "revealGirl+=0.6"
        )

        // 6. Sparkle reveal
        .to(
          ".hero-sparkle",
          {
            scale: 1,
            rotate: 0,
            opacity: 1,
            duration: 0.55,
            ease: "back.out(1.7)",
          },
          "revealGirl+=0.82"
        );

      // Re-sync centering on resize, container layout changes, and font load
      handleResize = () => syncCentering(false);
      window.addEventListener("resize", handleResize);

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(() => syncCentering(false));
        resizeObserver.observe(root);
      }

      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          syncCentering(true);
        });
      }

      // 3-layer depth parallax (foreground x-only so bottom-0 stays flush)
      if (canHover) {
        const glowX = gsap.quickTo(glowRef.current, "x", {
          duration: 1.2,
          ease: "power3.out",
        });
        const glowY = gsap.quickTo(glowRef.current, "y", {
          duration: 1.2,
          ease: "power3.out",
        });
        const wordX = gsap.quickTo(wordmarkRef.current, "x", {
          duration: 0.95,
          ease: "power3.out",
        });
        const wordY = gsap.quickTo(wordmarkRef.current, "y", {
          duration: 0.95,
          ease: "power3.out",
        });
        const girlX = girlFloatEl
          ? gsap.quickTo(girlFloatEl, "x", {
              duration: 0.9,
              ease: "power3.out",
            })
          : null;

        handleMouseMove = (e) => {
          if (!isReadyRef.current) return;
          const rect = root.getBoundingClientRect();
          const xNorm = (e.clientX - rect.left) / rect.width - 0.5;
          const yNorm = (e.clientY - rect.top) / rect.height - 0.5;

          glowX(xNorm * -34);
          glowY(yNorm * -28);
          wordX(xNorm * -7);
          wordY(yNorm * -8);
          girlX?.(xNorm * 6);
        };

        handleMouseLeave = () => {
          glowX(0);
          glowY(0);
          wordX(0);
          wordY(0);
          girlX?.(0);
        };

        root.addEventListener("mousemove", handleMouseMove, { passive: true });
        root.addEventListener("mouseleave", handleMouseLeave);
      }
    }, heroRef);

    return () => {
      isMounted = false;
      const root = heroRef.current;
      if (handleMouseMove && root) {
        root.removeEventListener("mousemove", handleMouseMove);
      }
      if (handleMouseLeave && root) {
        root.removeEventListener("mouseleave", handleMouseLeave);
      }
      if (handleResize) {
        window.removeEventListener("resize", handleResize);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (handleImgLoad) {
        root
          ?.querySelector(".hero-girl-img")
          ?.removeEventListener("load", handleImgLoad);
      }
      if (root) {
        gsap.killTweensOf(root.querySelectorAll(".letter-hit"));
      }
      ctx.revert();
    };
  }, []);

  // State-driven letter physics: prevents neighbor fight on rapid mouse sweeps
  const updateLetterHover = (activeIndex) => {
    hoveredIndexRef.current = activeIndex;
    if (!isReadyRef.current || reducedMotionRef.current || !heroRef.current) {
      return;
    }

    const hits = heroRef.current.querySelectorAll(".letter-hit");
    hits.forEach((el, i) => {
      if (activeIndex === null) {
        gsap.to(el, {
          y: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          rotate: 0,
          duration: 0.68,
          ease: "elastic.out(1, 0.58)",
          overwrite: "auto",
        });
        return;
      }

      const dist = Math.abs(i - activeIndex);
      if (dist === 0) {
        gsap.to(el, {
          y: -14,
          scale: 1.07,
          scaleX: 1,
          scaleY: 1,
          rotate: i <= 3 ? -4 : 4,
          duration: 0.42,
          ease: "back.out(2.2)",
          overwrite: "auto",
        });
      } else if (dist === 1) {
        gsap.to(el, {
          y: -5,
          scale: 1.02,
          scaleX: 1,
          scaleY: 1,
          rotate: (i - activeIndex) * 1.5,
          duration: 0.38,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else {
        gsap.to(el, {
          y: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          rotate: 0,
          duration: 0.55,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    });
  };

  const handleLetterEnter = (index, e) => {
    if (e.pointerType !== "mouse") return;
    updateLetterHover(index);
  };

  const handleLetterLeave = (index, e) => {
    if (e.pointerType !== "mouse") return;
    if (hoveredIndexRef.current === index) {
      updateLetterHover(null);
    }
  };

  const handleLetterClick = (index) => {
    if (!isReadyRef.current || reducedMotionRef.current || !heroRef.current) {
      return;
    }
    const target = heroRef.current.querySelectorAll(".letter-hit")[index];
    if (!target) return;

    const restY = () => (hoveredIndexRef.current === index ? -14 : 0);
    const restScale = () => (hoveredIndexRef.current === index ? 1.07 : 1);

    gsap
      .timeline({ overwrite: "auto" })
      .to(target, {
        scaleX: 1.14,
        scaleY: 0.86,
        y: 4,
        duration: 0.1,
        ease: "power2.out",
      })
      .to(target, {
        scaleX: 1,
        scaleY: 1,
        scale: restScale,
        y: restY,
        duration: 0.58,
        ease: "elastic.out(1.05, 0.46)",
      });
  };

  const renderLetter = (char, key, globalIndex) => (
    <span
      key={key}
      aria-hidden="true"
      className="letter-mask inline-block overflow-hidden pt-[0.18em] -mt-[0.18em] pb-[0.24em] -mb-[0.24em] px-[0.08em] -mx-[0.08em]"
    >
      <span className="letter-inner inline-block opacity-0 will-change-transform">
        <span
          onPointerEnter={(e) => handleLetterEnter(globalIndex, e)}
          onPointerLeave={(e) => handleLetterLeave(globalIndex, e)}
          onClick={() => handleLetterClick(globalIndex)}
          className="letter-hit inline-block cursor-pointer will-change-transform font-bagel font-black text-[#291C0E] text-[clamp(2.1rem,11.5vw,13rem)] leading-[0.95] [paint-order:stroke_fill] [-webkit-text-stroke:2px_currentColor] sm:[-webkit-text-stroke:3px_currentColor] lg:[-webkit-text-stroke:4px_currentColor] [text-shadow:0_6px_0_rgba(41,28,14,0.22),0_16px_32px_rgba(41,28,14,0.16)]"
        >
          {char}
        </span>
      </span>
    </span>
  );

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative min-h-screen bg-[#F9DDB1] flex items-center justify-center px-4 sm:px-8 overflow-hidden"
    >
      {/* Subtle warm radial glow behind the wordmark */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="reveal-glow opacity-0 pointer-events-none absolute w-[min(92vw,860px)] h-[min(92vw,860px)] rounded-full bg-[radial-gradient(circle,rgba(255,246,232,0.88)_0%,rgba(255,243,223,0.48)_42%,rgba(255,243,223,0)_72%)] will-change-transform"
      />

      {/* Outer responsive offset wrapper so GSAP never overrides Tailwind translate-y */}
      <div className="relative z-10 max-w-[90rem] w-full mx-auto -translate-y-24 sm:-translate-y-14 md:translate-y-0">
        <div
          ref={wordmarkRef}
          className="flex items-center justify-center will-change-transform"
        >
          <h1
            aria-label="PORTFOLIO"
            className="flex items-baseline justify-center gap-1 sm:gap-2.5 lg:gap-4 scale-y-[1.08] select-none"
          >
            <span className="wordmark-left flex items-baseline gap-1 sm:gap-2.5 lg:gap-4 will-change-transform">
              {LEFT_LETTERS.map((char, i) => renderLetter(char, `l-${i}`, i))}
            </span>
            <span className="wordmark-right flex items-baseline gap-1 sm:gap-2.5 lg:gap-4 will-change-transform">
              {RIGHT_LETTERS.map((char, i) =>
                renderLetter(char, `r-${i}`, i + LEFT_LETTERS.length)
              )}
            </span>
          </h1>
        </div>
      </div>

      {/* Animated girl rising from bottom centered between PORT | FOLIO */}
      <AnimatedGirl />
    </section>
  );
}
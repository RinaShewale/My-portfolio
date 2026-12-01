import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AnimatedGirl from "./AnimatedGirl";

gsap.registerPlugin(ScrollTrigger);

const LEFT_LETTERS = "FULLSTACK".split("");
const RIGHT_LETTERS = "DEVELOPER".split("");
const LEFT_COUNT = LEFT_LETTERS.length; // 9
const TOTAL_LETTERS = LEFT_COUNT + RIGHT_LETTERS.length; // 18
const MID_INDEX = (TOTAL_LETTERS - 1) / 2;

const DEFAULT_GIRL_METRICS = {
  centerRatio: 0.5,
  leftExtentRatio: 0.21,
  rightExtentRatio: 0.21,
  topRatio: 0.04,
  bottomRatio: 0.98,
};

const girlMetricsCache = new Map();

const measureGirlVisualMetrics = (img) => {
  if (!img || !img.naturalWidth || !img.naturalHeight) {
    return DEFAULT_GIRL_METRICS;
  }

  const cacheKey = `${img.currentSrc || img.src}|${img.naturalWidth}x${img.naturalHeight}`;
  const cached = girlMetricsCache.get(cacheKey);
  if (cached) return cached;

  try {
    const sampleW = 180;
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

    // Find vertical bounds of opaque pixels (early-exit per row)
    let minY = sampleH;
    let maxY = -1;
    for (let y = 0; y < sampleH; y++) {
      const rowOffset = y * sampleW * 4;
      for (let x = 0; x < sampleW; x++) {
        if (data[rowOffset + x * 4 + 3] > 24) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          break;
        }
      }
    }
    if (maxY <= minY) return DEFAULT_GIRL_METRICS;

    // Scan body band (26% - 64% down her height) where FULLSTACK | DEVELOPER sits
    const bandStart = Math.floor(minY + (maxY - minY) * 0.26);
    const bandEnd = Math.ceil(minY + (maxY - minY) * 0.64);

    let bandMinX = sampleW;
    let bandMaxX = -1;
    let centerSum = 0;
    let rowCount = 0;

    for (let y = bandStart; y <= bandEnd; y++) {
      const rowOffset = y * sampleW * 4;
      let rowMin = sampleW;
      let rowMax = -1;

      for (let x = 0; x < sampleW; x++) {
        if (data[rowOffset + x * 4 + 3] > 24) {
          rowMin = x;
          break;
        }
      }
      if (rowMin < sampleW) {
        for (let x = sampleW - 1; x >= rowMin; x--) {
          if (data[rowOffset + x * 4 + 3] > 24) {
            rowMax = x;
            break;
          }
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
    const metrics = {
      centerRatio: avgCenter / sampleW,
      leftExtentRatio: Math.max(0.12, (avgCenter - bandMinX) / sampleW),
      rightExtentRatio: Math.max(0.12, (bandMaxX - avgCenter) / sampleW),
      topRatio: minY / sampleH,
      bottomRatio: (maxY + 1) / sampleH,
    };
    girlMetricsCache.set(cacheKey, metrics);
    return metrics;
  } catch {
    return DEFAULT_GIRL_METRICS;
  }
};

export default function Hero() {
  const heroRef = useRef(null);
  const glowRef = useRef(null);
  const wordmarkWrapRef = useRef(null);
  const wordmarkRef = useRef(null);
  const letterHitsRef = useRef([]);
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
    let handleDocMouseLeave;
    let handleWindowBlur;
    let handlePointerDownOutside;
    let handleResize;
    let handleImgLoad;
    let resizeObserver;
    let intersectionObserver;
    let resizeRafId = 0;
    let mouseRafId = 0;
    let glowIdleTween;
    let sparkleIdleTween;
    let resetParallax;
    let isMounted = true;
    let isInView = true;
    let girlMetrics = DEFAULT_GIRL_METRICS;
    let cachedOffsets = {
      leftX: 0,
      rightX: 0,
      girlOffsetX: 0,
      wordmarkOffsetY: 0,
    };

    const ctx = gsap.context(() => {
      const root = heroRef.current;
      if (!root) return;

      const letters = gsap.utils.toArray(".letter-inner", root);
      const letterMasks = gsap.utils.toArray(".letter-mask", root);
      letterHitsRef.current = gsap.utils.toArray(".letter-hit", root);

      const leftEl = root.querySelector(".wordmark-left");
      const rightEl = root.querySelector(".wordmark-right");
      const h1El = root.querySelector("h1");
      const girlEl = root.querySelector(".hero-girl");
      const girlFloatEl = root.querySelector(".hero-girl-float");
      const girlCenterEl = root.querySelector(".hero-girl-center");
      const girlImg = root.querySelector(".hero-girl-img");
      const bottomGlowEl = root.querySelector(".hero-bottom-glow");
      const sparkleEl = root.querySelector(".hero-sparkle");
      const sparkleClusterEl = root.querySelector(".hero-sparkle-cluster");

      let lastRootW = root.clientWidth;
      let lastRootH = root.clientHeight;

      const getLayoutOffsets = () => {
        if (!root || !leftEl || !rightEl || !girlImg) {
          return { leftX: 0, rightX: 0, girlOffsetX: 0, wordmarkOffsetY: 0 };
        }

        const heroRect = root.getBoundingClientRect();
        const isMobile = heroRect.width < 640;
        const isDesktop = heroRect.width >= 1024;

        const wmScale =
          Number(gsap.getProperty(wordmarkRef.current, "scale")) || 1;

        const boxW = girlImg.clientWidth || 320;
        const boxH = girlImg.clientHeight || 480;
        const hasNatural =
          girlImg.naturalWidth > 0 && girlImg.naturalHeight > 0;
        const natRatio = hasNatural
          ? girlImg.naturalWidth / girlImg.naturalHeight
          : boxW / boxH;
        const renderedW = Math.min(boxW, boxH * natRatio);
        const renderedH = hasNatural ? renderedW / natRatio : boxH;
        const imgW = isDesktop ? boxW : renderedW;

        const girlOffsetX = (0.5 - girlMetrics.centerRatio) * imgW;

        const girlBoxTopY = heroRect.bottom - boxH;
        const visualTopY =
          heroRect.bottom - renderedH + girlMetrics.topRatio * renderedH;
        const visualBottomY =
          heroRect.bottom - renderedH + girlMetrics.bottomRatio * renderedH;
        const visualHeight = Math.max(1, visualBottomY - visualTopY);

        // Mobile (< 640px): FULLSTACK / DEVELOPER stacked big & bold clearly above girl & sparkle
        if (isMobile) {
          let wordmarkOffsetY = 0;
          if (wordmarkWrapRef.current) {
            const wrapRect = wordmarkWrapRef.current.getBoundingClientRect();
            const currentWrapY =
              Number(gsap.getProperty(wordmarkWrapRef.current, "y")) || 0;
            const baseWrapCenterY =
              wrapRect.top + wrapRect.height / 2 - currentWrapY;

            const wordmarkVisualH = h1El
              ? h1El.getBoundingClientRect().height / wmScale
              : wrapRect.height;
            const halfWordmarkH = wordmarkVisualH / 2;

            const topAnchorY = Math.min(girlBoxTopY, visualTopY);
            const gapAboveGirl = Math.max(32, heroRect.height * 0.045);

            const desiredTargetY = topAnchorY - halfWordmarkH - gapAboveGirl;
            const minTargetY =
              heroRect.top +
              halfWordmarkH +
              Math.max(36, heroRect.height * 0.06);
            const targetWordmarkY = Math.max(minTargetY, desiredTargetY);

            wordmarkOffsetY = targetWordmarkY - baseWrapCenterY;
          }

          return {
            girlOffsetX,
            wordmarkOffsetY,
            leftX: 0,
            rightX: 0,
          };
        }

        // Tablet (640px - 1023px) & Desktop (>= 1024px): side-by-side around the girl
        // Use offsetWidth so hovered letter transforms never distort layout calculation
        const heroCenter = heroRect.left + heroRect.width / 2;
        const leftWidth =
          leftEl.offsetWidth || leftEl.getBoundingClientRect().width / wmScale;
        const rightWidth =
          rightEl.offsetWidth ||
          rightEl.getBoundingClientRect().width / wmScale;
        const h1Width = h1El?.offsetWidth || leftWidth + rightWidth;
        const gapWidth = Math.max(0, h1Width - leftWidth - rightWidth);

        const baseLeftRight =
          heroCenter + (leftWidth - rightWidth - gapWidth) / 2;
        const baseRightLeft =
          heroCenter + (leftWidth - rightWidth + gapWidth) / 2;

        const clearance = Math.max(8, Math.min(22, heroRect.width * 0.012));
        const maxExtentRatio = Math.max(
          girlMetrics.leftExtentRatio,
          girlMetrics.rightExtentRatio
        );
        const maxHalfGapRatio = isDesktop ? 0.075 : 0.24;
        const centerHalfGap = Math.min(
          maxExtentRatio * imgW + clearance,
          heroRect.width * maxHalfGapRatio
        );

        const edgePad = Math.max(6, heroRect.width * 0.008);
        let targetLeftRight;
        let targetRightLeft;

        if (isDesktop) {
          const desiredLeftRight = heroCenter - centerHalfGap;
          const minLeftRight = Math.min(
            heroCenter - 10,
            heroRect.left + edgePad + leftWidth
          );
          targetLeftRight = Math.max(desiredLeftRight, minLeftRight);

          const desiredRightLeft = heroCenter + centerHalfGap;
          const maxRightLeft = Math.max(
            heroCenter + 10,
            heroRect.right - edgePad - rightWidth
          );
          targetRightLeft = Math.min(desiredRightLeft, maxRightLeft);
        } else {
          const maxLeftHalfGap = Math.max(
            10,
            heroCenter - (heroRect.left + edgePad + leftWidth)
          );
          const maxRightHalfGap = Math.max(
            10,
            heroRect.right - edgePad - rightWidth - heroCenter
          );
          const symmetricHalfGap = Math.min(
            centerHalfGap,
            maxLeftHalfGap,
            maxRightHalfGap
          );
          targetLeftRight = heroCenter - symmetricHalfGap;
          targetRightLeft = heroCenter + symmetricHalfGap;
        }

        let wordmarkOffsetY = 0;
        if (!isDesktop && wordmarkWrapRef.current) {
          const wrapRect = wordmarkWrapRef.current.getBoundingClientRect();
          const currentWrapY =
            Number(gsap.getProperty(wordmarkWrapRef.current, "y")) || 0;
          const baseWrapCenterY =
            wrapRect.top + wrapRect.height / 2 - currentWrapY;

          const rawTargetY = visualTopY + visualHeight * 0.38;
          const clampedTargetY = Math.max(
            heroRect.top + heroRect.height * 0.25,
            Math.min(heroRect.bottom - heroRect.height * 0.22, rawTargetY)
          );
          wordmarkOffsetY = clampedTargetY - baseWrapCenterY;
        }

        return {
          girlOffsetX,
          wordmarkOffsetY,
          leftX: targetLeftRight - baseLeftRight,
          rightX: targetRightLeft - baseRightLeft,
        };
      };

      const syncCentering = (smooth = false) => {
        if (!isMounted) return;

        cachedOffsets = getLayoutOffsets();
        const { girlOffsetX, wordmarkOffsetY, leftX, rightX } = cachedOffsets;

        const shouldAnimate = smooth && !reducedMotionRef.current;

        if (wordmarkWrapRef.current) {
          if (shouldAnimate) {
            gsap.to(wordmarkWrapRef.current, {
              y: wordmarkOffsetY,
              duration: 0.45,
              ease: "power2.out",
              overwrite: "auto",
              force3D: true,
            });
          } else {
            gsap.set(wordmarkWrapRef.current, {
              y: wordmarkOffsetY,
              force3D: true,
            });
          }
        }

        if (shouldAnimate && isReadyRef.current) {
          if (girlCenterEl) {
            gsap.to(girlCenterEl, {
              x: girlOffsetX,
              duration: 0.45,
              ease: "power2.out",
              overwrite: "auto",
              force3D: true,
            });
          }
          gsap.to(leftEl, {
            x: leftX,
            duration: 0.45,
            ease: "power2.out",
            overwrite: "auto",
            force3D: true,
          });
          gsap.to(rightEl, {
            x: rightX,
            duration: 0.45,
            ease: "power2.out",
            overwrite: "auto",
            force3D: true,
          });
          return;
        }

        if (girlCenterEl) {
          gsap.set(girlCenterEl, { x: girlOffsetX, force3D: true });
        }
        if (isReadyRef.current) {
          gsap.set(leftEl, { x: leftX, force3D: true });
          gsap.set(rightEl, { x: rightX, force3D: true });
        }
      };

      const scheduleSync = () => {
        if (resizeRafId) return;
        resizeRafId = requestAnimationFrame(() => {
          resizeRafId = 0;
          if (!isMounted || !root) return;
          const w = root.clientWidth;
          const h = root.clientHeight;
          if (w === lastRootW && h === lastRootH) return;
          lastRootW = w;
          lastRootH = h;
          syncCentering(false);
        });
      };

      if (girlImg) {
        if (girlImg.complete && girlImg.naturalWidth > 0) {
          girlMetrics = measureGirlVisualMetrics(girlImg);
          girlImg.decode?.().catch(() => {});
        } else {
          handleImgLoad = async () => {
            if (!isMounted) return;
            try {
              await girlImg.decode?.();
            } catch {
              // ignore decode errors
            }
            if (!isMounted) return;
            girlMetrics = measureGirlVisualMetrics(girlImg);
            syncCentering(true);
            ScrollTrigger.refresh();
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
          willChange: "auto",
        });
        gsap.set(glowRef.current, { opacity: 1, scale: 1 });
        gsap.set(letterMasks, { overflow: "visible" });
        isReadyRef.current = true;
        syncCentering(false);
        if (girlEl) {
          gsap.set(girlEl, {
            opacity: 1,
            y: 0,
            scale: 1,
            rotate: 0,
          });
        }
        if (sparkleEl) {
          gsap.set(sparkleEl, { opacity: 1, scale: 1, rotate: 0 });
        }
        return;
      }

      // Compute initial offsets once before timeline starts
      cachedOffsets = getLayoutOffsets();

      // Initial states
      gsap.set(letters, {
        opacity: 0,
        yPercent: 112,
        scale: 0.94,
        rotate: (i) => (i - MID_INDEX) * 0.65,
        transformOrigin: "50% 100%",
        force3D: true,
      });
      gsap.set(leftEl, { transformOrigin: "100% 50%", force3D: true });
      gsap.set(rightEl, { transformOrigin: "0% 50%", force3D: true });

      if (wordmarkWrapRef.current) {
        gsap.set(wordmarkWrapRef.current, {
          y: cachedOffsets.wordmarkOffsetY,
          force3D: true,
        });
      }
      if (girlCenterEl) {
        gsap.set(girlCenterEl, {
          x: cachedOffsets.girlOffsetX,
          force3D: true,
        });
      }

      const initialGirlY = Math.max(
        (girlEl?.offsetHeight || 0) * 0.82,
        window.innerHeight * 0.48
      );
      if (girlEl) {
        gsap.set(girlEl, {
          y: initialGirlY,
          scale: 0.9,
          rotate: -1.4,
          opacity: 0,
          transformOrigin: "50% 100%",
          force3D: true,
        });
      }
      if (bottomGlowEl) {
        gsap.set(bottomGlowEl, {
          scaleY: 0,
          scaleX: 0.72,
          opacity: 0,
          force3D: true,
        });
      }
      if (sparkleEl) {
        gsap.set(sparkleEl, {
          scale: 0,
          rotate: -25,
          opacity: 0,
          force3D: true,
        });
      }

      const tl = gsap.timeline({
        delay: 0.06,
        onComplete: () => {
          isReadyRef.current = true;
          gsap.set(letterMasks, { overflow: "visible" });
          gsap.set(letters, { willChange: "auto" });
          syncCentering(true);

          glowIdleTween = gsap.to(glowRef.current, {
            scale: 1.06,
            duration: 4.4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            force3D: true,
            paused: !isInView,
          });
          if (sparkleEl) {
            sparkleIdleTween = gsap.to(sparkleEl, {
              scale: 1.07,
              rotate: 5,
              duration: 3.0,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              force3D: true,
              paused: !isInView,
            });
          }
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
          force3D: true,
        },
        0
      )
        .to(
          letters,
          {
            opacity: 1,
            duration: 0.32,
            stagger: { each: 0.028, from: "edges" },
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
            stagger: { each: 0.028, from: "edges" },
            ease: "power4.out",
            force3D: true,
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
            force3D: true,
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
            force3D: true,
          },
          "charge"
        )
        .to(
          bottomGlowEl,
          {
            scaleY: 1,
            scaleX: 1,
            opacity: 0.85,
            duration: 0.55,
            ease: "power2.inOut",
            force3D: true,
          },
          "charge+=0.02"
        )

        // 3. Parting leads smoothly so the curtain opens for the avatar
        .addLabel("part", "charge+=0.3")
        .to(
          wordmarkRef.current,
          {
            scale: 1,
            duration: 0.85,
            ease: "power3.out",
            force3D: true,
          },
          "part"
        )
        .to(
          leftEl,
          {
            x: () => cachedOffsets.leftX,
            duration: 1.2,
            ease: "power3.inOut",
            force3D: true,
          },
          "part"
        )
        .to(
          rightEl,
          {
            x: () => cachedOffsets.rightX,
            duration: 1.2,
            ease: "power3.inOut",
            force3D: true,
          },
          "part"
        )
        // Organic air-cushion ripple radiating outward from the gap
        .to(
          letters,
          {
            y: (i) => {
              const distFromGap =
                i < LEFT_COUNT ? LEFT_COUNT - 1 - i : i - LEFT_COUNT;
              return -Math.max(1.5, 8 - distFromGap * 0.8);
            },
            rotate: (i) => {
              const distFromGap =
                i < LEFT_COUNT ? LEFT_COUNT - 1 - i : i - LEFT_COUNT;
              const dir = i < LEFT_COUNT ? -1 : 1;
              return dir * Math.max(0.35, 2.1 - distFromGap * 0.22);
            },
            duration: 0.48,
            stagger: { each: 0.02, from: "center" },
            ease: "sine.out",
            force3D: true,
          },
          "part+=0.14"
        )
        .to(
          letters,
          {
            y: 0,
            rotate: 0,
            duration: 0.72,
            stagger: { each: 0.02, from: "center" },
            ease: "sine.inOut",
            force3D: true,
          },
          "part+=0.62"
        )

        // 4. Silky avatar glide into the opening
        .addLabel("revealGirl", "part+=0.18")
        .to(
          girlEl,
          {
            opacity: 1,
            duration: 0.48,
            ease: "power2.out",
          },
          "revealGirl"
        )
        .to(
          girlEl,
          {
            y: 0,
            duration: 1.32,
            ease: "power3.out",
            force3D: true,
          },
          "revealGirl"
        )
        .to(
          girlEl,
          {
            rotate: 0,
            duration: 1.18,
            ease: "power2.out",
            force3D: true,
          },
          "revealGirl"
        )
        .to(
          girlEl,
          {
            scale: 1.014,
            duration: 0.88,
            ease: "power2.out",
            force3D: true,
          },
          "revealGirl"
        )
        .to(
          girlEl,
          {
            scale: 1,
            duration: 0.62,
            ease: "sine.inOut",
            force3D: true,
          },
          "revealGirl+=0.88"
        )

        // 5. Bottom beam settle
        .to(
          bottomGlowEl,
          {
            opacity: 0.2,
            duration: 0.95,
            ease: "power2.out",
          },
          "revealGirl+=0.6"
        )

        // 6. Sparkle reveal
        .to(
          sparkleEl,
          {
            scale: 1,
            rotate: 0,
            opacity: 1,
            duration: 0.55,
            ease: "back.out(1.7)",
            force3D: true,
          },
          "revealGirl+=0.82"
        );

      // Scroll-scrubbed forward & backward depth transition (non-conflicting properties)
      const heroScrollTrigger = {
        trigger: root,
        start: "top top",
        end: "bottom top",
        scrub: 0.85,
        invalidateOnRefresh: true,
      };

      if (wordmarkRef.current) {
        gsap.fromTo(
          wordmarkRef.current,
          { y: 0, opacity: 1 },
          {
            y: -90,
            opacity: 0.15,
            ease: "none",
            force3D: true,
            scrollTrigger: heroScrollTrigger,
          }
        );
      }

      if (girlFloatEl) {
        gsap.fromTo(
          girlFloatEl,
          { y: 0 },
          {
            y: 70,
            ease: "none",
            force3D: true,
            scrollTrigger: heroScrollTrigger,
          }
        );
      }

      if (girlImg) {
        gsap.fromTo(
          girlImg,
          { scale: 1, opacity: 1 },
          {
            scale: 0.94,
            opacity: 0.4,
            transformOrigin: "50% 100%",
            ease: "none",
            force3D: true,
            scrollTrigger: heroScrollTrigger,
          }
        );
      }

      if (sparkleClusterEl) {
        gsap.fromTo(
          sparkleClusterEl,
          { y: 0, rotate: 0, opacity: 1 },
          {
            y: -55,
            rotate: 18,
            opacity: 0,
            ease: "none",
            force3D: true,
            scrollTrigger: heroScrollTrigger,
          }
        );
      }

      if (bottomGlowEl) {
        gsap.fromTo(
          bottomGlowEl,
          { y: 0 },
          {
            y: 45,
            ease: "none",
            force3D: true,
            scrollTrigger: heroScrollTrigger,
          }
        );
      }

      handleResize = scheduleSync;
      window.addEventListener("resize", handleResize, { passive: true });

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(scheduleSync);
        resizeObserver.observe(root);
      }

      if (typeof IntersectionObserver !== "undefined") {
        intersectionObserver = new IntersectionObserver(
          ([entry]) => {
            isInView = Boolean(entry?.isIntersecting);
            if (isInView) {
              glowIdleTween?.resume();
              sparkleIdleTween?.resume();
            } else {
              glowIdleTween?.pause();
              sparkleIdleTween?.pause();
              resetParallax?.();
            }
          },
          { threshold: 0.01 }
        );
        intersectionObserver.observe(root);
      }

      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (isMounted) {
            syncCentering(true);
            ScrollTrigger.refresh();
          }
        });
      }

      handlePointerDownOutside = (e) => {
        if (h1El && !h1El.contains(e.target)) {
          updateLetterHover(null);
        }
      };
      window.addEventListener("pointerdown", handlePointerDownOutside, {
        passive: true,
      });

      if (canHover) {
        const glowX = gsap.quickTo(glowRef.current, "x", {
          duration: 1.2,
          ease: "power3.out",
          force3D: true,
        });
        const glowY = gsap.quickTo(glowRef.current, "y", {
          duration: 1.2,
          ease: "power3.out",
          force3D: true,
        });
        const girlX = girlFloatEl
          ? gsap.quickTo(girlFloatEl, "x", {
              duration: 0.9,
              ease: "power3.out",
              force3D: true,
            })
          : null;

        let pendingClientX = 0;
        let pendingClientY = 0;

        resetParallax = () => {
          if (mouseRafId) {
            cancelAnimationFrame(mouseRafId);
            mouseRafId = 0;
          }
          glowX(0);
          glowY(0);
          girlX?.(0);
        };

        handleMouseMove = (e) => {
          if (!isReadyRef.current || !isInView) return;
          pendingClientX = e.clientX;
          pendingClientY = e.clientY;
          if (mouseRafId) return;

          mouseRafId = requestAnimationFrame(() => {
            mouseRafId = 0;
            if (!isMounted || !isReadyRef.current || !isInView) return;
            const rect = root.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const xNorm = Math.max(
              -0.5,
              Math.min(0.5, (pendingClientX - rect.left) / rect.width - 0.5)
            );
            const yNorm = Math.max(
              -0.5,
              Math.min(0.5, (pendingClientY - rect.top) / rect.height - 0.5)
            );

            glowX(xNorm * -34);
            glowY(yNorm * -28);
            girlX?.(xNorm * 6);
          });
        };

        handleDocMouseLeave = () => {
          resetParallax?.();
          updateLetterHover(null);
        };

        handleWindowBlur = () => {
          resetParallax?.();
          updateLetterHover(null);
        };

        // Listen on window so moving onto/clicking Navbar doesn't cause mouseleave snaps
        window.addEventListener("mousemove", handleMouseMove, { passive: true });
        document.documentElement.addEventListener(
          "mouseleave",
          handleDocMouseLeave
        );
        window.addEventListener("blur", handleWindowBlur);
      }
    }, heroRef);

    return () => {
      isMounted = false;
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      if (mouseRafId) cancelAnimationFrame(mouseRafId);
      const root = heroRef.current;
      if (handleMouseMove) {
        window.removeEventListener("mousemove", handleMouseMove);
      }
      if (handleDocMouseLeave) {
        document.documentElement.removeEventListener(
          "mouseleave",
          handleDocMouseLeave
        );
      }
      if (handleWindowBlur) {
        window.removeEventListener("blur", handleWindowBlur);
      }
      if (handlePointerDownOutside) {
        window.removeEventListener("pointerdown", handlePointerDownOutside);
      }
      if (handleResize) {
        window.removeEventListener("resize", handleResize);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (intersectionObserver) {
        intersectionObserver.disconnect();
      }
      if (handleImgLoad) {
        root
          ?.querySelector(".hero-girl-img")
          ?.removeEventListener("load", handleImgLoad);
      }
      if (letterHitsRef.current.length) {
        gsap.killTweensOf(letterHitsRef.current);
      }
      glowIdleTween?.kill();
      sparkleIdleTween?.kill();
      ctx.revert();
    };
  }, []);

  const updateLetterHover = (activeIndex) => {
    if (hoveredIndexRef.current === activeIndex) return;
    const prevIndex = hoveredIndexRef.current;
    hoveredIndexRef.current = activeIndex;

    if (!isReadyRef.current || reducedMotionRef.current) {
      return;
    }

    const hits = letterHitsRef.current;
    if (!hits.length) return;

    const getRestState = (i, targetIndex) => {
      if (targetIndex === null) {
        return { y: 0, scale: 1, rotate: 0 };
      }
      const dist = Math.abs(i - targetIndex);
      const sameSide = (i < LEFT_COUNT) === (targetIndex < LEFT_COUNT);
      if (dist === 0) {
        return { y: -12, scale: 1.07, rotate: i < LEFT_COUNT ? -4 : 4 };
      }
      if (dist === 1 && sameSide) {
        return { y: -4.5, scale: 1.02, rotate: (i - targetIndex) * 1.5 };
      }
      return { y: 0, scale: 1, rotate: 0 };
    };

    const candidateIndices = new Set();
    const addNeighborhood = (idx) => {
      if (idx === null) return;
      for (let d = -1; d <= 1; d++) {
        const k = idx + d;
        if (k >= 0 && k < hits.length) candidateIndices.add(k);
      }
    };
    addNeighborhood(prevIndex);
    addNeighborhood(activeIndex);

    candidateIndices.forEach((i) => {
      const el = hits[i];
      if (!el) return;

      if (activeIndex === null) {
        gsap.to(el, {
          y: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          rotate: 0,
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
          force3D: true,
        });
        return;
      }

      const next = getRestState(i, activeIndex);
      const prev = getRestState(i, prevIndex);
      if (
        next.y === prev.y &&
        next.scale === prev.scale &&
        next.rotate === prev.rotate
      ) {
        return;
      }

      const dist = Math.abs(i - activeIndex);
      const sameSide = (i < LEFT_COUNT) === (activeIndex < LEFT_COUNT);

      if (dist === 0) {
        gsap.to(el, {
          y: next.y,
          scale: next.scale,
          scaleX: 1,
          scaleY: 1,
          rotate: next.rotate,
          duration: 0.36,
          ease: "back.out(1.5)",
          overwrite: "auto",
          force3D: true,
        });
      } else if (dist === 1 && sameSide) {
        gsap.to(el, {
          y: next.y,
          scale: next.scale,
          scaleX: 1,
          scaleY: 1,
          rotate: next.rotate,
          duration: 0.36,
          ease: "power2.out",
          overwrite: "auto",
          force3D: true,
        });
      } else {
        gsap.to(el, {
          y: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          rotate: 0,
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
          force3D: true,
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
    if (!isReadyRef.current || reducedMotionRef.current) {
      return;
    }
    const target = letterHitsRef.current[index];
    if (!target) return;

    const restY = () => (hoveredIndexRef.current === index ? -12 : 0);
    const restScale = () => (hoveredIndexRef.current === index ? 1.07 : 1);

    gsap
      .timeline({ overwrite: "auto" })
      .to(target, {
        scaleX: 1.14,
        scaleY: 0.86,
        y: 4,
        duration: 0.1,
        ease: "power2.out",
        force3D: true,
      })
      .to(target, {
        scaleX: 1,
        scaleY: 1,
        scale: restScale,
        y: restY,
        duration: 0.58,
        ease: "elastic.out(1.05, 0.46)",
        force3D: true,
      });
  };

  const renderLetter = (char, key, globalIndex) => (
    <span
      key={key}
      aria-hidden="true"
      className="letter-mask pointer-events-none inline-block overflow-hidden scale-x-[1.04] pt-[0.34em] -mt-[0.34em] pb-[0.34em] -mb-[0.34em] px-[0.22em] -mx-[0.22em]"
    >
      <span className="letter-inner pointer-events-none inline-block opacity-0 will-change-transform">
        <span
          onPointerEnter={(e) => handleLetterEnter(globalIndex, e)}
          onPointerLeave={(e) => handleLetterLeave(globalIndex, e)}
          onPointerCancel={(e) => handleLetterLeave(globalIndex, e)}
          onClick={() => handleLetterClick(globalIndex)}
          className="letter-hitbox pointer-events-auto inline-block cursor-pointer"
        >
          <span className="letter-hit pointer-events-none inline-block font-bagel font-black text-[#291C0E] leading-[0.95] [paint-order:stroke_fill] [-webkit-text-stroke:2px_currentColor] lg:[-webkit-text-stroke:3px_currentColor] [text-shadow:0_5px_0_rgba(41,28,14,0.22),0_12px_24px_rgba(41,28,14,0.16)]">
            {char}
          </span>
        </span>
      </span>
    </span>
  );

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative min-h-[100dvh] lg:min-h-screen bg-[#F9DDB1] flex items-center justify-center px-1 sm:px-2 overflow-hidden"
    >
      {/* Subtle warm radial glow behind the wordmark */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="reveal-glow opacity-0 pointer-events-none absolute w-[min(92vw,860px)] h-[min(92vw,860px)] rounded-full bg-[radial-gradient(circle,rgba(255,246,232,0.88)_0%,rgba(255,243,223,0.48)_42%,rgba(255,243,223,0)_72%)] will-change-transform"
      />

      {/* Outer responsive offset wrapper */}
      <div
        ref={wordmarkWrapRef}
        className="relative z-10 w-full mx-auto"
      >
        <div
          ref={wordmarkRef}
          className="flex items-center justify-center will-change-transform"
        >
          <h1
            aria-label="FULLSTACK DEVELOPER"
            onPointerLeave={() => updateLetterHover(null)}
            className="flex flex-col items-center gap-[0.16em] sm:flex-row sm:items-baseline sm:justify-center sm:gap-[0.35em] text-[clamp(2rem,11.5vw,4.2rem)] sm:text-[clamp(1.05rem,5.4vw,4.2rem)] lg:text-[clamp(1.05rem,6.25vw,10.2rem)] leading-[0.95] scale-y-[1.45] sm:scale-y-[1.86] select-none whitespace-nowrap"
          >
            <span className="wordmark-left flex items-baseline gap-[0.105em] will-change-transform">
              {LEFT_LETTERS.map((char, i) => renderLetter(char, `l-${i}`, i))}
            </span>
            <span className="wordmark-right flex items-baseline gap-[0.105em] will-change-transform">
              {RIGHT_LETTERS.map((char, i) =>
                renderLetter(char, `r-${i}`, i + LEFT_COUNT)
              )}
            </span>
          </h1>
        </div>
      </div>

      {/* Animated girl rising from bottom */}
      <AnimatedGirl />
    </section>
  );
}
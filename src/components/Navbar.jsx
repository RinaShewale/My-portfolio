import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";

/* ----------------------- EDIT THESE ----------------------- */
const PROFILE = {
  name: "Rina Satish Shewale",
  role: "Full Stack Developer",
  status: "Open to Work",
  badgeId: "ID #001",
};

const MENU_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About Me", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Achievements", href: "#achievements" },
  { label: "Contact Me", href: "#contact" },
];
/* ---------------------------------------------------------- */

const ESPRESSO = "#291C0E";
const WARM_BROWN = "#6E473B";
const TAUPE = "#A78D78";
const GREIGE = "#BEB5A9";
const LIGHT_BEIGE = "#E1D4C2";
const CARD_BG = "#F3ECE2";

const Sparkle = ({ className = "", style }) => (
  <svg viewBox="0 0 24 24" className={className} style={style} fill="currentColor" aria-hidden="true">
    <path d="M12 0C12.8 7 17 11.2 24 12C17 12.8 12.8 17 12 24C11.2 17 7 12.8 0 12C7 11.2 11.2 7 12 0Z" />
  </svg>
);

const listVariants = {
  initial: {},
  animate: { transition: { delayChildren: 0.2, staggerChildren: 0.045 } },
  exit: {},
};

const rowVariants = {
  initial: { opacity: 0, x: -14 },
  animate: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 340, damping: 22 } },
  exit: { opacity: 0 },
};

const BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2];

const BadgeMenu = ({ onClose }) => {
  const reduce = useReducedMotion();

  const rotate = useMotionValue(0);
  const cardTilt = useMotionValue(0);
  const pullY = useMotionValue(0);
  const entryTiltX = useMotionValue(0);
  const isGrabbed = useMotionValue(0);

  const controls = useRef({ main: null, tilt: null, pull: null, tiltX: null });
  const didDrag = useRef(false);
  const stageRef = useRef(null);

  const [hovered, setHovered] = useState(null);
  const [grabbing, setGrabbing] = useState(false);
  const [needsScroll, setNeedsScroll] = useState(false);
  const [isSettled, setIsSettled] = useState(false);

  // 3D perspective twist & dynamic shadow while waving or being dragged
  const rotateY = useTransform(rotate, [-32, 0, 32], [12, 0, -12]);
  const pullTiltX = useTransform(pullY, [-28, 0, 20], [8, 0, -6]);
  const rotateX = useTransform([entryTiltX, pullTiltX], ([a, b]) => a + b);
  const shadowX = useTransform(rotate, [-32, 0, 32], [-10, 6, 18]);
  const liftScale = useTransform(isGrabbed, [0, 1], [1, 1.024]);
  const cardShadow = useMotionTemplate`${shadowX}px 7px 0px ${ESPRESSO}, 0px 22px 34px -8px rgba(25, 16, 8, 0.38)`;

  useEffect(() => {
    const checkHeight = () => {
      if (!stageRef.current) return;
      // offsetHeight ignores CSS transforms, preventing animation overshoot from triggering scrollbars
      setNeedsScroll(stageRef.current.offsetHeight > window.innerHeight);
    };

    checkHeight();
    window.addEventListener("resize", checkHeight);
    return () => window.removeEventListener("resize", checkHeight);
  }, []);

  useEffect(() => {
    const activeControls = controls.current;

    if (reduce) {
      rotate.set(0);
      cardTilt.set(0);
      pullY.set(0);
      entryTiltX.set(0);
      setIsSettled(true);
      return;
    }

    // Two-joint pendulum entrance: lanyard swings & catches while the card lags behind at the clasp
    rotate.set(-14);
    cardTilt.set(11);
    pullY.set(-24);
    entryTiltX.set(16);

    activeControls.main = animate(rotate, 0, {
      type: "spring",
      stiffness: 78,
      damping: 6.5,
      mass: 1.05,
      velocity: 46,
    });
    activeControls.tilt = animate(cardTilt, 0, {
      type: "spring",
      stiffness: 112,
      damping: 7.4,
      mass: 0.85,
      velocity: -36,
    });
    activeControls.pull = animate(pullY, 0, {
      type: "spring",
      stiffness: 190,
      damping: 11,
      delay: 0.04,
    });
    activeControls.tiltX = animate(entryTiltX, 0, {
      type: "spring",
      stiffness: 115,
      damping: 9.5,
      velocity: -24,
    });

    return () => {
      activeControls.main?.stop();
      activeControls.tilt?.stop();
      activeControls.pull?.stop();
      activeControls.tiltX?.stop();
    };
  }, [reduce, rotate, cardTilt, pullY, entryTiltX]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const handleNavClick = (e, href) => {
    if (didDrag.current) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    document.body.style.overflow = "";
    onClose();

    const target = document.querySelector(href);
    if (target) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    }
    window.history.pushState(null, "", href);
  };

  return (
    <div
      className={`fixed inset-0 z-[200] overflow-x-hidden ${
        needsScroll && isSettled ? "overflow-y-auto" : "overflow-hidden"
      }`}
      style={{ perspective: "1000px" }}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={onClose}
        className="fixed inset-0 bg-[#291C0E]/60 backdrop-blur-[4px] cursor-pointer"
      />

      {/* Responsive alignment wrapper (items-start prevents stretching child to 100vh) */}
      <div className="relative min-h-full w-full flex items-start justify-center md:justify-end md:pr-12 lg:pr-20 pointer-events-none">
        {/* Drop-in wrapper */}
        <motion.div
          initial={{ y: reduce ? 0 : -720, scale: reduce ? 1 : 0.94, opacity: reduce ? 0 : 1 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          exit={{
            y: reduce ? 0 : -720,
            rotate: reduce ? 0 : 5,
            opacity: 0,
            transition: { duration: 0.32, ease: [0.4, 0, 0.8, 0.25] },
          }}
          transition={{
            type: "spring",
            stiffness: 155,
            damping: 14.5,
            mass: 1.05,
          }}
          onAnimationComplete={() => setIsSettled(true)}
          className="pointer-events-auto w-[min(292px,calc(100vw-2rem))]"
        >
          <div ref={stageRef} className="pb-5">
            {/* Rotating & pullable pendulum wrapper */}
            <motion.div
              style={{
                y: pullY,
                rotate,
                rotateX,
                rotateY,
                originX: 0.5,
                originY: 0,
                transformStyle: "preserve-3d",
              }}
              className="relative w-full pt-[90px] sm:pt-[105px] lg:pt-[115px] [@media(max-height:580px)]:pt-[70px]"
            >
              {/* ID Card */}
              <motion.div
                onPanStart={() => {
                  controls.current.main?.stop();
                  controls.current.tilt?.stop();
                  controls.current.pull?.stop();
                  controls.current.tiltX?.stop();
                  entryTiltX.set(0);
                  didDrag.current = false;
                  setGrabbing(true);
                  if (!reduce) animate(isGrabbed, 1, { duration: 0.12 });
                }}
                onPan={(_, info) => {
                  if (reduce) return;
                  if (Math.abs(info.offset.x) > 5 || Math.abs(info.offset.y) > 5) {
                    didDrag.current = true;
                  }
                  rotate.set(clamp(-info.offset.x / 4.8, -32, 32));
                  cardTilt.set(clamp(info.velocity.x / 110, -9, 9));
                  pullY.set(clamp(info.offset.y * 0.16, -6, 20));
                }}
                onPanEnd={(_, info) => {
                  setGrabbing(false);
                  if (!reduce) animate(isGrabbed, 0, { type: "spring", stiffness: 300, damping: 20 });

                  const flingVel = clamp(-info.velocity.x / 4.8, -220, 220);

                  controls.current.main = animate(rotate, 0, {
                    type: "spring",
                    stiffness: 72,
                    damping: 7.2,
                    mass: 1.05,
                    velocity: flingVel,
                  });
                  controls.current.tilt = animate(cardTilt, 0, {
                    type: "spring",
                    stiffness: 105,
                    damping: 8.5,
                    velocity: -flingVel * 0.4,
                  });
                  controls.current.pull = animate(pullY, 0, {
                    type: "spring",
                    stiffness: 240,
                    damping: 16,
                  });

                  setTimeout(() => {
                    didDrag.current = false;
                  }, 60);
                }}
                className={`relative rounded-[22px] sm:rounded-[24px] overflow-hidden touch-pan-y md:touch-none select-none ${
                  grabbing ? "cursor-grabbing" : "cursor-grab"
                }`}
                style={{
                  rotate: cardTilt,
                  scale: liftScale,
                  originX: 0.5,
                  originY: "20px",
                  backgroundColor: CARD_BG,
                  border: `3px solid ${ESPRESSO}`,
                  boxShadow: cardShadow,
                  color: ESPRESSO,
                }}
              >
                {/* Laminated gloss sheen sweep on entrance */}
                {!reduce && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: "-130%", opacity: 0 }}
                    animate={{ x: "150%", opacity: [0, 0.9, 0] }}
                    transition={{ duration: 0.9, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-0 z-20"
                    style={{
                      background:
                        "linear-gradient(115deg, transparent 22%, rgba(255, 250, 242, 0.36) 48%, rgba(255, 250, 242, 0.1) 56%, transparent 74%)",
                    }}
                  />
                )}

                {/* Header band with slot punch */}
                <div
                  className="relative px-4 sm:px-5 pt-7 sm:pt-8 pb-2.5 sm:pb-3"
                  style={{
                    backgroundColor: ESPRESSO,
                    borderBottom: `2px solid ${WARM_BROWN}`,
                  }}
                >
                  {/* Punched badge slot */}
                  <div
                    aria-hidden="true"
                    className="absolute top-2.5 left-1/2 -translate-x-1/2 w-12 h-2.5 rounded-full"
                    style={{
                      backgroundColor: "#140D06",
                      boxShadow: `inset 0 1px 2px rgba(0,0,0,0.85), 0 1px 0 ${TAUPE}33`,
                    }}
                  />

                  <div className="flex items-center justify-between pt-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bagel text-base sm:text-lg tracking-wider" style={{ color: CARD_BG }}>
                        MENU
                      </span>
                      <Sparkle className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color: LIGHT_BEIGE }} />
                    </div>

                    <motion.button
                      type="button"
                      aria-label="Close menu"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={onClose}
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 350, damping: 20 }}
                      className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#E1D4C2]"
                      style={{
                        backgroundColor: `${WARM_BROWN}55`,
                        color: CARD_BG,
                      }}
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M4 4l8 8M12 4l-8 8" />
                      </svg>
                    </motion.button>
                  </div>
                </div>

                {/* Identity */}
                <div className="px-4 sm:px-5 pt-3 sm:pt-3.5 pb-1">
                  <h2 className="font-bagel text-[19px] sm:text-[21px] leading-snug">{PROFILE.name}</h2>
                  <p className="text-xs font-medium mt-0.5 tracking-wide" style={{ color: WARM_BROWN }}>
                    {PROFILE.role}
                  </p>
                  <motion.span
                    initial={reduce ? false : { opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 340, damping: 20, delay: 0.2 }}
                    className="inline-flex items-center gap-2 mt-2 sm:mt-2.5 rounded-full px-3 py-1 text-xs font-semibold border"
                    style={{
                      backgroundColor: LIGHT_BEIGE,
                      borderColor: `${TAUPE}80`,
                      color: ESPRESSO,
                    }}
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-600 opacity-60 animate-ping" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-700" />
                    </span>
                    {PROFILE.status}
                  </motion.span>
                </div>

                {/* Navigation links */}
                <motion.ul
                  variants={listVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  onMouseLeave={() => setHovered(null)}
                  className="px-4 sm:px-5 pt-2.5 sm:pt-3"
                >
                  {MENU_ITEMS.map((item, i) => (
                    <motion.li
                      key={item.label}
                      variants={rowVariants}
                      className="border-t-2 border-dashed"
                      style={{ borderColor: `${TAUPE}66` }}
                      onMouseEnter={() => setHovered(i)}
                    >
                      <a
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.href)}
                        onFocus={() => setHovered(i)}
                        onBlur={() => setHovered(null)}
                        className="flex items-center justify-between py-1.5 sm:py-2 outline-none focus-visible:underline"
                      >
                        <motion.span
                          className="font-bagel text-[16px] sm:text-[17px] leading-snug"
                          animate={{ x: hovered === i ? 8 : 0 }}
                          transition={{ type: "spring", stiffness: 400, damping: 14 }}
                        >
                          {item.label}
                        </motion.span>
                        <motion.span
                          aria-hidden="true"
                          className="w-4 h-4"
                          style={{ color: WARM_BROWN }}
                          animate={{ scale: hovered === i ? 1 : 0, rotate: hovered === i ? 0 : -90 }}
                          transition={{ type: "spring", stiffness: 380, damping: 14 }}
                        >
                          <Sparkle className="w-full h-full" />
                        </motion.span>
                      </a>
                    </motion.li>
                  ))}
                </motion.ul>

                {/* ID number + decorative barcode */}
                <div className="px-4 sm:px-5 pt-1.5 sm:pt-2 pb-3.5 sm:pb-4">
                  <div
                    className="pt-2.5 sm:pt-3 border-t-2 border-dashed flex items-center justify-between gap-3"
                    style={{ borderColor: `${TAUPE}66` }}
                  >
                    <span
                      className="text-[10px] font-mono font-semibold uppercase tracking-widest shrink-0"
                      style={{ color: WARM_BROWN }}
                    >
                      {PROFILE.badgeId}
                    </span>
                    <svg className="h-4 sm:h-5 w-full opacity-85" viewBox="0 0 110 20" preserveAspectRatio="none" aria-hidden="true">
                      {BARCODE_WIDTHS.reduce(
                        (acc, w, idx) => {
                          acc.els.push(
                            <rect key={idx} x={acc.x} y="0" width={w * 1.4} height="20" fill={ESPRESSO} />
                          );
                          acc.x += w * 1.4 + (idx % 2 === 0 ? 1.8 : 2.8);
                          return acc;
                        },
                        { x: 0, els: [] }
                      ).els}
                    </svg>
                  </div>
                </div>
              </motion.div>

              {/* Lanyard straps + clasp (synced with responsive pt offsets) */}
              <svg
                className="absolute left-0 w-full h-auto pointer-events-none -top-[35px] sm:-top-[20px] lg:-top-[10px] [@media(max-height:580px)]:-top-[55px]"
                viewBox="0 0 292 160"
                style={{ overflow: "visible" }}
                aria-hidden="true"
              >
                <path d="M312 -520 L146 110" stroke={WARM_BROWN} strokeWidth="16" fill="none" />
                <path d="M312 -520 L146 110" stroke={LIGHT_BEIGE} strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="5 7" fill="none" />

                <path d="M-20 -520 L146 110" stroke={ESPRESSO} strokeWidth="16" fill="none" />
                <path d="M-20 -520 L146 110" stroke={TAUPE} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 7" fill="none" />

                <rect x="135" y="100" width="22" height="12" rx="3" fill={GREIGE} stroke={ESPRESSO} strokeWidth="2.2" />
                <circle cx="146" cy="118" r="6" fill="none" stroke={TAUPE} strokeWidth="3.5" />
                <circle cx="146" cy="118" r="6" fill="none" stroke={ESPRESSO} strokeWidth="1.5" />

                <rect x="138" y="122" width="16" height="22" rx="4" fill={LIGHT_BEIGE} stroke={ESPRESSO} strokeWidth="2.2" />
                <rect x="142.5" y="130" width="7" height="10" rx="3.5" fill={ESPRESSO} />
              </svg>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const lastY = useRef(0);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (isMenuOpen) return;

    if (latest <= 40) {
      setIsHidden(false);
      lastY.current = latest;
      return;
    }

    const diff = latest - lastY.current;
    if (Math.abs(diff) < 10) return;

    setIsHidden(diff > 0 && latest > 60);
    lastY.current = latest;
  });

  return (
    <>
      <motion.nav
        variants={{
          visible: { y: 0, opacity: 1 },
          hidden: { y: "-100%", opacity: 0 },
        }}
        animate={isHidden ? "hidden" : "visible"}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 w-full px-5 py-5 sm:px-8 sm:py-7 md:px-12 md:py-10 flex justify-between items-center z-[100] pointer-events-none bg-transparent"
      >
        <div className="overflow-hidden pointer-events-auto">
          <a href="#home">
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="whitespace-nowrap"
            >
              <span className="font-bagel text-xl md:text-2xl tracking-tight text-[#291C0E]">
                PORTFOLiO
              </span>
            </motion.div>
          </a>
        </div>

        <div className="overflow-hidden flex items-center pointer-events-auto">
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            <motion.div
              role="button"
              tabIndex={0}
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsMenuOpen(true);
                }
              }}
              initial="rest"
              whileHover="hover"
              whileTap={{ scale: 0.9 }}
              className="flex flex-col items-end justify-center gap-[7px] w-7 h-7 cursor-pointer select-none outline-none focus-visible:opacity-60"
            >
              <motion.span
                aria-hidden="true"
                className="h-[2px] rounded-full bg-[#291C0E]"
                variants={{
                  rest: { width: 28 },
                  hover: { width: 18 },
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.span
                aria-hidden="true"
                className="h-[2px] rounded-full bg-[#291C0E]"
                variants={{
                  rest: { width: 18 },
                  hover: { width: 28 },
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
            </motion.div>
          </motion.div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isMenuOpen && <BadgeMenu key="badge-menu" onClose={() => setIsMenuOpen(false)} />}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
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

const Sparkle = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 0C12.8 7 17 11.2 24 12C17 12.8 12.8 17 12 24C11.2 17 7 12.8 0 12C7 11.2 11.2 7 12 0Z" />
  </svg>
);

const listVariants = {
  initial: {},
  animate: { transition: { delayChildren: 0.35, staggerChildren: 0.05 } },
  exit: {},
};

const rowVariants = {
  initial: { opacity: 0, x: -14 },
  animate: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 320, damping: 22 } },
  exit: { opacity: 0 },
};

const BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2];

const BadgeMenu = ({ onClose }) => {
  const reduce = useReducedMotion();

  // Only moves when pulled or dragged
  const rotate = useMotionValue(0);
  const cardTilt = useMotionValue(0);
  const pullY = useMotionValue(0);
  const isGrabbed = useMotionValue(0);

  const controls = useRef({ main: null, tilt: null, pull: null });
  const [hovered, setHovered] = useState(null);
  const [grabbing, setGrabbing] = useState(false);

  // 3D perspective twist & dynamic shadow while being dragged
  const rotateY = useTransform(rotate, [-32, 0, 32], [11, 0, -11]);
  const shadowX = useTransform(rotate, [-32, 0, 32], [-10, 6, 18]);
  const liftScale = useTransform(isGrabbed, [0, 1], [1, 1.022]);
  const cardShadow = useMotionTemplate`${shadowX}px 7px 0px ${ESPRESSO}, 0px 22px 34px -8px rgba(25, 16, 8, 0.38)`;

  useEffect(() => {
    const activeControls = controls.current;
    return () => {
      activeControls.main?.stop();
      activeControls.tilt?.stop();
      activeControls.pull?.stop();
    };
  }, []);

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
      className="fixed inset-0 z-[200]"
      style={{ perspective: "1000px" }}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      {/* Backdrop (click outside card to close) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#291C0E]/60 backdrop-blur-[4px] cursor-pointer"
      />

      {/* Drop-in wrapper */}
      <motion.div
        initial={{ y: reduce ? 0 : -620, opacity: reduce ? 0 : 1 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{
          y: reduce ? 0 : -620,
          opacity: 0,
          transition: { duration: 0.38, ease: [0.5, 0, 0.75, 0] },
        }}
        transition={{
          type: "spring",
          stiffness: 110,
          damping: 15,
          mass: 1,
        }}
        className="absolute top-0 inset-x-0 mx-auto md:inset-x-auto md:right-20 w-[292px]"
      >
        {/* Rotating & pullable pendulum wrapper */}
        <motion.div
          style={{ y: pullY, rotate, rotateY, originX: 0.5, originY: 0, transformStyle: "preserve-3d" }}
          className="relative w-full pt-[125px]"
        >
          {/* ID Card */}
          <motion.div
            onPanStart={() => {
              controls.current.main?.stop();
              controls.current.tilt?.stop();
              controls.current.pull?.stop();
              setGrabbing(true);
              if (!reduce) animate(isGrabbed, 1, { duration: 0.12 });
            }}
            onPan={(_, info) => {
              if (reduce) return;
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
                stiffness: 46,
                damping: 3.5,
                velocity: flingVel,
              });
              controls.current.tilt = animate(cardTilt, 0, {
                type: "spring",
                stiffness: 75,
                damping: 4.5,
                velocity: -flingVel * 0.45,
              });
              controls.current.pull = animate(pullY, 0, {
                type: "spring",
                stiffness: 260,
                damping: 14,
              });
            }}
            className={`relative rounded-[24px] overflow-hidden touch-none select-none ${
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
            {/* Header band with slot punch */}
            <div
              className="relative px-5 pt-8 pb-3"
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
                <span className="font-bagel text-lg tracking-wider" style={{ color: CARD_BG }}>
                  MENU
                </span>
                <Sparkle className="w-4 h-4" style={{ color: LIGHT_BEIGE }} />
              </div>
            </div>

            {/* Identity */}
            <div className="px-5 pt-3.5 pb-1">
              <h2 className="font-bagel text-[21px] leading-snug">{PROFILE.name}</h2>
              <p className="text-xs font-medium mt-0.5 tracking-wide" style={{ color: WARM_BROWN }}>
                {PROFILE.role}
              </p>
              <span
                className="inline-flex items-center gap-2 mt-2.5 rounded-full px-3 py-1 text-xs font-semibold border"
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
              </span>
            </div>

            {/* Navigation links */}
            <motion.ul
              variants={listVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              onMouseLeave={() => setHovered(null)}
              className="px-5 pt-3"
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
                    className="flex items-center justify-between py-2 outline-none focus-visible:underline"
                  >
                    <motion.span
                      className="font-bagel text-[17px] leading-snug"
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
            <div className="px-5 pt-2 pb-4">
              <div
                className="pt-3 border-t-2 border-dashed flex items-center justify-between gap-3"
                style={{ borderColor: `${TAUPE}66` }}
              >
                <span
                  className="text-[10px] font-mono font-semibold uppercase tracking-widest shrink-0"
                  style={{ color: WARM_BROWN }}
                >
                  {PROFILE.badgeId}
                </span>
                <svg className="h-5 w-full opacity-85" viewBox="0 0 110 20" preserveAspectRatio="none" aria-hidden="true">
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

          {/* Lanyard straps + clasp (snaps cleanly into the card's top slot) */}
          <svg
            className="absolute top-0 left-0 w-full pointer-events-none"
            height="160"
            viewBox="0 0 292 160"
            style={{ overflow: "visible" }}
            aria-hidden="true"
          >
            {/* Back strap: Warm Brown */}
            <path d="M248 -280 L146 110" stroke={WARM_BROWN} strokeWidth="16" fill="none" />
            <path d="M248 -280 L146 110" stroke={LIGHT_BEIGE} strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="5 7" fill="none" />

            {/* Front strap: Dark Espresso */}
            <path d="M44 -280 L146 110" stroke={ESPRESSO} strokeWidth="16" fill="none" />
            <path d="M44 -280 L146 110" stroke={TAUPE} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 7" fill="none" />

            {/* Fabric loop crimp + warm greige metal swivel ring */}
            <rect x="135" y="100" width="22" height="12" rx="3" fill={GREIGE} stroke={ESPRESSO} strokeWidth="2.2" />
            <circle cx="146" cy="118" r="6" fill="none" stroke={TAUPE} strokeWidth="3.5" />
            <circle cx="146" cy="118" r="6" fill="none" stroke={ESPRESSO} strokeWidth="1.5" />

            {/* Metal clasp hooking into the punched slot */}
            <rect x="138" y="122" width="16" height="22" rx="4" fill={LIGHT_BEIGE} stroke={ESPRESSO} strokeWidth="2.2" />
            <rect x="142.5" y="130" width="7" height="10" rx="3.5" fill={ESPRESSO} />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
};

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setIsHidden(latest > previous && latest > 150);
  });

  return (
    <>
      <motion.nav
        variants={{ visible: { y: 0 }, hidden: { y: "-100%" } }}
        animate={isHidden ? "hidden" : "visible"}
        transition={{ duration: 0.35, ease: "easeInOut" }}
        className="fixed top-0 left-0 w-full p-8 md:p-12 flex justify-between items-center z-[100] pointer-events-none"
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

        <div className="flex items-center pointer-events-auto">
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            {/* Simple, elegant two-line menu icon (no button element) */}
            <motion.div
              role="button"
              tabIndex={0}
              aria-label="Open menu"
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
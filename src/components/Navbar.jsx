import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";

/* ----------------------- EDIT THESE ----------------------- */
const PROFILE = {
  name: "Your Name",
  role: "Frontend Developer",
  status: "Open to work",
  badgeId: "ID #001",
  resume: "/resume.pdf",
};

const MENU_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];
/* ---------------------------------------------------------- */

const ESPRESSO = "#291C0E";
const WARM_BROWN = "#6E473B";
const TAUPE = "#A78D78";
const GREIGE = "#BEB5A9";
const PAPER = "#F6F2EC";

const Sparkle = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 0C12.8 7 17 11.2 24 12C17 12.8 12.8 17 12 24C11.2 17 7 12.8 0 12C7 11.2 11.2 7 12 0Z" />
  </svg>
);

const listVariants = {
  initial: {},
  animate: { transition: { delayChildren: 0.45, staggerChildren: 0.06 } },
  exit: {},
};

const rowVariants = {
  initial: { opacity: 0, x: -12 },
  animate: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 320, damping: 22 } },
  exit: { opacity: 0 },
};

const BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2];

const BadgeMenu = ({ onClose }) => {
  const reduce = useReducedMotion();
  const rotate = useMotionValue(reduce ? 0 : 12);
  const controls = useRef(null);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    if (reduce) return;
    controls.current = animate(rotate, 0, {
      type: "spring",
      stiffness: 42,
      damping: 3.4,
      delay: 0.18,
    });
    return () => controls.current?.stop();
  }, [reduce, rotate]);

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

  const clamp = (v, lim) => Math.max(-lim, Math.min(lim, v));

  return (
    <div className="fixed inset-0 z-[200]" role="dialog" aria-modal="true" aria-label="Menu">
      {/* Backdrop */}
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
        initial={{ y: reduce ? 0 : -520, opacity: reduce ? 0 : 1 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: reduce ? 0 : -520, opacity: 0, transition: { duration: 0.4, ease: [0.5, 0, 0.75, 0] } }}
        transition={{ type: "spring", stiffness: 75, damping: 13 }}
        className="absolute top-0 inset-x-0 mx-auto md:inset-x-auto md:right-20 w-[284px]"
      >
        {/* Rotating pendulum wrapper: pt-[145px] prevents margin collapse so SVG & card stay aligned */}
        <motion.div style={{ rotate, originX: 0.5, originY: 0 }} className="relative w-full pt-[145px]">
          {/* ID Card */}
          <motion.div
            onPanStart={() => controls.current?.stop()}
            onPan={(_, info) => rotate.set(clamp(-info.offset.x / 5, 32))}
            onPanEnd={(_, info) => {
              controls.current = animate(rotate, 0, {
                type: "spring",
                stiffness: 50,
                damping: 4.2,
                velocity: -info.velocity.x / 5,
              });
            }}
            className="relative rounded-[24px] overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing"
            style={{
              backgroundColor: PAPER,
              border: `3px solid ${ESPRESSO}`,
              boxShadow: `6px 7px 0 ${ESPRESSO}`,
              color: ESPRESSO,
            }}
          >
            {/* Header band with slot punch */}
            <div
              className="relative px-5 pt-9 pb-3.5"
              style={{
                backgroundColor: ESPRESSO,
                borderBottom: `2px solid ${WARM_BROWN}`,
              }}
            >
              {/* Punched badge slot */}
              <div
                aria-hidden="true"
                className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-2.5 rounded-full"
                style={{
                  backgroundColor: "#140D06",
                  boxShadow: `inset 0 1px 2px rgba(0,0,0,0.85), 0 1px 0 ${TAUPE}33`,
                }}
              />

              {/* Close button */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                onPointerDownCapture={(e) => e.stopPropagation()}
                className="absolute top-2.5 right-3 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                style={{
                  backgroundColor: `${WARM_BROWN}66`,
                  color: PAPER,
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>

              <div className="flex items-center justify-between">
                <span className="font-bagel text-xl tracking-tight" style={{ color: PAPER }}>
                  PORTFOLiO
                </span>
                <Sparkle className="w-4 h-4" style={{ color: GREIGE }} />
              </div>
            </div>

            {/* Identity */}
            <div className="px-5 pt-3.5 pb-1">
              <p className="font-bagel text-2xl leading-tight">{PROFILE.name}</p>
              <p className="text-xs font-medium mt-0.5 tracking-wide" style={{ color: WARM_BROWN }}>
                {PROFILE.role}
              </p>
              <span
                className="inline-flex items-center gap-2 mt-2.5 rounded-full px-3 py-1 text-xs font-semibold border"
                style={{
                  backgroundColor: `${GREIGE}55`,
                  borderColor: `${TAUPE}66`,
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
                    onClick={onClose}
                    onFocus={() => setHovered(i)}
                    onBlur={() => setHovered(null)}
                    className="flex items-center justify-between py-2 outline-none focus-visible:underline"
                  >
                    <motion.span
                      className="font-bagel text-lg"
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

            {/* Resume CTA + Barcode */}
            <div className="px-5 pt-2.5 pb-4">
              <motion.a
                href={PROFILE.resume}
                download
                onPointerDownCapture={(e) => e.stopPropagation()}
                whileHover={{ scale: 1.03, y: -1, backgroundColor: WARM_BROWN }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 400, damping: 14 }}
                className="block text-center rounded-full py-2.5 font-bagel text-sm tracking-wide"
                style={{ backgroundColor: ESPRESSO, color: PAPER }}
              >
                Download résumé
              </motion.a>

              <div
                className="mt-3.5 pt-2.5 border-t border-dashed flex items-center justify-between gap-3"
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
                      const el = (
                        <rect key={idx} x={acc.x} y="0" width={w * 1.4} height="20" fill={ESPRESSO} />
                      );
                      acc.els.push(el);
                      acc.x += w * 1.4 + (idx % 2 === 0 ? 1.8 : 2.8);
                      return acc;
                    },
                    { x: 0, els: [] }
                  ).els}
                </svg>
              </div>
            </div>
          </motion.div>

          {/* Lanyard straps + clasp (snaps right into the card's top slot) */}
          <svg
            className="absolute top-0 left-0 w-full pointer-events-none"
            height="175"
            viewBox="0 0 284 175"
            style={{ overflow: "visible" }}
            aria-hidden="true"
          >
            {/* Back strap: Warm Brown */}
            <path d="M242 -260 L142 130" stroke={WARM_BROWN} strokeWidth="16" fill="none" />
            <path d="M242 -260 L142 130" stroke={GREIGE} strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="5 7" fill="none" />

            {/* Front strap: Dark Espresso */}
            <path d="M42 -260 L142 130" stroke={ESPRESSO} strokeWidth="16" fill="none" />
            <path d="M42 -260 L142 130" stroke={TAUPE} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 7" fill="none" />

            {/* Fabric loop crimp + warm greige metal swivel ring */}
            <rect x="131" y="120" width="22" height="12" rx="3" fill={GREIGE} stroke={ESPRESSO} strokeWidth="2.2" />
            <circle cx="142" cy="138" r="6" fill="none" stroke={TAUPE} strokeWidth="3.5" />
            <circle cx="142" cy="138" r="6" fill="none" stroke={ESPRESSO} strokeWidth="1.5" />

            {/* Metal clasp hooking into the punched slot */}
            <rect x="134" y="142" width="16" height="22" rx="4" fill="#D5CEC6" stroke={ESPRESSO} strokeWidth="2.2" />
            <rect x="138.5" y="150" width="7" height="10" rx="3.5" fill={ESPRESSO} />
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
            <motion.button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              initial="rest"
              whileHover="hover"
              whileTap={{ scale: 0.85 }}
              className="flex items-center gap-1.5 cursor-pointer h-8"
            >
              <motion.div
                className="w-[1.5px] bg-[#291C0E] rounded-full"
                variants={{ rest: { height: 20 }, hover: { height: 28 } }}
                transition={{ type: "spring", stiffness: 300, damping: 14 }}
              />
              <motion.div
                className="w-[1.5px] bg-[#291C0E] rounded-full"
                variants={{ rest: { height: 28 }, hover: { height: 20 } }}
                transition={{ type: "spring", stiffness: 300, damping: 14 }}
              />
            </motion.button>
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
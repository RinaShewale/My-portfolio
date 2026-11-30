// src/components/TableOfContents.jsx
import { motion } from "framer-motion";

const tocItems = [
  { num: "01", title: "INTRODUCTION", href: "#about" },
  { num: "02", title: "EDUCATION BACKGROUND", href: "#education" },
  { num: "03", title: "WORKING EXPERIENCE", href: "#experience" },
  { num: "04", title: "SKILLS & EXPERTISE", href: "#skills" },
  { num: "05", title: "PROJECTS", href: "#projects" },
];

export default function TableOfContents() {
  return (
    <section
      className="relative py-20 px-6 sm:px-12 overflow-hidden"
      style={{ backgroundColor: "var(--bg-dark)", color: "var(--text-on-dark)" }}
    >
      {/* Floating Botanical Leaf Doodles */}
      <svg className="hidden md:block absolute top-12 left-16 w-14 opacity-80" viewBox="0 0 60 60">
        <ellipse cx="20" cy="20" rx="6" ry="14" transform="rotate(-30 20 20)" fill="currentColor" />
        <ellipse cx="38" cy="26" rx="5" ry="12" transform="rotate(20 38 26)" fill="currentColor" />
      </svg>

      <svg className="hidden md:block absolute bottom-12 right-20 w-16 opacity-80" viewBox="0 0 60 60">
        <path d="M30 5 L34 25 L52 14 L38 30 L56 38 L35 37 L42 56 L28 40 L14 55 L22 36 L4 32 L24 27 L12 10 L27 24 Z" fill="currentColor" />
      </svg>

      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
        {/* Left Title */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center md:text-left"
        >
          <h2 className="font-serif-retro italic md:not-italic font-bold text-5xl sm:text-7xl leading-[0.95] tracking-tight">
            TABLE <br /> OF <br /> CONTENTS
          </h2>
        </motion.div>

        {/* Right Tilted Stack */}
        <div className="relative w-full max-w-md">
          {/* Playful Top Palette / Doodle */}
          <div className="flex justify-center -mb-3 relative z-10">
            <div
              className="w-16 h-16 rounded-full border-4 flex items-center justify-center relative"
              style={{ borderColor: "var(--text-on-dark)" }}
            >
              <div
                className="w-9 h-12 rounded-t-full border-4 border-b-0 translate-y-4"
                style={{ borderColor: "var(--accent)" }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 transform rotate-2">
            {tocItems.map((item, idx) => (
              <motion.a
                key={item.num}
                href={item.href}
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ scale: 1.03, rotate: -1 }}
                className="flex items-stretch shadow-md transition-shadow hover:shadow-xl cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-light)",
                  color: "var(--text-on-light)",
                }}
              >
                <span className="w-16 sm:w-20 py-4 flex items-center justify-center font-condensed font-bold text-xl sm:text-2xl border-r-2 border-black/10">
                  {item.num}
                </span>
                <span className="flex-1 py-4 px-5 flex items-center justify-center font-condensed font-bold text-base sm:text-lg tracking-wide underline decoration-2 underline-offset-4">
                  {item.title}
                </span>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
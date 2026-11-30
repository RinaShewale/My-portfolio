// src/components/Education.jsx
import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { portfolioData } from "../data/portfolioData";

export default function Education() {
  return (
    <section
      id="education"
      className="py-20 px-6 sm:px-10"
      style={{ backgroundColor: "var(--bg-dark)", color: "var(--text-on-dark)" }}
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left: Polaroid Collage */}
        <div className="lg:col-span-6 flex flex-wrap justify-center items-center gap-6">
          {portfolioData.education.map((edu, idx) => (
            <motion.div
              key={edu.year}
              whileHover={{ scale: 1.06, rotate: 0, zIndex: 20 }}
              className={`bg-white p-3 pb-10 shadow-2xl w-44 sm:w-52 transition-all ${
                idx === 0 ? "-rotate-6" : idx === 1 ? "rotate-6 translate-y-4" : "-rotate-3"
              }`}
            >
              <img
                src={edu.image}
                alt={edu.degree}
                className="w-full h-40 object-cover bg-slate-100"
              />
              <p className="text-slate-700 font-condensed font-bold text-center text-xs mt-3 tracking-wider">
                {edu.year} • {edu.degree}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Right: Timeline */}
        <div className="lg:col-span-6 space-y-8">
          <h2 className="font-condensed font-bold text-3xl sm:text-4xl tracking-wider underline underline-offset-8 mb-6">
            EDUCATION BACKGROUND
          </h2>

          {portfolioData.education.map((edu, idx) => (
            <motion.div
              key={edu.year}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.12 }}
              className="flex items-center justify-between gap-4 border-b border-white/15 pb-6"
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow"
                  style={{ backgroundColor: "var(--bg-light)", color: "var(--text-on-light)" }}
                >
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bubble text-3xl sm:text-4xl block leading-none">
                    {edu.year}
                  </span>
                  <p className="font-condensed font-bold text-sm sm:text-base tracking-wide mt-1 opacity-90">
                    {edu.institution}
                  </p>
                </div>
              </div>

              <span className="font-condensed font-semibold text-xs sm:text-sm text-right opacity-90 max-w-[140px]">
                {edu.degree}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
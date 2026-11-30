// src/components/Skills.jsx
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { portfolioData } from "../data/portfolioData";

export default function Skills() {
  return (
    <section
      id="skills"
      className="py-20 px-6 sm:px-10"
      style={{ backgroundColor: "var(--bg-dark)", color: "var(--text-on-dark)" }}
    >
      <div className="max-w-5xl mx-auto">
        <h2 className="font-bubble text-4xl sm:text-5xl leading-tight mb-12">
          SKILLS & <br /> EXPERTISE
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-y-10 gap-x-6">
          {portfolioData.skills.map((skill, idx) => {
            const IconComponent = Icons[skill.icon] || Icons.Sparkles;
            return (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, scale: 0.85 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ y: -6, scale: 1.07 }}
                className="flex flex-col items-center text-center group cursor-default"
              >
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center shadow-lg border-4 border-white/30 group-hover:shadow-xl transition-all"
                  style={{
                    backgroundColor: "var(--bg-light)",
                    color: "var(--text-on-light)",
                  }}
                >
                  <IconComponent className="w-9 h-9 sm:w-10 sm:h-10 stroke-[1.8]" />
                </div>
                <span className="mt-3 font-condensed font-bold text-sm sm:text-base tracking-wide">
                  {skill.name}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
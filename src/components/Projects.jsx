// src/components/Projects.jsx
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { portfolioData } from "../data/portfolioData";

export default function Projects() {
  return (
    <section
      id="projects"
      className="py-20 px-6 sm:px-10"
      style={{ backgroundColor: "var(--bg-light)", color: "var(--text-on-light)" }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <h2 className="font-bubble text-4xl sm:text-5xl">PROJECTS</h2>
          <p className="text-sm font-medium opacity-80">
            Selected development & e-commerce work
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {portfolioData.projects.map((proj, idx) => (
            <motion.a
              key={proj.title}
              href={proj.link}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -6 }}
              className="p-7 rounded-3xl shadow-lg flex flex-col justify-between min-h-[230px] group"
              style={{
                backgroundColor: "var(--bg-dark)",
                color: "var(--text-on-dark)",
              }}
            >
              <div>
                <span
                  className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-4"
                  style={{
                    backgroundColor: "var(--bg-light)",
                    color: "var(--text-on-light)",
                  }}
                >
                  {proj.tag}
                </span>
                <h3 className="font-condensed font-bold text-2xl tracking-wide mb-2">
                  {proj.title}
                </h3>
                <p className="text-sm opacity-90 leading-relaxed">{proj.description}</p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest mt-6 group-hover:translate-x-1 transition-transform">
                View Project <ArrowUpRight className="w-4 h-4" />
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
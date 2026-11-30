// src/components/Experience.jsx
import { motion } from "framer-motion";
import { portfolioData } from "../data/portfolioData";

export default function Experience() {
  return (
    <section
      id="experience"
      className="py-20 px-6 sm:px-10"
      style={{ backgroundColor: "var(--bg-light)", color: "var(--text-on-light)" }}
    >
      <div className="max-w-6xl mx-auto">
        <h2 className="font-condensed font-bold text-4xl sm:text-5xl text-center underline underline-offset-8 tracking-wide mb-16">
          WORKING EXPERIENCE
        </h2>

        <div className="space-y-16">
          {portfolioData.experience.map((exp, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <motion.div
                key={exp.company}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={`flex flex-col ${
                  isEven ? "lg:flex-row" : "lg:flex-row-reverse"
                } items-center justify-between gap-10`}
              >
                {/* Text & Description Card */}
                <div className="flex-1 max-w-lg">
                  <div className="mb-4 text-center lg:text-left">
                    <h3 className="font-condensed font-bold text-3xl sm:text-4xl tracking-wide">
                      {exp.role}
                    </h3>
                    <p className="font-condensed font-bold text-lg tracking-widest opacity-85">
                      {exp.company}
                    </p>
                    <p className="text-xs font-bold tracking-widest opacity-70">
                      {exp.period}
                    </p>
                  </div>

                  <div
                    className="p-6 rounded-3xl shadow-lg text-sm leading-relaxed border-2"
                    style={{
                      backgroundColor: "var(--bg-dark)",
                      color: "var(--text-on-dark)",
                      borderColor: "var(--bg-dark)",
                    }}
                  >
                    {exp.description}
                  </div>
                </div>

                {/* Tilted Smartphone Mockup */}
                <motion.div
                  whileHover={{ rotate: 0, scale: 1.04 }}
                  className={`w-56 h-[370px] rounded-[2.2rem] bg-zinc-900 p-2.5 shadow-2xl border-4 border-zinc-800 ${
                    isEven ? "-rotate-6" : "rotate-6"
                  } transition-transform`}
                >
                  <div className="w-full h-full bg-white rounded-[1.6rem] overflow-hidden flex flex-col text-zinc-900">
                    {/* Notch */}
                    <div className="w-20 h-4 bg-zinc-900 mx-auto rounded-b-xl" />
                    {/* Mock Social Profile */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2.5 mb-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-xs"
                            style={{ backgroundColor: "var(--bg-dark)" }}
                          >
                            {exp.company.slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-xs font-bold">{exp.phoneHandle}</p>
                            <p className="text-[10px] text-zinc-500">{exp.phoneStats}</p>
                          </div>
                        </div>
                        {/* Mini Post Grid */}
                        <div className="grid grid-cols-3 gap-1.5 mt-4">
                          {[...Array(6)].map((_, i) => (
                            <div
                              key={i}
                              className="aspect-square rounded-md opacity-80"
                              style={{
                                backgroundColor:
                                  i % 2 === 0 ? "var(--bg-light)" : "var(--bg-dark)",
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      <div
                        className="text-center py-2 rounded-lg text-[11px] font-bold text-white"
                        style={{ backgroundColor: "var(--bg-dark)" }}
                      >
                        Visit Storefront
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
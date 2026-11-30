// src/components/AboutMe.jsx
import { motion } from "framer-motion";
import AnimatedGirl from "./AnimatedGirl";
import { portfolioData } from "../data/portfolioData";

export default function AboutMe() {
  return (
    <section
      id="about"
      className="py-20 px-6 sm:px-10"
      style={{ backgroundColor: "var(--bg-light)", color: "var(--text-on-light)" }}
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
        {/* Left: Moving Girl (Excited Pose) */}
        <div className="lg:col-span-3 flex justify-center">
          <div className="w-48 sm:w-56">
            <AnimatedGirl pose="excited" />
          </div>
        </div>

        {/* Center: Stacked Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="lg:col-span-4 text-center lg:text-left"
        >
          <h2 className="font-serif-retro font-bold text-4xl sm:text-5xl leading-[1.05]">
            HELLO! <br />
            MY NAME <br />
            IS <br />
            {portfolioData.name.split(" ").map((word, i) => (
              <span key={i} className="block">
                {word}
              </span>
            ))}
          </h2>
        </motion.div>

        {/* Right: ABOUT ME Blue Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="lg:col-span-5"
        >
          <h3 className="font-bubble text-3xl sm:text-4xl text-center lg:text-right mb-3 tracking-wide">
            ABOUT ME
          </h3>
          <div
            className="p-6 sm:p-8 rounded-3xl shadow-lg ring-4 ring-offset-4 space-y-3 text-sm sm:text-[15px] leading-relaxed"
            style={{
              backgroundColor: "var(--bg-dark)",
              color: "var(--text-on-dark)",
              "--tw-ring-color": "var(--bg-dark)",
              "--tw-ring-offset-color": "var(--bg-light)",
            }}
          >
            {portfolioData.aboutParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
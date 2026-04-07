import { motion } from "framer-motion";

export default function GradientBackdrop({ className = "" }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <motion.div
        className="orb left-[-6rem] top-[-4rem] h-52 w-52 bg-sky-400/30"
        animate={{ x: [0, 28, 0], y: [0, 18, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="orb right-[-4rem] top-20 h-60 w-60 bg-indigo-500/25"
        animate={{ x: [0, -24, 0], y: [0, -14, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="orb bottom-[-5rem] left-1/3 h-64 w-64 bg-purple-500/20"
        animate={{ y: [0, -26, 0], x: [0, 16, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

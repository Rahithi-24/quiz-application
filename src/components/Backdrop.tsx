import { motion } from "framer-motion";

export default function Backdrop() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-ink" aria-hidden>
      {/* Aurora orbs */}
      <motion.div
        className="absolute -top-48 -left-44 h-[36rem] w-[36rem] rounded-full bg-violet-600/25 blur-[140px]"
        animate={{ x: [0, 70, -30, 0], y: [0, 50, 10, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 -right-52 h-[32rem] w-[32rem] rounded-full bg-fuchsia-500/20 blur-[150px]"
        animate={{ x: [0, -60, 30, 0], y: [0, 40, -20, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-56 left-1/4 h-[34rem] w-[34rem] rounded-full bg-cyan-400/15 blur-[160px]"
        animate={{ x: [0, 50, -40, 0], y: [0, -30, 20, 0] }}
        transition={{ duration: 34, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Faint architectural grid */}
      <div className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:76px_76px] [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_72%)]" />

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(7,4,18,0.92)_100%)]" />

      {/* Film grain */}
      <div className="noise-overlay" />
    </div>
  );
}

import { Cpu, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { UserProfile } from "../backend.d";
import { useClaimAutoEarned } from "../hooks/useQueries";

interface AutoMiningCardProps {
  profile: UserProfile | undefined;
}

export default function AutoMiningCard({ profile }: AutoMiningCardProps) {
  const [progress, setProgress] = useState(0);
  const [localEarned, setLocalEarned] = useState(0);
  const claimMutation = useClaimAutoEarned();
  const claimRef = useRef(claimMutation.mutate);
  claimRef.current = claimMutation.mutate;

  const minerLevel = profile ? Number(profile.autoMinerLevel) + 1 : 1;
  const ratePerMin = minerLevel * 36;
  const ratePerSec = ratePerMin / 60;

  useEffect(() => {
    let elapsed = 0;
    const CYCLE = 60;
    const interval = setInterval(() => {
      elapsed = (elapsed + 1) % CYCLE;
      setProgress(Math.round((elapsed / CYCLE) * 100));
      setLocalEarned((prev) => prev + ratePerSec);
    }, 1000);
    return () => clearInterval(interval);
  }, [ratePerSec]);

  useEffect(() => {
    const claimInterval = setInterval(() => {
      claimRef.current();
      setLocalEarned(0);
    }, 30000);
    return () => clearInterval(claimInterval);
  }, []);

  return (
    <section id="mining" className="py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl p-6 sm:p-8"
          style={{
            background: "oklch(0.15 0.022 160)",
            border: "1px solid oklch(0.78 0.2 145 / 0.25)",
            boxShadow:
              "0 0 0 1px oklch(0.78 0.2 145 / 0.08), 0 8px 40px oklch(0 0 0 / 0.5), inset 0 1px 0 oklch(0.78 0.2 145 / 0.1)",
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: "oklch(0.78 0.2 145 / 0.15)",
                  border: "1px solid oklch(0.78 0.2 145 / 0.3)",
                }}
              >
                <Cpu size={20} style={{ color: "oklch(0.78 0.2 145)" }} />
              </div>
              <div>
                <h2
                  className="text-lg font-bold"
                  style={{ color: "oklch(0.94 0.01 150)" }}
                >
                  Auto-Mining Progress
                </h2>
                <p
                  className="text-xs"
                  style={{ color: "oklch(0.68 0.03 155)" }}
                >
                  Level {minerLevel} Miner
                </p>
              </div>
            </div>
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold"
              style={{
                background: "oklch(0.78 0.2 145 / 0.1)",
                border: "1px solid oklch(0.78 0.2 145 / 0.3)",
                color: "oklch(0.78 0.2 145)",
              }}
            >
              <Zap size={14} />₹{ratePerMin.toFixed(2)}/min
            </div>
          </div>

          <div
            className="relative h-7 rounded-full overflow-hidden mb-4"
            style={{
              background: "oklch(0.12 0.015 160)",
              border: "1px solid oklch(0.28 0.025 160)",
            }}
          >
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background:
                  "linear-gradient(90deg, oklch(0.55 0.2 145), oklch(0.78 0.2 145))",
                boxShadow: "0 0 20px oklch(0.78 0.2 145 / 0.6)",
              }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "linear" }}
            />
            <div
              className="absolute inset-0 rounded-full progress-bar-striped"
              style={{ mixBlendMode: "overlay" }}
            />
            <div className="absolute inset-0 flex items-center justify-end pr-3">
              <span
                className="text-xs font-black"
                style={{ color: "oklch(0.12 0.015 160)" }}
              >
                {progress}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span style={{ color: "oklch(0.68 0.03 155)" }}>
              Pending auto-earnings
            </span>
            <span
              className="font-bold text-lg"
              style={{ color: "oklch(0.82 0.15 85)" }}
              data-ocid="mining.earned.panel"
            >
              +₹{localEarned.toFixed(2)}
            </span>
          </div>

          <p
            className="text-xs mt-2"
            style={{ color: "oklch(0.55 0.025 155)" }}
          >
            Auto-claimed every 30 seconds. Keep the app open to maximize
            earnings.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

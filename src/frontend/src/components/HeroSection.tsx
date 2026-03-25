import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import type { UserProfile } from "../backend.d";
import { useTap } from "../hooks/useQueries";

interface FloatParticle {
  id: number;
  x: number;
  y: number;
  amount: number;
}

interface HeroSectionProps {
  profile: UserProfile | undefined;
}

const COIN_POSITIONS = [
  { id: "c1", top: "10%", left: "5%", dur: "2.1s", delay: "0s" },
  { id: "c2", top: "20%", right: "8%", dur: "2.6s", delay: "0.4s" },
  { id: "c3", top: "70%", left: "3%", dur: "3s", delay: "0.8s" },
  { id: "c4", top: "75%", right: "5%", dur: "2.4s", delay: "0.2s" },
  { id: "c5", top: "45%", left: "0%", dur: "2.8s", delay: "1s" },
  { id: "c6", top: "35%", right: "2%", dur: "2.2s", delay: "0.6s" },
];

export default function HeroSection({ profile }: HeroSectionProps) {
  const [particles, setParticles] = useState<FloatParticle[]>([]);
  const [isTapping, setIsTapping] = useState(false);
  const [localBalance, setLocalBalance] = useState<number | null>(null);
  const tapMutation = useTap();
  const counterRef = useRef(0);

  const displayBalance =
    localBalance ?? (profile ? Number(profile.balance) : 4128);
  const tapMultiplier = profile ? Number(profile.tapMultiplierLevel) + 1 : 1;

  const formatINR = (n: number) =>
    new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  const handleTap = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const earnAmount = tapMultiplier;
      setLocalBalance((prev) => (prev ?? displayBalance) + earnAmount);

      const id = ++counterRef.current;
      setParticles((prev) => [...prev, { id, x, y, amount: earnAmount }]);
      setTimeout(() => {
        setParticles((prev) => prev.filter((p) => p.id !== id));
      }, 900);

      setIsTapping(true);
      setTimeout(() => setIsTapping(false), 150);

      tapMutation.mutate(undefined, {
        onSuccess: (newBalance) => {
          setLocalBalance(Number(newBalance));
        },
      });
    },
    [displayBalance, tapMultiplier, tapMutation],
  );

  return (
    <section
      id="hero"
      className="relative flex flex-col items-center justify-center min-h-screen pt-[72px] px-4 overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, oklch(0.22 0.04 145 / 0.15) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-6 max-w-2xl w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase"
          style={{
            background: "oklch(0.16 0.022 160)",
            border: "1px solid oklch(0.78 0.2 145 / 0.3)",
            color: "oklch(0.78 0.2 145)",
            boxShadow: "0 0 16px oklch(0.78 0.2 145 / 0.15)",
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: "oklch(0.78 0.2 145)",
              boxShadow: "0 0 6px oklch(0.78 0.2 145)",
              animation: "tapPulse 1.5s infinite",
            }}
          />
          Live Balance Counter
        </motion.div>

        <motion.div
          key={Math.floor(displayBalance)}
          initial={{ scale: 0.98 }}
          animate={{ scale: 1 }}
          className="text-center"
        >
          <div
            className="text-5xl sm:text-7xl font-black tracking-tight gold-shimmer"
            data-ocid="hero.balance.panel"
          >
            ₹{formatINR(displayBalance)}
          </div>
        </motion.div>

        <div className="relative mt-4">
          {COIN_POSITIONS.map((pos) => (
            <div
              key={pos.id}
              className="coin-orbit absolute text-xl pointer-events-none"
              style={
                {
                  top: pos.top,
                  left: (pos as any).left,
                  right: (pos as any).right,
                  "--dur": pos.dur,
                  "--delay": pos.delay,
                } as React.CSSProperties
              }
            >
              🪙
            </div>
          ))}

          <AnimatePresence>
            {particles.map((p) => (
              <motion.div
                key={p.id}
                className="float-up"
                style={{ left: p.x - 20, top: p.y - 20 }}
                initial={{ opacity: 1, y: 0, scale: 1 }}
                animate={{ opacity: 0, y: -80, scale: 1.2 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              >
                +₹{p.amount}
              </motion.div>
            ))}
          </AnimatePresence>

          <button
            type="button"
            data-ocid="hero.tap.button"
            onClick={handleTap}
            className="tap-btn-anim relative w-52 h-52 sm:w-64 sm:h-64 rounded-full flex flex-col items-center justify-center font-black text-xl sm:text-2xl tracking-wider select-none"
            style={{
              background:
                "linear-gradient(145deg, oklch(0.82 0.15 85) 0%, oklch(0.75 0.17 82) 40%, oklch(0.6 0.18 140) 80%, oklch(0.55 0.2 145) 100%)",
              color: "oklch(0.12 0.015 160)",
              transform: isTapping ? "scale(0.93)" : "scale(1)",
              transition: "transform 0.1s ease",
              border: "3px solid oklch(0.92 0.1 82 / 0.5)",
            }}
          >
            <span className="text-4xl sm:text-5xl">TAP</span>
            <span className="text-2xl sm:text-3xl">T₹ EARN</span>
            <span className="text-xs font-semibold mt-1 opacity-80">
              ×{tapMultiplier} per tap
            </span>
          </button>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-sm font-bold tracking-widest uppercase text-center"
          style={{ color: "oklch(0.68 0.03 155)" }}
        >
          TAP NOW &amp; WATCH YOUR RUPEES GROW!
        </motion.p>
      </div>
    </section>
  );
}

import { Cpu, Lock, Package, Zap } from "lucide-react";
import { motion } from "motion/react";
import type { UserProfile } from "../backend.d";

interface UpgradesSectionProps {
  profile: UserProfile | undefined;
}

const UPGRADES = [
  {
    id: "autoMiner",
    icon: Cpu,
    title: "Auto Miner",
    description: "Automatically mines ₹ over time without tapping",
    levelKey: "autoMinerLevel" as keyof UserProfile,
    stat: "Mining Rate",
    statFn: (lvl: number) => `₹${(lvl + 1) * 36}/min`,
    accentColor: "oklch(0.78 0.2 145)",
    glowColor: "oklch(0.78 0.2 145 / 0.25)",
    borderColor: "oklch(0.78 0.2 145 / 0.25)",
  },
  {
    id: "tapMultiplier",
    icon: Zap,
    title: "Tap Multiplier",
    description: "Multiplies the ₹ earned per tap",
    levelKey: "tapMultiplierLevel" as keyof UserProfile,
    stat: "Per Tap",
    statFn: (lvl: number) => `₹${lvl + 1} per tap`,
    accentColor: "oklch(0.82 0.15 85)",
    glowColor: "oklch(0.82 0.15 85 / 0.25)",
    borderColor: "oklch(0.82 0.15 85 / 0.25)",
  },
  {
    id: "collector",
    icon: Package,
    title: "Collector Vault",
    description: "Increases auto-earn storage capacity",
    levelKey: "collectorLevel" as keyof UserProfile,
    stat: "Vault Size",
    statFn: (lvl: number) => `₹${(lvl + 1) * 500} max`,
    accentColor: "oklch(0.72 0.14 270)",
    glowColor: "oklch(0.72 0.14 270 / 0.25)",
    borderColor: "oklch(0.72 0.14 270 / 0.25)",
  },
];

export default function UpgradesSection({ profile }: UpgradesSectionProps) {
  return (
    <section id="upgrades" className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2
            className="text-3xl sm:text-4xl font-black mb-2"
            style={{
              background:
                "linear-gradient(90deg, oklch(0.92 0.12 82), oklch(0.82 0.15 85))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Boost Your Earnings!
          </h2>
          <p className="text-sm" style={{ color: "oklch(0.68 0.03 155)" }}>
            Level up your earning power — upgrades coming soon
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {UPGRADES.map((upg, i) => {
            const Icon = upg.icon;
            const currentLevel = profile
              ? Number(profile[upg.levelKey] as bigint)
              : 0;

            return (
              <motion.div
                key={upg.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                data-ocid={`upgrades.item.${i + 1}`}
                className="rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden"
                style={{
                  background: "oklch(0.15 0.022 160)",
                  border: `1px solid ${upg.borderColor}`,
                  boxShadow: `0 0 0 1px ${upg.glowColor}, 0 8px 40px oklch(0 0 0 / 0.4)`,
                }}
              >
                <div
                  className="absolute -top-8 -right-8 w-32 h-32 rounded-full pointer-events-none"
                  style={{ background: upg.glowColor, filter: "blur(30px)" }}
                />

                <div className="flex items-center justify-between">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{
                      background: upg.accentColor.replace(")", " / 0.15)"),
                      border: `1px solid ${upg.borderColor}`,
                    }}
                  >
                    <Icon size={22} style={{ color: upg.accentColor }} />
                  </div>
                  <div
                    className="px-3 py-1 rounded-full text-xs font-black"
                    style={{
                      background: upg.accentColor.replace(")", " / 0.1)"),
                      color: upg.accentColor,
                      border: `1px solid ${upg.borderColor}`,
                    }}
                  >
                    LVL {currentLevel}
                  </div>
                </div>

                <div>
                  <h3
                    className="text-base font-bold mb-1"
                    style={{ color: "oklch(0.94 0.01 150)" }}
                  >
                    {upg.title}
                  </h3>
                  <p
                    className="text-xs"
                    style={{ color: "oklch(0.68 0.03 155)" }}
                  >
                    {upg.description}
                  </p>
                </div>

                <div
                  className="flex items-center justify-between text-sm"
                  style={{ color: "oklch(0.68 0.03 155)" }}
                >
                  <span>{upg.stat}</span>
                  <span
                    className="font-bold"
                    style={{ color: upg.accentColor }}
                  >
                    {upg.statFn(currentLevel)}
                  </span>
                </div>

                <button
                  type="button"
                  data-ocid={`upgrades.upgrade.button.${i + 1}`}
                  disabled
                  className="mt-auto w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-bold cursor-not-allowed"
                  style={{
                    background: "oklch(0.22 0.018 160)",
                    border: "1px solid oklch(0.28 0.025 160)",
                    color: "oklch(0.55 0.025 155)",
                  }}
                >
                  <Lock size={14} />
                  Upgrade Coming Soon
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

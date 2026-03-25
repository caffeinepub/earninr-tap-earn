import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Crown, Trophy } from "lucide-react";
import { motion } from "motion/react";
import type { UserProfile } from "../backend.d";
import { useGetLeaderboard } from "../hooks/useQueries";

const MOCK_NAMES = [
  "CryptoRaj",
  "RupeeKing",
  "IndiaTapper",
  "LuckySharma",
  "GoldMiner99",
  "TapMaster",
  "RichardDev",
  "MoneyMagnet",
];

function getDisplayName(index: number) {
  return MOCK_NAMES[index % MOCK_NAMES.length];
}

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2 }).format(n);
}

const RANK_COLORS = [
  "oklch(0.82 0.15 85)",
  "oklch(0.75 0.08 220)",
  "oklch(0.65 0.1 50)",
];

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <span style={{ color: RANK_COLORS[0] }}>
        <Crown size={16} fill="currentColor" />
      </span>
    );
  return (
    <span
      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black"
      style={{
        background:
          rank <= 3
            ? RANK_COLORS[rank - 1].replace(")", " / 0.15)")
            : "oklch(0.22 0.018 160)",
        color: rank <= 3 ? RANK_COLORS[rank - 1] : "oklch(0.68 0.03 155)",
      }}
    >
      {rank}
    </span>
  );
}

function buildLeaderboard(data: UserProfile[]) {
  if (data.length === 0) {
    return Array.from({ length: 8 }, (_, i) => ({
      rank: i + 1,
      name: MOCK_NAMES[i],
      balance: Math.max(0, 52000 - i * 6000 + Math.floor(Math.random() * 500)),
    }));
  }
  return data
    .map((u, i) => ({
      rank: i + 1,
      name: getDisplayName(i),
      balance: Number(u.balance),
    }))
    .sort((a, b) => b.balance - a.balance)
    .map((u, i) => ({ ...u, rank: i + 1 }));
}

export default function LeaderboardSection() {
  const { data: leaderboardData } = useGetLeaderboard();
  const entries = buildLeaderboard(leaderboardData ?? []);
  const top3 = entries.slice(0, 3);
  const rest = entries.slice(0, 8);

  return (
    <section id="leaderboard" className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <Trophy size={28} style={{ color: "oklch(0.82 0.15 85)" }} />
            <h2
              className="text-3xl sm:text-4xl font-black"
              style={{
                background:
                  "linear-gradient(90deg, oklch(0.92 0.12 82), oklch(0.82 0.15 85))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Top Earners (24h)
            </h2>
          </div>
          <p className="text-sm" style={{ color: "oklch(0.68 0.03 155)" }}>
            Compete with players across India. Tap more to climb the ranks!
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-4">
            {top3.map((entry, i) => (
              <motion.div
                key={entry.rank}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                data-ocid={`leaderboard.item.${entry.rank}`}
                className="flex items-center gap-4 rounded-2xl p-4"
                style={{
                  background: "oklch(0.15 0.022 160)",
                  borderColor:
                    i < 3
                      ? RANK_COLORS[i].replace(")", " / 0.25)")
                      : "oklch(0.28 0.025 160)",
                  border: "1px solid",
                  boxShadow:
                    i === 0 ? "0 0 30px oklch(0.82 0.15 85 / 0.15)" : "none",
                }}
              >
                <RankBadge rank={entry.rank} />
                <Avatar className="w-10 h-10">
                  <AvatarFallback
                    style={{
                      background: `linear-gradient(135deg, ${RANK_COLORS[Math.min(i, 2)]}, oklch(0.18 0.02 160))`,
                      color: "oklch(0.12 0.015 160)",
                      fontSize: "0.75rem",
                      fontWeight: 800,
                    }}
                  >
                    {entry.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div
                    className="text-sm font-bold"
                    style={{ color: "oklch(0.94 0.01 150)" }}
                  >
                    {entry.name}
                  </div>
                  <div
                    className="text-xs"
                    style={{ color: "oklch(0.68 0.03 155)" }}
                  >
                    Active earner
                  </div>
                </div>
                <div
                  className="text-sm font-black"
                  style={{
                    color: i === 0 ? RANK_COLORS[0] : "oklch(0.78 0.2 145)",
                  }}
                >
                  ₹{formatINR(entry.balance)}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-3 rounded-2xl overflow-hidden"
            style={{
              background: "oklch(0.15 0.022 160)",
              border: "1px solid oklch(0.82 0.15 85 / 0.15)",
            }}
            data-ocid="leaderboard.table"
          >
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: "1px solid oklch(0.28 0.025 160)" }}
            >
              {["Rank", "Player", "Earned"].map((h) => (
                <span
                  key={h}
                  className="text-xs font-bold tracking-widest uppercase"
                  style={{ color: "oklch(0.68 0.03 155)" }}
                >
                  {h}
                </span>
              ))}
            </div>
            {rest.map((entry, i) => (
              <div
                key={entry.rank}
                data-ocid={`leaderboard.row.${i + 1}`}
                className="flex items-center justify-between px-5 py-3 transition-colors"
                style={{
                  borderBottom:
                    i < rest.length - 1
                      ? "1px solid oklch(0.22 0.018 160)"
                      : "none",
                  background:
                    i % 2 === 0 ? "transparent" : "oklch(0.17 0.022 160 / 0.5)",
                }}
              >
                <div className="w-8 flex justify-center">
                  <RankBadge rank={entry.rank} />
                </div>
                <div className="flex-1 flex items-center gap-2 px-3">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback
                      style={{
                        background: "oklch(0.22 0.018 160)",
                        color: "oklch(0.68 0.03 155)",
                        fontSize: "0.6rem",
                        fontWeight: 700,
                      }}
                    >
                      {entry.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span
                    className="text-sm font-medium"
                    style={{ color: "oklch(0.85 0.012 150)" }}
                  >
                    {entry.name}
                  </span>
                </div>
                <span
                  className="text-sm font-bold"
                  style={{ color: "oklch(0.78 0.2 145)" }}
                >
                  ₹{formatINR(entry.balance)}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

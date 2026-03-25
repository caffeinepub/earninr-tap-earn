import { Github, Heart, Instagram, Twitter } from "lucide-react";

const SOCIAL_LINKS = [
  { Icon: Twitter, label: "Twitter" },
  { Icon: Github, label: "GitHub" },
  { Icon: Instagram, label: "Instagram" },
];

const FOOTER_LINKS = [
  "About",
  "Privacy Policy",
  "Terms of Service",
  "Contact Us",
];
const EARN_LINKS = [
  "Daily Bonus",
  "Referral Program",
  "Achievements",
  "Leaderboard",
];

export default function Footer() {
  const year = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer
      id="footer"
      className="py-12 px-4 mt-8"
      style={{
        background: "oklch(0.10 0.012 160)",
        borderTop: "1px solid oklch(0.82 0.15 85 / 0.12)",
      }}
    >
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center font-black text-base"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.82 0.15 85), oklch(0.72 0.18 80))",
                  boxShadow: "0 0 12px oklch(0.82 0.15 85 / 0.4)",
                  color: "oklch(0.12 0.015 160)",
                }}
              >
                ₹
              </div>
              <span
                className="font-black text-lg"
                style={{
                  background:
                    "linear-gradient(90deg, oklch(0.92 0.12 82), oklch(0.82 0.15 85))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Tap2Rupee
              </span>
            </div>
            <p className="text-sm" style={{ color: "oklch(0.55 0.025 155)" }}>
              India's most exciting tap-to-earn platform. Build wealth one rupee
              at a time.
            </p>
            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.map(({ Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
                  style={{
                    background: "oklch(0.16 0.022 160)",
                    border: "1px solid oklch(0.28 0.025 160)",
                    color: "oklch(0.55 0.025 155)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor =
                      "oklch(0.82 0.15 85 / 0.4)";
                    (e.currentTarget as HTMLElement).style.color =
                      "oklch(0.82 0.15 85)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor =
                      "oklch(0.28 0.025 160)";
                    (e.currentTarget as HTMLElement).style.color =
                      "oklch(0.55 0.025 155)";
                  }}
                >
                  <Icon size={14} />
                </button>
              ))}
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-col gap-3">
            <h4
              className="text-xs font-bold tracking-widest uppercase mb-2"
              style={{ color: "oklch(0.82 0.15 85)" }}
            >
              Links
            </h4>
            {FOOTER_LINKS.map((link) => (
              <button
                key={link}
                type="button"
                className="text-left text-sm transition-colors"
                style={{ color: "oklch(0.55 0.025 155)" }}
                onMouseEnter={(e) => {
                  (e.target as HTMLElement).style.color = "oklch(0.82 0.15 85)";
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLElement).style.color =
                    "oklch(0.55 0.025 155)";
                }}
              >
                {link}
              </button>
            ))}
          </div>

          {/* Earn more */}
          <div className="flex flex-col gap-3">
            <h4
              className="text-xs font-bold tracking-widest uppercase mb-2"
              style={{ color: "oklch(0.82 0.15 85)" }}
            >
              Earn More
            </h4>
            {EARN_LINKS.map((link) => (
              <button
                key={link}
                type="button"
                className="text-left text-sm transition-colors"
                style={{ color: "oklch(0.55 0.025 155)" }}
                onMouseEnter={(e) => {
                  (e.target as HTMLElement).style.color = "oklch(0.78 0.2 145)";
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLElement).style.color =
                    "oklch(0.55 0.025 155)";
                }}
              >
                {link}
              </button>
            ))}
          </div>
        </div>

        <div
          className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{
            borderTop: "1px solid oklch(0.22 0.018 160)",
            color: "oklch(0.45 0.02 155)",
          }}
        >
          <span>© {year} Tap2Rupee. All rights reserved.</span>
          <span className="flex items-center gap-1">
            Built with{" "}
            <Heart
              size={12}
              className="mx-1"
              style={{ color: "oklch(0.65 0.22 15)" }}
            />{" "}
            using{" "}
            <a
              href={utmLink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition-colors"
              style={{ color: "oklch(0.68 0.03 155)" }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.color = "oklch(0.82 0.15 85)";
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.color = "oklch(0.68 0.03 155)";
              }}
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

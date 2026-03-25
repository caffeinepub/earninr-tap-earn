import { Bell, Menu, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface NavbarProps {
  balance: number;
}

const navLinks = ["HOME", "FEATURES", "UPGRADES", "LEADERBOARD", "SUPPORT"];

export default function Navbar({ balance }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const { login, clear, loginStatus, loginError, identity } =
    useInternetIdentity();
  // identity is set both after a fresh login AND after page reload with saved session
  const isLoggedIn = !!identity && !identity.getPrincipal().isAnonymous();
  const prevStatusRef = useRef<string>(loginStatus);
  const cancelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = loginStatus;

    if (loginStatus === "success" && prev === "logging-in") {
      toast.success("Logged in successfully");
      setShowCancel(false);
      if (cancelTimerRef.current) clearTimeout(cancelTimerRef.current);
    }

    if (loginStatus === "loginError" && prev !== "loginError") {
      toast.error(loginError?.message || "Login failed. Please try again.");
      setShowCancel(false);
      if (cancelTimerRef.current) clearTimeout(cancelTimerRef.current);
    }

    if (loginStatus === "logging-in") {
      cancelTimerRef.current = setTimeout(() => setShowCancel(true), 5000);
    } else {
      setShowCancel(false);
      if (cancelTimerRef.current) {
        clearTimeout(cancelTimerRef.current);
        cancelTimerRef.current = null;
      }
    }
  }, [loginStatus, loginError]);

  useEffect(() => {
    return () => {
      if (cancelTimerRef.current) clearTimeout(cancelTimerRef.current);
    };
  }, []);

  const handleCancel = () => {
    clear();
    setShowCancel(false);
    toast.info("Login cancelled.");
  };

  const formatBalance = (b: number) =>
    new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2 }).format(b);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const sectionIds: Record<string, string> = {
    HOME: "hero",
    FEATURES: "mining",
    UPGRADES: "upgrades",
    LEADERBOARD: "leaderboard",
    SUPPORT: "footer",
  };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: "oklch(0.12 0.018 158 / 0.95)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid oklch(0.82 0.15 85 / 0.12)",
        boxShadow: "0 2px 24px oklch(0 0 0 / 0.5)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">
          <div className="flex items-center gap-3 flex-shrink-0">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-black"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.82 0.15 85), oklch(0.72 0.18 80))",
                boxShadow: "0 0 16px oklch(0.82 0.15 85 / 0.5)",
                color: "oklch(0.12 0.015 160)",
              }}
            >
              ₹
            </div>
            <span
              className="font-black text-xl tracking-tight hidden sm:block"
              style={{
                background:
                  "linear-gradient(90deg, oklch(0.92 0.12 82), oklch(0.82 0.15 85), oklch(0.78 0.2 145))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Tap2Rupee
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link}
                type="button"
                data-ocid={`nav.${link.toLowerCase()}.link`}
                onClick={() => scrollTo(sectionIds[link])}
                className="text-xs font-bold tracking-widest transition-colors cursor-pointer"
                style={{ color: "oklch(0.68 0.03 155)" }}
                onMouseEnter={(e) => {
                  (e.target as HTMLElement).style.color = "oklch(0.82 0.15 85)";
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLElement).style.color =
                    "oklch(0.68 0.03 155)";
                }}
              >
                {link}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div
              data-ocid="nav.balance.panel"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold"
              style={{
                background: "oklch(0.16 0.022 160)",
                border: "1px solid oklch(0.82 0.15 85 / 0.3)",
                boxShadow: "0 0 12px oklch(0.82 0.15 85 / 0.15)",
                color: "oklch(0.82 0.15 85)",
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  background: "oklch(0.78 0.2 145)",
                  boxShadow: "0 0 6px oklch(0.78 0.2 145)",
                  animation: "tapPulse 2s infinite",
                }}
              />
              Live: ₹{formatBalance(balance)}
            </div>

            {isLoggedIn ? (
              <button
                type="button"
                data-ocid="nav.profile.button"
                onClick={clear}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all"
                style={{
                  background: "oklch(0.16 0.022 160)",
                  border: "1px solid oklch(0.78 0.2 145 / 0.3)",
                  color: "oklch(0.78 0.2 145)",
                }}
              >
                <User size={14} />
                <span className="hidden sm:inline">
                  {identity!.getPrincipal().toString().slice(0, 8)}...
                </span>
              </button>
            ) : loginStatus === "logging-in" ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-ocid="nav.login.button"
                  disabled
                  className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold"
                  style={{
                    background: "oklch(0.65 0.1 85)",
                    color: "oklch(0.12 0.015 160)",
                    opacity: 0.8,
                    cursor: "not-allowed",
                  }}
                >
                  <span
                    className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin"
                    style={{
                      borderColor: "oklch(0.12 0.015 160)",
                      borderTopColor: "transparent",
                    }}
                  />
                  Connecting...
                </button>
                {showCancel && (
                  <button
                    type="button"
                    data-ocid="nav.login.cancel_button"
                    onClick={handleCancel}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all"
                    style={{
                      background: "oklch(0.16 0.022 160)",
                      border: "1px solid oklch(0.55 0.15 25 / 0.5)",
                      color: "oklch(0.72 0.12 25)",
                    }}
                  >
                    <X size={12} />
                    Cancel
                  </button>
                )}
              </div>
            ) : loginStatus === "initializing" ? (
              <button
                type="button"
                disabled
                className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold"
                style={{
                  background: "oklch(0.16 0.022 160)",
                  color: "oklch(0.50 0.03 155)",
                  cursor: "not-allowed",
                }}
              >
                <span
                  className="w-3 h-3 rounded-full border-2 border-t-transparent animate-spin"
                  style={{
                    borderColor: "oklch(0.50 0.03 155)",
                    borderTopColor: "transparent",
                  }}
                />
                Loading...
              </button>
            ) : (
              <button
                type="button"
                data-ocid="nav.login.button"
                onClick={login}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.82 0.15 85), oklch(0.72 0.18 80))",
                  color: "oklch(0.12 0.015 160)",
                  boxShadow: "0 0 12px oklch(0.82 0.15 85 / 0.3)",
                }}
              >
                Login
              </button>
            )}

            <button
              type="button"
              data-ocid="nav.notifications.button"
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{
                background: "oklch(0.16 0.022 160)",
                border: "1px solid oklch(0.28 0.025 160)",
                color: "oklch(0.68 0.03 155)",
              }}
            >
              <Bell size={14} />
            </button>

            <button
              type="button"
              className="md:hidden w-8 h-8 rounded-full flex items-center justify-center"
              style={{
                background: "oklch(0.16 0.022 160)",
                border: "1px solid oklch(0.28 0.025 160)",
                color: "oklch(0.68 0.03 155)",
              }}
              onClick={() => setMenuOpen(!menuOpen)}
              data-ocid="nav.mobile_menu.toggle"
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            className="md:hidden pb-4 flex flex-col gap-2"
            style={{ borderTop: "1px solid oklch(0.82 0.15 85 / 0.1)" }}
          >
            {navLinks.map((link) => (
              <button
                key={link}
                type="button"
                data-ocid={`nav.mobile.${link.toLowerCase()}.link`}
                onClick={() => scrollTo(sectionIds[link])}
                className="text-left px-4 py-3 text-xs font-bold tracking-widest transition-colors"
                style={{ color: "oklch(0.68 0.03 155)" }}
              >
                {link}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

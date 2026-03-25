import { Toaster } from "@/components/ui/sonner";
import AutoMiningCard from "./components/AutoMiningCard";
import Footer from "./components/Footer";
import HeroSection from "./components/HeroSection";
import LeaderboardSection from "./components/LeaderboardSection";
import Navbar from "./components/Navbar";
import UpgradesSection from "./components/UpgradesSection";
import WithdrawalSection from "./components/WithdrawalSection";
import { useGetProfile } from "./hooks/useQueries";

export default function App() {
  const { data: profile } = useGetProfile();
  const balance = profile ? Number(profile.balance) / 1_000_000 : 4.13;

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "radial-gradient(ellipse at top, oklch(0.17 0.025 155) 0%, oklch(0.10 0.012 160) 60%, oklch(0.08 0.008 165) 100%)",
      }}
    >
      <Toaster />
      <Navbar balance={balance} />
      <main>
        <HeroSection profile={profile} />
        <AutoMiningCard profile={profile} />
        <UpgradesSection profile={profile} />
        <WithdrawalSection profile={profile} />
        <LeaderboardSection />
      </main>
      <Footer />
    </div>
  );
}

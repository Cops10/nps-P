import Link from "next/link";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { Button } from "@/components/ui/Button";
import { HeroSection } from "@/components/landing/HeroSection";

export default function LandingPage() {
  return (
    <GuestGuard>
      <HeroSection />
    </GuestGuard>
  );
}

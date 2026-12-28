import { HeroSection } from "@/components/HeroSection";
import { DiagnosticShowcase } from "@/components/DiagnosticShowcase";
import { DoctorAndPrep } from "@/components/DoctorAndPrep";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <DiagnosticShowcase />
      <DoctorAndPrep />
    </>
  );
}
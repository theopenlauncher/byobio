import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeatureGrid from "@/components/FeatureGrid";
import PreviewMockup from "@/components/PreviewMockup";
import Footer from "@/components/Footer";
import CTASection from "@/components/CTASection";

export default function Home() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <FeatureGrid />
      <PreviewMockup />
      <CTASection />
      <Footer />
    </>
  );
}

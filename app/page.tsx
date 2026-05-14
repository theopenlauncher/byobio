import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LandingContent from "@/components/LandingContent";
import FeaturedSection from "@/components/FeaturedSection";
import WaitlistSection from "@/components/WaitlistSection";

export default function Home() {
  return (
    <>
      <Navbar />
      <LandingContent />
      <FeaturedSection />
      <WaitlistSection />
      <Footer />
    </>
  );
}

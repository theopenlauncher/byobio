import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DocsContent from "@/components/DocsContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentation — BYObio",
  description: "Everything you need to know about setting up and using BYObio.",
};

export default function DocsPage() {
  return (
    <>
      <Navbar />
      <DocsContent />
      <Footer />
    </>
  );
}

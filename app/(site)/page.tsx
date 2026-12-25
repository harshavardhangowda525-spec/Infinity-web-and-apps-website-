import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Automate } from "@/components/home/Automate";
import { ComingSoon } from "@/components/home/ComingSoon";
import { Compare } from "@/components/home/Compare";
import { Contact } from "@/components/home/Contact";
import { Founder } from "@/components/home/Founder";
import { Make } from "@/components/home/Make";
import { Offer } from "@/components/home/Offer";
import { Questions } from "@/components/home/Questions";
import { Steps } from "@/components/home/Steps";
import { Voices } from "@/components/home/Voices";
import { Work } from "@/components/home/Work";
import { PageScene } from "@/components/PageScene";
import { BusinessData, SiteData } from "@/components/StructuredData";

/** The rest comes from the layout, which describes the site as a whole. */
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <div className="home">
      <SiteData />
      <BusinessData />
      <PageScene />
      <Hero />
      <Make />
      <Compare />
      <Offer />
      <Steps />
      <Founder />
      <Automate />
      <Work />
      <Voices />
      <ComingSoon />
      <Questions />
      <Contact />
    </div>
  );
}

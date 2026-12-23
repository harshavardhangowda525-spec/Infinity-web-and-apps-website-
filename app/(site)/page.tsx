import { Hero } from "@/components/Hero";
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

export default function Home() {
  return (
    <div className="home">
      <PageScene />
      <Hero />
      <Make />
      <Compare />
      <Offer />
      <Steps />
      <Founder />
      <Work />
      <Voices />
      <Questions />
      <Contact />
    </div>
  );
}

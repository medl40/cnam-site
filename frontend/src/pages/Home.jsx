import { Hero } from "@/components/Hero";
import { InfoMarquee } from "@/components/InfoMarquee";
import { Audiences } from "@/components/Audiences";
import { DirectorWord } from "@/components/DirectorWord";
import { NewsSection } from "@/components/NewsSection";
import { Announcements } from "@/components/Announcements";
import { Faq } from "@/components/Faq";
import { Contact } from "@/components/Contact";

export default function Home() {
  return (
    <main data-testid="home-page">
      <Hero />
      <InfoMarquee />
      <Audiences />
      <DirectorWord />
      <NewsSection />
      <Announcements />
      <Faq />
      <Contact />
    </main>
  );
}

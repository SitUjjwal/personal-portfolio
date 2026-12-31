import { AboutSection } from "@/components/sections/about-section";
import { PointerGlow } from "@/components/shared/pointer-glow";
import { SkillsMarquee } from "@/components/shared/effects";
import { skillGroups } from "@/data/portfolio";
import { ContactSection } from "@/components/sections/contact-section";
import { HeroSection } from "@/components/sections/hero-section";
import { MediaSections } from "@/components/sections/media-sections";
import { ProjectsSection } from "@/components/sections/projects-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { getSiteContent } from "@/lib/site-content/store";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const content = getSiteContent();

  return (
    <>
      <PointerGlow />
      <HeroSection content={content} />
      <SkillsMarquee items={skillGroups.flatMap((g) => g.skills)} />
      <AboutSection content={content} />
      <ProjectsSection />
      <SkillsSection />
      <MediaSections />
      <ContactSection content={content} />
    </>
  );
}

import type { Metadata } from "next";
import { HeroAbout } from "@/lib/components/HeroAbout";
import { ProjectsShowcase } from "@/lib/components/ProjectsShowcase";
import { CareerTimeline } from "@/lib/components/CareerTimeline";
import { StackPanel } from "@/lib/components/StackPanel";
import { Terminal } from "@/lib/components/Terminal";
import { Thanks } from "@/lib/components/Thanks";

export const metadata: Metadata = {
  title: { absolute: "Mohammed Arshad — Frontend-Focused Full Stack Developer" },
  description:
    "Frontend-Focused Full Stack Developer specializing in building modern, responsive, and user-friendly web applications.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <HeroAbout />
      <StackPanel background="var(--card-orange)">
        <ProjectsShowcase />
      </StackPanel>
      <StackPanel>
        <CareerTimeline />
      </StackPanel>
      <StackPanel>
        <Terminal />
      </StackPanel>
      <StackPanel>
        <Thanks />
      </StackPanel>
    </>
  );
}


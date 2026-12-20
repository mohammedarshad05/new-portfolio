export type Project = {
  id: number;
  title: string;
  description: string;
  longDescription: string;
  tech: string[];
  live: string;
  github: string | null;
  image: string;
  gif?: string;
  featured: boolean;
};

export const projects: Project[] = [
  {
    id: 1,
    title: "NOOR-E-KHAAK",
    description:
      "Handcrafted Ayurvedic skincare brand website highlighting natural formulations, herbal wellness, and radiant beauty.",
    longDescription:
      "Modern, responsive web application designed and built for NOOR-E-KHAAK. Features elegant typography, smooth scrolling interactions, product storytelling highlighting pure Ayurvedic ingredients (Multani Mitti, Kasturi Manjal, and Red Sandalwood), and direct communication channels.",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    live: "https://noor-e-khaak.vercel.app/",
    github: null,
    image: "/noor-e-khaak.webp",
    gif: "/gif/new-gif.gif",
    featured: true,
  },
];

export const skills = [
  { name: "React", icon: "⚛️" },
  { name: "Next.js 16", icon: "⬛" },
  { name: "TypeScript", icon: "🔷" },
  { name: "Tailwind CSS", icon: "🌊" },
  { name: "PHP 8", icon: "🐘" },
  { name: "Symfony 8", icon: "🎼" },
  { name: "PostgreSQL", icon: "🗄️" },
  { name: "Doctrine DBAL", icon: "⚙️" },
  { name: "WordPress", icon: "🌐" },
  { name: "ACF Pro", icon: "🧩" },
  { name: "GSAP & Motion", icon: "✨" },
  { name: "Supabase", icon: "⚡" },
];

export const toolbox = [
  { label: "Next.js + Symfony Full-Stack", icon: "🧠" },
  { label: "PostgreSQL Indexing & pg_trgm", icon: "🗄️" },
  { label: "Batch ETL & N+1 Elimination", icon: "⚡" },
  { label: "WordPress + ACF Pro CMS", icon: "⚙️" },
  { label: "Figma-to-Code & GSAP Motion", icon: "✨" },
  { label: "Cloudflare + Gemini AI Bots", icon: "🤖" },
];

export const social = {
  github: "https://github.com/mohammedarshad05",
  linkedin: "https://linkedin.com/in/mohammad-arshad-a5202a33b",
  twitter: "",
  email: "arshff005@gmail.com",
  resume: "",
};

export const INCLUDE = [
  "frontend",
  "front-end",
  "front end",
  "full stack",
  "full-stack",
  "fullstack",
  "software developer",
  "software engineer",
  "web developer",
  "ui engineer",
  "react",
  "next.js",
  "nextjs",
  "typescript",
  "javascript",
  "php",
  "symfony",
  "wordpress",
  "vue",
  "svelte",
];

export const INCLUDE_TAGS = [
  "frontend",
  "front-end",
  "front end",
  "full stack",
  "full-stack",
  "fullstack",
  "react",
  "next.js",
  "nextjs",
  "typescript",
  "php",
  "symfony",
  "postgresql",
  "wordpress",
  "vue",
  "svelte",
];

export const EXCLUDE_TITLE = [
  "backend",
  "back-end",
  "devops",
  "intern",
  "internship",
  "unpaid",
  "principal",
  "staff engineer",
  "director",
  "vp of",
  "head of",
  "data engineer",
  "data scientist",
  "machine learning",
  "qa ",
  "test engineer",
  "assistant",
  "designer",
  "manager",
  "sales",
  "support",
  "marketing",
  "solutions architect",
  ".net",
  "ruby",
  "rails",
  "python",
  "golang",
  "java ",
  "c++",
  "shopify",
  "ai engineer",
  "ai agent",
  "react native",
  "android",
  "ios",
  "mobile",
];

const OPEN_REGION_RE =
  /worldwide|anywhere|global|international|any ?location|all countries|remote\s*[-–—(]*\s*(anywhere|global|worldwide|india)|\bindia\b|\bbengaluru\b|\bbangalore\b|\bhyderabad\b|\bmumbai\b|\bpune\b|\bdelhi\b|\bchennai\b|\bapac\b|\bemea\b/i;

const RESTRICTED_REGION_RE =
  /\b(usa?|united states|u\.s\.a?\.?|north america|americas|canada|uk|united kingdom|great britain|england|europe|eu|germany|france|spain|italy|poland|netherlands|ireland|portugal|sweden|norway|denmark|finland|switzerland|austria|belgium|philippines|brazil|latam|latin america|argentina|mexico|colombia|chile|australia|new zealand|japan|china|korea|taiwan|israel|turkey|dubai|uae|singapore)\b|\bonly\b/i;

const VISA_POSITIVE_RE =
  /\bvisa\s*(sponsor(ship|ed|ing)?|support)\b|\bsponsor(ing|s|ship)?\s*(visa|relocation|work\s*permit)\b|\brelocation\s*(assist(ance)?|package|support|provided|offered)\b|\bwilling\s*to\s*(relocate|sponsor)\b/i;

const VISA_NEGATIVE_RE =
  /\bno\s*visa|\bwithout\s*visa|\bnot\s*sponsor|\bunable\s*to\s*sponsor|\bcannot\s*sponsor|\bcan'?t\s*sponsor|\bno\s*sponsorship|\bmust\s*be\s*(authorized|eligible)\s*to\s*work\s*in|\bus\s*citizen|\bgreen\s*card|\bwork\s*authorization\s*(required|in)\b/i;

/**
 * Checks whether a job is eligible for an India-based candidate:
 * open worldwide/India/EMEA/APAC, OR explicitly mentions visa sponsorship / relocation support.
 */
export function isLocationEligible(job: {
  location?: string | null;
  description?: string | null;
}): boolean {
  const loc = (job.location ?? "").trim();
  const desc = job.description ?? "";
  const combined = `${loc}\n${desc}`;

  const noVisaExplicit = VISA_NEGATIVE_RE.test(combined);
  if (noVisaExplicit && RESTRICTED_REGION_RE.test(loc) && !OPEN_REGION_RE.test(loc)) {
    return false;
  }

  const offersVisa = VISA_POSITIVE_RE.test(combined) && !noVisaExplicit;
  if (offersVisa) return true;

  if (!loc) return true;
  if (OPEN_REGION_RE.test(loc)) return true;
  if (RESTRICTED_REGION_RE.test(loc)) return false;

  return true;
}

export function isCandidate(job: {
  title: string;
  tags?: string[];
  remote?: boolean;
  location?: string;
  description?: string;
}) {
  const title = job.title.toLowerCase();
  const tags = (job.tags ?? []).map((t) => t.toLowerCase());

  if (EXCLUDE_TITLE.some((k) => title.includes(k))) return false;
  if (/\blead(er)?\b/.test(title)) return false;
  if (!isLocationEligible(job)) return false;

  if (INCLUDE.some((k) => title.includes(k))) return true;
  return tags.some((t) => INCLUDE_TAGS.some((k) => t.includes(k)));
}

export const SCORE_THRESHOLD = 60;

export const PROFILE = `Candidate: Mohammed Arshad, Full-Stack Software Developer based in India (Software Developer at ORO MEDIA LAB, 2025–Present).
- Availability: Open to remote (India / Worldwide / Anywhere) OR international relocation with visa sponsorship.
- Core Stack: React.js, Next.js 16 (App Router), TypeScript, Tailwind CSS, PHP 8, Symfony 8 (Doctrine ORM & DBAL), PostgreSQL (Neon / Supabase), MySQL, WordPress (ACF Pro), REST APIs, GSAP & Motion.
- High-Impact Proof Points (only highlight what fits each role):
  * System Design & Database Optimization: Normalized 6-entity PostgreSQL schemas, multi-row Doctrine DBAL batch ETL (scaled 33,688 models / 100k variants), N+1 elimination (37 -> 1 query), composite-indexed cursor pagination, and pg_trgm GIN search (~7ms via EXPLAIN ANALYZE) on his Resell platform.
  * Production Client Engineering (ORO MEDIA LAB): Responsive Figma-to-code UIs, GSAP/Motion interactions, and WordPress + ACF Pro architectures.
  * Serverless AI & Automation: Built his own AI Job Discovery & Telegram Monitor on Cloudflare Pages Functions + Supabase (RLS) + Google Gemini + Telegram webhooks.`;

export const REQUIRE_CONTACT_EMAIL = false;

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi;
const NOT_A_CONTACT =
  /^(no-?reply|do-?not-?reply|donotreply|privacy|abuse|unsubscribe)@|@(example\.|sentry\.)|\.(png|jpe?g|gif|svg|webp|css|js)$/i;

export function extractEmail(text?: string | null): string | null {
  if (!text) return null;
  for (const m of text.match(EMAIL_RE) ?? []) {
    if (!NOT_A_CONTACT.test(m)) return m;
  }
  return null;
}

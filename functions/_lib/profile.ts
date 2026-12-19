export const INCLUDE = [
  "frontend",
  "front-end",
  "front end",
  "full stack",
  "full-stack",
  "react",
  "next.js",
  "nextjs",
  "vue",
  "svelte",
  "typescript",
  "javascript",
  "ui engineer",
  "web developer",
  "wordpress",
];

export const INCLUDE_TAGS = [
  "frontend",
  "front-end",
  "front end",
  "full stack",
  "full-stack",
  "react",
  "next.js",
  "nextjs",
  "vue",
  "svelte",
  "wordpress",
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

export function isCandidate(job: {
  title: string;
  tags?: string[];
  remote?: boolean;
  location?: string;
}) {
  const title = job.title.toLowerCase();
  const tags = (job.tags ?? []).map((t) => t.toLowerCase());

  if (EXCLUDE_TITLE.some((k) => title.includes(k))) return false;
  if (/\blead(er)?\b/.test(title)) return false;

  if (INCLUDE.some((k) => title.includes(k))) return true;
  return tags.some((t) => INCLUDE_TAGS.some((k) => t.includes(k)));
}

export const SCORE_THRESHOLD = 60;

export const PROFILE = `Candidate: Mohammed Arshad, frontend-focused full stack software developer.
- Level: early-to-mid developer.
- Core stack: React.js, Next.js, TypeScript, JavaScript, HTML, CSS, Tailwind CSS, PHP, WordPress (ACF Pro), Symfony, REST APIs, databases, GSAP.
- Focus: Building modern, responsive, and user-friendly web applications, converting Figma designs to code, modular CMS/web components, and clean maintainable code.`;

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

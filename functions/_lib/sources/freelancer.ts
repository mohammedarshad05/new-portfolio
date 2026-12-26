import { getJson, stripHtml, type RawJob, type Source } from "./types";

type FreelancerProject = {
  id: number;
  title?: string;
  status?: string;
  seo_url?: string;
  description?: string;
  preview_description?: string;
  deleted?: boolean;
  nonpublic?: boolean;
  local?: boolean;
  type?: string;
  submitdate?: number;
  time_submitted?: number;
  currency?: { code?: string; sign?: string; country?: string };
  budget?: { minimum?: number | null; maximum?: number | null };
  bid_stats?: { bid_count?: number | null };
};

type FreelancerRes = {
  status?: string;
  result?: { projects?: FreelancerProject[] };
};

const QUERIES = [
  "react OR nextjs OR typescript",
  "wordpress OR woocommerce",
  "php OR symfony",
  "frontend OR landing page",
];
const MAX_BIDS = 120;

function isMicroBudget(p: FreelancerProject): boolean {
  if (p.type === "hourly") return false;
  const max = p.budget?.maximum;
  if (max == null || max <= 0) return false;
  const code = (p.currency?.code ?? "USD").toUpperCase();
  return code === "INR" ? max < 4000 : max < 50;
}

function formatBudget(p: FreelancerProject): string {
  const sign = p.currency?.sign ?? "$";
  const min = p.budget?.minimum;
  const max = p.budget?.maximum;
  const rateSuffix = p.type === "hourly" ? "/hr" : "";
  const typeLabel = p.type === "hourly" ? "Hourly" : "Fixed";

  let range = typeLabel;
  if (min != null && max != null && max > 0) {
    range = `${sign}${Math.round(min).toLocaleString("en-US")}–${sign}${Math.round(max).toLocaleString("en-US")}${rateSuffix} · ${typeLabel}`;
  } else if (max != null && max > 0) {
    range = `Up to ${sign}${Math.round(max).toLocaleString("en-US")}${rateSuffix} · ${typeLabel}`;
  }

  const bids = p.bid_stats?.bid_count;
  return typeof bids === "number" ? `${range} · ${bids} bids` : range;
}

export const freelancer: Source = {
  name: "freelancer",
  async fetch() {
    const results = await Promise.allSettled(
      QUERIES.map((q) =>
        getJson<FreelancerRes>(
          `https://www.freelancer.com/api/projects/0.1/projects/active/?query=${encodeURIComponent(q)}&languages[]=en&limit=25&full_description=true`,
        ),
      ),
    );

    const out: RawJob[] = [];
    const seen = new Set<number>();
    let failed = 0;

    for (const r of results) {
      if (r.status === "rejected") {
        failed++;
        continue;
      }
      for (const p of r.value.result?.projects ?? []) {
        if (!p.id || seen.has(p.id)) continue;
        seen.add(p.id);

        if (p.deleted || p.nonpublic || p.local || !p.title || !p.seo_url) continue;
        const bids = p.bid_stats?.bid_count;
        if (typeof bids === "number" && bids > MAX_BIDS) continue;
        if (isMicroBudget(p)) continue;

        const ts = p.submitdate ?? p.time_submitted;
        const country = p.currency?.country ? ` (${p.currency.country})` : "";

        out.push({
          source: "freelancer",
          external_id: String(p.id),
          url: `https://www.freelancer.com/projects/${p.seo_url}`,
          title: p.title,
          company: `Freelancer Client${country}`,
          location: "Worldwide Remote",
          remote: true,
          kind: "freelance",
          budget: formatBudget(p),
          description: stripHtml(p.description ?? p.preview_description ?? ""),
          tags: ["freelance", "contract"],
          posted_at: ts ? new Date(ts * 1000).toISOString() : undefined,
        });
      }
    }

    if (failed === QUERIES.length) throw new Error("all freelancer queries failed");
    return out;
  },
};

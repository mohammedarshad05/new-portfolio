import { getJson, stripHtml, type Source } from "./types";

type Item = {
  title: string;
  company_name?: string;
  url: string;
  remote?: boolean;
  tags?: string[];
  location?: string;
  description?: string;
  created_at?: number;
};

export const arbeitnow: Source = {
  name: "arbeitnow",
  async fetch() {
    const data = await getJson<{ data: Item[] }>(
      "https://www.arbeitnow.com/api/job-board-api?page=1",
    );
    return data.data
      .filter((j) => j.remote === true)
      .map((j) => ({
        source: "arbeitnow",
        url: j.url,
        title: j.title,
        company: j.company_name,
        location: j.location,
        remote: true,
        description: stripHtml(j.description ?? ""),
        tags: j.tags ?? [],
        posted_at: j.created_at ? new Date(j.created_at * 1000).toISOString() : undefined,
      }));
  },
};

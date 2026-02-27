/**
 * Layer 2 — Sector Signals
 * arxiv API for academic papers + manual funding data.
 */

const ARXIV_BASE = "http://export.arxiv.org/api/query";

const SECTOR_KEYWORDS: Record<string, string[]> = {
  ai: ["artificial intelligence", "machine learning", "deep learning"],
  "ai manufacturing": [
    "AI manufacturing",
    "smart manufacturing",
    "industrial AI",
    "manufacturing automation",
  ],
  robotics: ["robotics", "autonomous systems", "robot learning"],
  fintech: ["financial technology", "digital payment", "blockchain finance"],
  healthtech: ["health technology", "digital health", "medical AI"],
  cleantech: ["clean technology", "renewable energy", "carbon capture"],
  deeptech: ["deep technology", "quantum computing", "advanced materials"],
};

export interface Paper {
  title: string;
  authors: string[];
  summary: string;
  published: string;
  url: string;
}

export async function fetchArxivPapers(
  sector: string,
  country?: string,
  maxResults = 10
): Promise<Paper[]> {
  const keywords = SECTOR_KEYWORDS[sector.toLowerCase()] ?? [sector];
  const queryParts = keywords.map((kw) => `all:"${kw}"`);
  let query = queryParts.join(" OR ");

  if (country) query = `(${query}) AND all:${country}`;

  const params = new URLSearchParams({
    search_query: query,
    start: "0",
    max_results: String(maxResults),
    sortBy: "submittedDate",
    sortOrder: "descending",
  });

  try {
    const resp = await fetch(`${ARXIV_BASE}?${params}`);
    const xml = await resp.text();

    // Simple XML parsing for arxiv entries
    const papers: Paper[] = [];
    const entries = xml.split("<entry>");

    for (let i = 1; i < entries.length; i++) {
      const entry = entries[i];
      const title = extractTag(entry, "title")?.replace(/\n/g, " ").trim() ?? "N/A";
      const summary = extractTag(entry, "summary")?.trim().slice(0, 300) ?? "";
      const published = extractTag(entry, "published")?.slice(0, 10) ?? "N/A";
      const url = extractTag(entry, "id")?.trim() ?? "";

      const authors: string[] = [];
      const authorMatches = entry.matchAll(/<author>[\s\S]*?<name>(.*?)<\/name>/g);
      for (const m of authorMatches) {
        if (authors.length < 5) authors.push(m[1].trim());
      }

      papers.push({ title, authors, summary, published, url });
    }

    return papers;
  } catch {
    return [];
  }
}

function extractTag(xml: string, tag: string): string | null {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return match ? match[1] : null;
}

export interface FundingEntry {
  company_name: string;
  sector: string;
  stage: string;
  amount_usd: number | string;
  date: string;
  investors: string;
  city: string;
  country: string;
}

export async function loadFundingData(
  filepath?: string
): Promise<FundingEntry[]> {
  if (!filepath) return [];
  try {
    const file = Bun.file(filepath);
    return await file.json();
  } catch {
    return [];
  }
}

export function formatSectorSignals(
  papers: Paper[],
  funding: FundingEntry[],
  sector: string
): string {
  const lines: string[] = [`## Sector Signals: ${sector}\n`];

  lines.push("### Recent Academic Research");
  if (papers.length > 0) {
    for (let i = 0; i < Math.min(papers.length, 7); i++) {
      const p = papers[i];
      const authors =
        p.authors.slice(0, 3).join(", ") +
        (p.authors.length > 3 ? " et al." : "");
      lines.push(`${i + 1}. **${p.title}**`);
      lines.push(`   - Authors: ${authors}`);
      lines.push(`   - Published: ${p.published}`);
      lines.push(`   - ${p.summary.slice(0, 200)}...`);
      lines.push("");
    }
  } else {
    lines.push("No recent papers found.\n");
  }

  lines.push("### Recent Funding Activity");
  if (funding.length > 0) {
    for (const f of funding.slice(0, 10)) {
      const amount =
        typeof f.amount_usd === "number"
          ? `$${f.amount_usd.toLocaleString()}`
          : f.amount_usd;
      lines.push(
        `- **${f.company_name}** (${f.stage}): ${amount} — ${f.investors} (${f.date})`
      );
    }
  } else {
    lines.push(
      "No funding data loaded. Add entries to `data/funding.json`.\n"
    );
  }

  return lines.join("\n");
}

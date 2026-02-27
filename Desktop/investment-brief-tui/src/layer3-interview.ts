/**
 * Layer 3 — Founder Interview Data
 * Loads structured interview transcripts from markdown files.
 */

import { existsSync } from "fs";

export async function loadInterview(filepath: string): Promise<string | null> {
  if (!existsSync(filepath)) return null;
  const file = Bun.file(filepath);
  return await file.text();
}

export function formatInterviewContext(content: string): string {
  return `## Founder Interview Data\n\n${content}`;
}

export const INTERVIEW_TEMPLATE = (opts: {
  companyName: string;
  sector: string;
  stage?: string;
  founders?: string;
  location?: string;
  date?: string;
}) => `# Founder Interview: ${opts.companyName}

**Date:** ${opts.date ?? new Date().toISOString().slice(0, 10)}
**Interviewer:** Inha Seo
**Location:** ${opts.location ?? "Bangalore, India"}
**Company:** ${opts.companyName}
**Sector:** ${opts.sector}
**Stage:** ${opts.stage ?? "Seed"}
**Founder(s):** ${opts.founders ?? ""}

---

## 1. Founder Background & Problem Discovery
> Did this founder experience the problem directly?

[Notes here]

## 2. Customer & Revenue Reality
> Are customers actually paying today? Who are they?

[Notes here]

## 3. Business Model & Local Market Fit
> Does the business model work within this country's regulatory and infrastructure constraints?

[Notes here]

## 4. Honest Concerns
> What is the founder genuinely worried about vs. what they say in the deck?

[Notes here]

## 5. Team & Execution

[Notes here]

## 6. Competitive Landscape (Founder's View)

[Notes here]

## 7. Additional Notes

[Notes here]
`;

export async function generateTemplate(opts: {
  companyName: string;
  sector: string;
  stage?: string;
  founders?: string;
  location?: string;
  outputDir?: string;
}): Promise<string> {
  const dir = opts.outputDir ?? "data/interviews";
  const { mkdirSync } = await import("fs");
  mkdirSync(dir, { recursive: true });

  const slug = opts.companyName.toLowerCase().replace(/\s+/g, "_");
  const filepath = `${dir}/${slug}_interview.md`;

  await Bun.write(filepath, INTERVIEW_TEMPLATE(opts));
  return filepath;
}

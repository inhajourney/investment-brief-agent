#!/usr/bin/env bun
/**
 * Investment Brief Generator — TUI
 *
 * Bun + Vercel AI SDK + Claude Code Provider + pi-tui
 *
 * Usage: bun run index.ts
 */

import {
  TUI,
  Text,
  Editor,
  SelectList,
  Loader,
  Markdown,
  ProcessTerminal,
} from "@oh-my-pi/pi-tui";
import { fetchMacroData, formatMacroContext } from "./src/layer1-macro";
import {
  fetchArxivPapers,
  loadFundingData,
  formatSectorSignals,
} from "./src/layer2-sector";
import {
  loadInterview,
  formatInterviewContext,
} from "./src/layer3-interview";
import { generateBrief } from "./src/agent";
import { mkdirSync, writeFileSync } from "fs";

// ─── State ──────────────────────────────────────────────────
interface AppState {
  company: string;
  sector: string;
  market: string;
  stage: string;
  interviewPath: string;
  fundingPath: string;
}

const state: AppState = {
  company: "",
  sector: "",
  market: "",
  stage: "Seed",
  interviewPath: "",
  fundingPath: "",
};

// ─── Steps ──────────────────────────────────────────────────
type Step =
  | "welcome"
  | "company"
  | "sector"
  | "market"
  | "stage"
  | "interview"
  | "confirm"
  | "generating"
  | "result"
  | "error";

let currentStep: Step = "welcome";

// ─── TUI Setup ──────────────────────────────────────────────
const terminal = new ProcessTerminal();
const tui = new TUI(terminal);

const header = new Text();
header.setText(
  "\x1b[1;36m╔══════════════════════════════════════════════════════╗\x1b[0m\n" +
    "\x1b[1;36m║\x1b[0m  \x1b[1;37m📊 Emerging Market Investment Brief Generator\x1b[0m      \x1b[1;36m║\x1b[0m\n" +
    "\x1b[1;36m║\x1b[0m  \x1b[90mVercel AI SDK + Claude Code + pi-tui\x1b[0m              \x1b[1;36m║\x1b[0m\n" +
    "\x1b[1;36m╚══════════════════════════════════════════════════════╝\x1b[0m"
);

const status = new Text();
const output = new Text();
const editor = new Editor();
editor.setMaxHeight(3);
const sectorList = new SelectList<string>();
const stageList = new SelectList<string>();
const loader = new Loader();
const markdownView = new Markdown();

const SECTORS = [
  "AI Manufacturing",
  "Robotics",
  "Fintech",
  "Healthtech",
  "Cleantech",
  "Deeptech",
  "Agritech",
  "Edtech",
  "SaaS",
];

const STAGES = ["Pre-seed", "Seed", "Series A", "Series B", "Growth"];

// ─── Step Renderer ──────────────────────────────────────────
function clearChildren() {
  while (tui.children.length > 0) tui.removeChild(tui.children[0]);
}

function setStep(step: Step) {
  currentStep = step;
  clearChildren();
  tui.addChild(header);
  tui.addChild(status);

  switch (step) {
    case "welcome":
      status.setText("\x1b[90m  Press Enter to start · q to quit\x1b[0m\n");
      output.setText(
        "\n  Generates structured investment briefs combining:\n\n" +
          "  \x1b[36mLayer 1\x1b[0m — Macro data (World Bank API)\n" +
          "  \x1b[36mLayer 2\x1b[0m — Sector signals (arxiv + funding)\n" +
          "  \x1b[36mLayer 3\x1b[0m — Founder interview notes\n\n" +
          "  \x1b[90mEnter →\x1b[0m\n"
      );
      tui.addChild(output);
      break;

    case "company":
      status.setText("\x1b[33m  [1/6] Company Name\x1b[0m\n");
      output.setText("\n  Enter company name:\n");
      tui.addChild(output);
      editor.setText("");
      tui.addChild(editor);
      tui.setFocus(editor);
      break;

    case "sector":
      status.setText("\x1b[33m  [2/6] Sector\x1b[0m\n");
      output.setText("\n  Select sector (↑↓ Enter):\n");
      tui.addChild(output);
      sectorList.setItems(
        SECTORS.map((s) => ({ label: s, value: s, description: "" }))
      );
      tui.addChild(sectorList);
      tui.setFocus(sectorList);
      break;

    case "market":
      status.setText("\x1b[33m  [3/6] Target Market\x1b[0m\n");
      output.setText("\n  Enter target market (e.g. Bangalore, India):\n");
      tui.addChild(output);
      editor.setText("");
      tui.addChild(editor);
      tui.setFocus(editor);
      break;

    case "stage":
      status.setText("\x1b[33m  [4/6] Stage\x1b[0m\n");
      output.setText("\n  Select investment stage (↑↓ Enter):\n");
      tui.addChild(output);
      stageList.setItems(
        STAGES.map((s) => ({ label: s, value: s, description: "" }))
      );
      tui.addChild(stageList);
      tui.setFocus(stageList);
      break;

    case "interview":
      status.setText("\x1b[33m  [5/6] Interview File (optional)\x1b[0m\n");
      output.setText("\n  Path to interview .md (Enter to skip):\n");
      tui.addChild(output);
      editor.setText("");
      tui.addChild(editor);
      tui.setFocus(editor);
      break;

    case "confirm":
      status.setText("\x1b[33m  [6/6] Confirm\x1b[0m\n");
      output.setText(
        `\n  \x1b[1mReady to generate:\x1b[0m\n\n` +
          `  Company:   \x1b[36m${state.company}\x1b[0m\n` +
          `  Sector:    \x1b[36m${state.sector}\x1b[0m\n` +
          `  Market:    \x1b[36m${state.market}\x1b[0m\n` +
          `  Stage:     \x1b[36m${state.stage}\x1b[0m\n` +
          `  Interview: \x1b[36m${state.interviewPath || "(none)"}\x1b[0m\n\n` +
          `  \x1b[90mEnter → generate · Esc → back\x1b[0m\n`
      );
      tui.addChild(output);
      break;

    case "generating":
      status.setText("\x1b[1;33m  ⏳ Generating brief...\x1b[0m\n");
      output.setText("");
      tui.addChild(output);
      tui.addChild(loader);
      runGeneration();
      break;

    case "result":
      status.setText("\x1b[1;32m  ✅ Done!\x1b[0m\n");
      tui.addChild(markdownView);
      output.setText("\n  \x1b[90ms → save · q → quit\x1b[0m\n");
      tui.addChild(output);
      break;

    case "error":
      // output already set before calling setStep("error")
      tui.addChild(output);
      break;
  }

  tui.requestRender();
}

// ─── Generation ─────────────────────────────────────────────
let generatedBrief = "";

async function runGeneration() {
  try {
    const country = state.market.includes(",")
      ? state.market.split(",").pop()!.trim()
      : state.market;

    // Layer 1
    output.setText("  \x1b[36m▸ Fetching macro data...\x1b[0m");
    tui.requestRender();

    let macroContext = "";
    try {
      const data = await fetchMacroData(country);
      macroContext = formatMacroContext(data);
      const n = Object.keys(data.indicators).length;
      output.setText(
        `  \x1b[32m✓ Macro: ${n} indicators\x1b[0m\n  \x1b[36m▸ Fetching sector signals...\x1b[0m`
      );
    } catch {
      output.setText(
        "  \x1b[33m⚠ Macro data unavailable\x1b[0m\n  \x1b[36m▸ Fetching sector signals...\x1b[0m"
      );
    }
    tui.requestRender();

    // Layer 2
    let sectorSignals = "";
    try {
      const papers = await fetchArxivPapers(state.sector, country, 10);
      const funding = await loadFundingData(state.fundingPath || undefined);
      sectorSignals = formatSectorSignals(papers, funding, state.sector);
      output.setText(
        output.lines.join("\n") +
          `\n  \x1b[32m✓ Sector: ${papers.length} papers\x1b[0m`
      );
    } catch {
      output.setText(
        output.lines.join("\n") + "\n  \x1b[33m⚠ Sector data unavailable\x1b[0m"
      );
    }
    tui.requestRender();

    // Layer 3
    let interviewData = "";
    if (state.interviewPath) {
      const raw = await loadInterview(state.interviewPath);
      if (raw) {
        interviewData = formatInterviewContext(raw);
        output.setText(
          output.lines.join("\n") +
            `\n  \x1b[32m✓ Interview loaded\x1b[0m`
        );
        tui.requestRender();
      }
    }

    // Claude generation
    output.setText(
      output.lines.join("\n") +
        "\n\n  \x1b[1;36m▸ Generating with Claude...\x1b[0m"
    );
    tui.requestRender();

    generatedBrief = await generateBrief({
      macroContext,
      sectorSignals,
      interviewData,
      companyName: state.company,
      sector: state.sector,
      market: state.market,
      stage: state.stage,
    });

    tui.removeChild(loader);
    markdownView.setMarkdown(generatedBrief);
    setStep("result");
  } catch (err: any) {
    tui.removeChild(loader);
    status.setText("\x1b[1;31m  ✗ Error\x1b[0m\n");
    output.setText(
      `\n  \x1b[31m${err.message}\x1b[0m\n\n` +
        "  Make sure Claude Code CLI is authenticated:\n" +
        "  \x1b[90mclaude auth login\x1b[0m\n\n" +
        "  \x1b[90mr → retry · q → quit\x1b[0m\n"
    );
    setStep("error");
  }
}

// ─── Save ───────────────────────────────────────────────────
function saveBrief() {
  if (!generatedBrief) return;
  mkdirSync("output", { recursive: true });
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const slug = state.company.toLowerCase().replace(/\s+/g, "_");
  const filepath = `output/${d}_${slug}_brief.md`;
  writeFileSync(filepath, generatedBrief);
  output.setText(
    `\n  \x1b[32m✓ Saved → ${filepath}\x1b[0m\n  \x1b[90mq → quit\x1b[0m\n`
  );
  tui.requestRender();
}

// ─── Global Input ───────────────────────────────────────────
terminal.onInput((data: string) => {
  if (data === "\x03") {
    tui.stop();
    process.exit(0);
  }

  switch (currentStep) {
    case "welcome":
      if (data === "\r" || data === "\n") setStep("company");
      if (data === "q") { tui.stop(); process.exit(0); }
      break;
    case "confirm":
      if (data === "\r" || data === "\n") setStep("generating");
      if (data === "\x1b") setStep("interview");
      break;
    case "result":
      if (data === "q") { tui.stop(); console.log("\n👋\n"); process.exit(0); }
      if (data === "s") saveBrief();
      break;
    case "error":
      if (data === "q") { tui.stop(); process.exit(0); }
      if (data === "r") setStep("generating");
      break;
  }
});

editor.onSubmit = (text: string) => {
  const val = text.trim();
  switch (currentStep) {
    case "company":
      if (val) { state.company = val; setStep("sector"); }
      break;
    case "market":
      if (val) { state.market = val; setStep("stage"); }
      break;
    case "interview":
      state.interviewPath = val;
      setStep("confirm");
      break;
  }
};

sectorList.onSelect = (item) => {
  state.sector = item.value;
  setStep("market");
};

stageList.onSelect = (item) => {
  state.stage = item.value;
  setStep("interview");
};

// ─── Start ──────────────────────────────────────────────────
tui.start();
setStep("welcome");

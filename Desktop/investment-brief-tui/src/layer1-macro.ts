/**
 * Layer 1 — Macro Context
 * Fetches macro economic data for a target country using World Bank API.
 */

const WORLD_BANK_BASE = "https://api.worldbank.org/v2";

const INDICATORS: Record<string, string> = {
  "NY.GDP.MKTP.KD.ZG": "GDP Growth (%)",
  "FP.CPI.TOTL.ZG": "Inflation Rate (%)",
  "FR.INR.LEND": "Lending Interest Rate (%)",
  "PA.NUS.FCRF": "Official Exchange Rate (LCU per USD)",
  "BX.KLT.DINV.CD.WD": "FDI Net Inflows (USD)",
  "NE.EXP.GNFS.ZS": "Exports (% of GDP)",
  "IT.NET.USER.ZS": "Internet Users (% of population)",
};

const COUNTRY_CODES: Record<string, string> = {
  india: "IN",
  vietnam: "VN",
  indonesia: "ID",
  brazil: "BR",
  mexico: "MX",
  nigeria: "NG",
  kenya: "KE",
  thailand: "TH",
  philippines: "PH",
  china: "CN",
  "south korea": "KR",
  japan: "JP",
};

export function getCountryCode(country: string): string {
  const normalized = country.trim().toLowerCase();
  if (normalized.length === 2) return normalized.toUpperCase();
  return COUNTRY_CODES[normalized] ?? normalized.toUpperCase().slice(0, 2);
}

interface DataPoint {
  year: string;
  value: number;
}

async function fetchIndicator(
  countryCode: string,
  indicator: string,
  years = 5
): Promise<DataPoint[]> {
  const currentYear = new Date().getFullYear();
  const url = `${WORLD_BANK_BASE}/country/${countryCode}/indicator/${indicator}?format=json&date=${currentYear - years}:${currentYear}&per_page=10`;

  try {
    const resp = await fetch(url);
    const data = await resp.json();
    if (!Array.isArray(data) || data.length < 2 || !data[1]) return [];

    return data[1]
      .filter((item: any) => item.value !== null)
      .map((item: any) => ({ year: item.date, value: item.value }));
  } catch {
    return [];
  }
}

export interface MacroData {
  country: string;
  countryCode: string;
  indicators: Record<string, DataPoint[]>;
}

export async function fetchMacroData(country: string): Promise<MacroData> {
  const countryCode = getCountryCode(country);

  const entries = await Promise.all(
    Object.entries(INDICATORS).map(async ([code, name]) => {
      const data = await fetchIndicator(countryCode, code);
      return [name, data] as const;
    })
  );

  const indicators: Record<string, DataPoint[]> = {};
  for (const [name, data] of entries) {
    if (data.length > 0) indicators[name] = data;
  }

  return { country, countryCode, indicators };
}

export function formatMacroContext(data: MacroData): string {
  const lines: string[] = [`## Macro Economic Context: ${data.country}\n`];

  for (const [name, series] of Object.entries(data.indicators)) {
    lines.push(`### ${name}`);
    for (const point of series.slice(0, 5)) {
      const val =
        typeof point.value === "number"
          ? point.value.toLocaleString("en-US", { maximumFractionDigits: 2 })
          : point.value;
      lines.push(`- ${point.year}: ${val}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

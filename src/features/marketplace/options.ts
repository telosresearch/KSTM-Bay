/** Fixed choices for the Post a job form. */

/** Where KSTM Bay is live. Each market has its own cities, currency and budget presets. */
export const MARKETS = {
  IN: {
    code: "IN",
    label: "India",
    flag: "🇮🇳",
    currency: "INR",
    dial: "+91",
    cities: [
      "Chennai", "Coimbatore", "Madurai", "Bengaluru", "Mysuru", "Mangaluru", "Kochi", "Thiruvananthapuram",
      "Kozhikode", "Hyderabad", "Visakhapatnam", "Vijayawada", "Puducherry", "Mumbai", "Pune", "Delhi NCR",
    ],
    presets: [
      { label: "Under ₹25k", min: 5000, max: 25000 },
      { label: "₹25k – ₹75k", min: 25000, max: 75000 },
      { label: "₹75k – ₹2L", min: 75000, max: 200000 },
      { label: "₹2L – ₹5L", min: 200000, max: 500000 },
      { label: "₹5L +", min: 500000, max: 1500000 },
    ],
    placeholder: { min: "25000", max: "75000" },
  },
  DE: {
    code: "DE",
    label: "Germany",
    flag: "🇩🇪",
    currency: "EUR",
    dial: "+49",
    cities: ["Berlin", "Hamburg", "München", "Köln", "Frankfurt am Main", "Stuttgart", "Düsseldorf", "Leipzig", "Dortmund", "Nürnberg"],
    presets: [
      { label: "Under 500 €", min: 100, max: 500 },
      { label: "500 – 1.500 €", min: 500, max: 1500 },
      { label: "1.500 – 4.000 €", min: 1500, max: 4000 },
      { label: "4.000 – 10.000 €", min: 4000, max: 10000 },
      { label: "10.000 € +", min: 10000, max: 30000 },
    ],
    placeholder: { min: "500", max: "1500" },
  },
} as const;

export type MarketCode = keyof typeof MARKETS;
export const MARKET_CODES = Object.keys(MARKETS) as MarketCode[];
export type Currency = (typeof MARKETS)[MarketCode]["currency"];

/** Every city in every market. */
export const CITIES = [...MARKETS.IN.cities, ...MARKETS.DE.cities] as [string, ...string[]];

export function marketOfCity(city: string): MarketCode | null {
  return MARKET_CODES.find((m) => (MARKETS[m].cities as readonly string[]).includes(city)) ?? null;
}

export const MOD_TYPES = [
  { id: "wrap", label: "Wrap / PPF", hint: "Colour change, satin, chrome delete" },
  { id: "wheels", label: "Rims & tyres", hint: "Alloys, offsets, tyre upgrades" },
  { id: "bodykit", label: "Body kit", hint: "Lips, skirts, spoilers, diffusers" },
  { id: "lighting", label: "Lighting", hint: "Projectors, DRLs, tail lamps" },
  { id: "interior", label: "Interior", hint: "Seat covers, ambient light, steering" },
  { id: "audio", label: "Audio", hint: "Head unit, speakers, sub" },
  { id: "suspension", label: "Suspension", hint: "Lowering springs, coilovers" },
  { id: "detailing", label: "Detailing", hint: "Ceramic coat, paint correction" },
  { id: "performance", label: "Performance & exhaust", hint: "Exhaust, intake, ECU tune" },
  { id: "ergonomics", label: "Seat & controls", hint: "Seat, clip-ons, rearsets, grips" },
  { id: "livery", label: "Livery & branding", hint: "Fleet colours, logos, signage" },
  { id: "utility", label: "Racks & utility", hint: "Canopy, bed liner, racks, toolboxes" },
  { id: "full", label: "Full build", hint: "Let the shops pitch the whole look" },
] as const;

export type ModTypeId = (typeof MOD_TYPES)[number]["id"];

export const BIDDING_DAYS = [3, 5, 7, 14] as const;

export const MAX_PHOTOS = 6;

/** ₹1,25,000 (Indian digit grouping) or 1.250 € (German style). */
export function formatMoney(n: number, currency: Currency = "INR") {
  if (currency === "EUR") return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  return "₹" + n.toLocaleString("en-IN");
}

/** Budget range of a job in its own market's currency. Jobs saved before markets existed are Indian. */
export function formatBudget(job: { budgetMin: number; budgetMax: number; country?: MarketCode }) {
  const c = MARKETS[job.country ?? "IN"].currency;
  return `${formatMoney(job.budgetMin, c)} – ${formatMoney(job.budgetMax, c)}`;
}

export function modLabel(id: string) {
  return MOD_TYPES.find((m) => m.id === id)?.label ?? id;
}

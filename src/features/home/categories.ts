/**
 * Vehicle categories shown in the homepage scroll hero.
 *
 * Images live in /public/hero/v5. Each vehicle is a cut-out side view facing left.
 * Its wheels are split into thin layers so they can turn while the vehicle drives:
 *
 * - Every layer is a square centred on the point it turns about. x / y are that centre
 *   in % of the image box and d is the square's side in % of the image width.
 * - `spin: true` layers turn; `spin: false` layers (the car's brake calipers) stay put,
 *   exactly as a real caliper does, while the spokes pass in front of them.
 * - `r` is the tyre's rolling radius in % of the image width. The hero turns every
 *   wheel by distance travelled / r, so the tread never slips on the floor.
 *
 * Car: tyre ring (turns about the tyre's own centre, so the sidewall lettering rolls),
 * full rim, fixed caliper, then the spokes on top so they sweep across the caliper.
 * Bike: the rim and spokes turn; the fork, caliper, swingarm and chain sit in `occ`.
 * Truck: the front rim turns; on the rear the hub and the vent holes in the dish turn
 * about their own centres (the dish is seen at an angle), and the chrome lighting stays put.
 *
 * `base` is the body drawn under the wheel layers (with the bike's wheels cut out);
 * `src` is the untouched picture, used for the floor reflection and the light sweep.
 *
 * Renders: KSTM Bay hero renders (silver Sylvia S15, BMW M 1000 R, IVECO X-Way). The
 * BMW and IVECO renders start from maker press images, so their licences are still to confirm.
 */

export type CategoryKey = "car" | "bike" | "truck";

export type Bid = { shop: string; city: string; price: number; days: number; rating: number };
export type Currency = "INR" | "EUR";

/** ₹1,84,000 for India, 18.400 € for Germany. */
export function money(n: number, c: Currency) {
  return c === "EUR" ? new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n) : "₹" + n.toLocaleString("en-IN");
}

export type WheelLayer = { src: string; x: number; y: number; d: number; spin: boolean };
export type Wheel = { r: number; layers: WheelLayer[] };

export type Category = {
  key: CategoryKey;
  label: string;
  noun: string;
  word: string;
  img: { src: string; base?: string; /** cut-out with a solid mask for the light theme */ light?: string; /** light theme: car, shadow and reflection as one white-room plate, drawn with multiply; box = left/top/width/height in % of the image box */ plate?: { src: string; box: [number, number, number, number] }; w: number; h: number; ground: number; occ?: string };
  /** Width relative to the stage's vehicle width (a bike is shorter than a car). */
  scale: number;
  /** Tall vehicles (bike, truck) size against their own stage width so they fill the frame on phones too. */
  tall?: boolean;
  wheels: Wheel[];
  blurb: string;
  filters: string[];
  shops: number;
  job: { id: string; title: string; spec: string; budget: string; city: string; country: "IN" | "DE"; currency: Currency };
  bids: Bid[];
  finished: { title: string; mods: string; price: number; rating: number; owner: string };
};

export const CATEGORIES: Category[] = [
  {
    key: "car",
    label: "Cars",
    noun: "car",
    word: "CARS",
    img: { src: "/hero/v5/car.webp", light: "/hero/v5/car-light.webp", plate: { src: "/hero/v5/car-light-plate.webp", box: [-1.49, -4.0, 104.98, 140.68] }, w: 1800, h: 528, ground: 0.9432 },
    scale: 1,
    wheels: [
      { r: 6.6667, layers: [
        { src: "/hero/v5/car-f-tyre.webp", x: 23.0556, y: 71.5909, d: 13.6667, spin: true },
        { src: "/hero/v5/car-f-rim.webp", x: 23.1111, y: 71.5909, d: 11.5556, spin: true },
        { src: "/hero/v5/car-f-caliper.webp", x: 23.1111, y: 71.5909, d: 11.5556, spin: false },
        { src: "/hero/v5/car-f-spokes.webp", x: 23.1111, y: 71.5909, d: 11.5556, spin: true },
      ] },
      { r: 6.2222, layers: [
        { src: "/hero/v5/car-r-tyre.webp", x: 78.6944, y: 72.7273, d: 12.7778, spin: true },
        { src: "/hero/v5/car-r-rim.webp", x: 78.2222, y: 72.7273, d: 11.3333, spin: true },
        { src: "/hero/v5/car-r-caliper.webp", x: 78.2222, y: 72.7273, d: 11.3333, spin: false },
        { src: "/hero/v5/car-r-spokes.webp", x: 78.2222, y: 72.7273, d: 11.3333, spin: true },
      ] },
    ],
    blurb: "Hatchbacks to sedans, SUVs, 4x4s and EVs.",
    filters: ["Hatch & sedan", "SUV & 4x4", "EV"],
    shops: 412,
    job: { id: "KB-2611", title: "Octavia RS · stealth street build", spec: "Satin black wrap, 19\" alloys, stage-1 tune", budget: "₹1.5L – ₹2L", city: "Kochi", country: "IN", currency: "INR" },
    bids: [
      { shop: "Torque Theory Customs", city: "Edappally", price: 184000, days: 12, rating: 4.8 },
      { shop: "Westside Wraps", city: "Kakkanad", price: 171500, days: 9, rating: 4.7 },
      { shop: "Malabar Motorworks", city: "Aluva", price: 196000, days: 14, rating: 4.9 },
    ],
    finished: { title: "Thar LX · overland build", mods: "Satin wrap · 2\" lift · A/T tyres", price: 179000, rating: 4.9, owner: "Arjun M." },
  },
  {
    key: "bike",
    label: "Bikes",
    noun: "bike",
    word: "BIKES",
    img: { src: "/hero/v5/bike.webp", base: "/hero/v5/bike-base.webp", w: 1021, h: 587, ground: 0.9955, occ: "/hero/v5/bike-occ.webp" },
    scale: 1.12,
    tall: true,
    wheels: [
      { r: 14.3683, layers: [{ src: "/hero/v5/bike-f-rim.webp", x: 14.6259, y: 74.477, d: 19.9804, spin: true }] },
      { r: 15.5338, layers: [{ src: "/hero/v5/bike-r-rim.webp", x: 84.1038, y: 72.1993, d: 19.9804, spin: true }] },
    ],
    blurb: "Sport, naked, cruisers, classics and scooters.",
    filters: ["Sport", "Cruiser & classic", "Scooter"],
    shops: 286,
    job: { id: "KB-2702", title: "M 1000 R · track-day spec", spec: "Carbon fairings, titanium slip-on, rearsets", budget: "3.000 € – 4.000 €", city: "München", country: "DE", currency: "EUR" },
    bids: [
      { shop: "Isar Moto Werk", city: "Schwabing", price: 3650, days: 10, rating: 4.9 },
      { shop: "Kurve 7 Customs", city: "Sendling", price: 3390, days: 12, rating: 4.8 },
      { shop: "Alpen Garage", city: "Pasing", price: 3880, days: 8, rating: 4.7 },
    ],
    finished: { title: "R nineT · café racer", mods: "Clip-ons · bench seat · bar-end mirrors", price: 2900, rating: 4.8, owner: "Jonas K." },
  },
  {
    key: "truck",
    label: "Trucks & fleets",
    noun: "truck",
    word: "FLEETS",
    img: { src: "/hero/v5/truck.webp", base: "/hero/v5/truck-base.webp", w: 1740, h: 996, ground: 0.994 },
    scale: 0.8,
    wheels: [
      { r: 8.6782, layers: [{ src: "/hero/v5/truck-f-rim.webp", x: 22.5897, y: 84.5693, d: 10.4598, spin: true }] },
      { r: 8.9655, layers: [
        { src: "/hero/v5/truck-r-holes.webp", x: 86.8678, y: 84.1165, d: 10.8046, spin: true },
        { src: "/hero/v5/truck-r-hub.webp", x: 85.4885, y: 83.4337, d: 6.8966, spin: true },
      ] },
    ],
    blurb: "Trucks, pickups, vans and whole commercial fleets.",
    filters: ["Truck & trailer", "Pickup & van", "Fleet livery"],
    shops: 93,
    job: { id: "KB-2735", title: "8 tractor units · fleet livery", spec: "Graphite wrap, door logos, chrome deck plates", budget: "₹4L – ₹5L", city: "Hosur", country: "IN", currency: "INR" },
    bids: [
      { shop: "Fleetline Bodies", city: "Hosur", price: 448000, days: 10, rating: 4.8 },
      { shop: "Roadline Livery", city: "Chennai", price: 426000, days: 12, rating: 4.7 },
      { shop: "Namakkal Coach Co.", city: "Namakkal", price: 471000, days: 9, rating: 4.7 },
    ],
    finished: { title: "V-Cross · work-ready pickup", mods: "Canopy · bed liner · light bar", price: 138000, rating: 4.9, owner: "Ravi K." },
  },
];

export const HERO_PHOTO_CREDITS = [
  { label: "Car", credit: "Nissan Silvia S15 render made for KSTM Bay from a reference photo", license: "licence to confirm", page: "" },
  { label: "Bike", credit: "BMW M 1000 R render made for KSTM Bay from a BMW Motorrad press image", license: "licence to confirm", page: "" },
  { label: "Truck", credit: "IVECO X-Way render made for KSTM Bay from an IVECO press image", license: "licence to confirm", page: "" },
];

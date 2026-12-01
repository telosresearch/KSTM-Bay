/**
 * Vehicle categories shown in the homepage scroll hero.
 *
 * Images live in /public/hero. Each one is a cut-out, side-on photo facing left,
 * with its wheels exported as separate discs so they can spin while the vehicle
 * drives across. Wheel x / y are the wheel centre in % of the image box (measured
 * to the half pixel so the disc turns without wobble), d is the disc diameter as %
 * of the image width, and k squashes the disc vertically for wheels seen slightly
 * off-axis. `ground` is where the tyres touch the floor (fraction of image height)
 * so every vehicle sits on the same floor line.
 *
 * Photo sources (credited in the footer):
 * - Car: Unsplash photo-1485291571150-772bcfc10da5 (Unsplash Licence), repainted silver, mirrored.
 * - Bike: Unsplash G3pJwLEjTFA by NØRR FØTOGRAFIE (Unsplash Licence), Ducati 1199 Panigale.
 * - Truck: Pexels 33325114 (Pexels Licence), studio tractor unit repainted dark green, mirrored.
 */

export type CategoryKey = "car" | "bike" | "truck";

export type Bid = { shop: string; city: string; price: number; days: number; rating: number };

export type Category = {
  key: CategoryKey;
  label: string;
  noun: string;
  word: string;
  img: { src: string; w: number; h: number; ground: number; occ?: string };
  /** Width relative to the stage's vehicle width (a bike is shorter than a car). */
  scale: number;
  /** Tall vehicles (bike, truck) size against their own stage width so they fill the frame on phones too. */
  tall?: boolean;
  /** Tyre radius divided by the spinning disc's radius (car discs cover the rim only). */
  tyre: number;
  wheels: { src: string; x: number; y: number; d: number; k: number }[];
  blurb: string;
  filters: string[];
  shops: number;
  job: { id: string; title: string; spec: string; budget: string; city: string };
  bids: Bid[];
  finished: { title: string; mods: string; price: number; rating: number; owner: string };
};

export const CATEGORIES: Category[] = [
  {
    key: "car",
    label: "Cars",
    noun: "car",
    word: "CARS",
    img: { src: "/hero/car.webp", w: 1800, h: 503, ground: 0.9535 },
    scale: 1,
    tyre: 1.11,
    wheels: [
      { src: "/hero/car-wheel0.webp", x: 78.4334, y: 73.813, d: 12.2222, k: 1 },
      { src: "/hero/car-wheel1.webp", x: 16.0313, y: 73.813, d: 12.2222, k: 1 },
    ],
    blurb: "Hatchbacks to sedans, SUVs, 4x4s and EVs.",
    filters: ["Hatch & sedan", "SUV & 4x4", "EV"],
    shops: 412,
    job: { id: "KB-2611", title: "Octavia RS · stealth street build", spec: "Satin black wrap, 19\" alloys, stage-1 tune", budget: "₹1.5L – ₹2L", city: "Kochi" },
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
    img: { src: "/hero/bike.webp", w: 1800, h: 1057, ground: 0.9525, occ: "/hero/bike-occ.webp" },
    scale: 1,
    tall: true,
    tyre: 1,
    wheels: [
      { src: "/hero/bike-wheel0.webp", x: 13.2477, y: 66.8378, d: 25.7778, k: 0.94 },
      { src: "/hero/bike-wheel1.webp", x: 83.391, y: 71.636, d: 32, k: 0.88 },
    ],
    blurb: "Sport, naked, cruisers, classics and scooters.",
    filters: ["Sport", "Cruiser & classic", "Scooter"],
    shops: 286,
    job: { id: "KB-2702", title: "Panigale 1199 · track-day spec", spec: "Carbon fairings, Termignoni-style exhaust, rearsets", budget: "₹2.5L – ₹3.5L", city: "Coimbatore" },
    bids: [
      { shop: "Ghat Road Moto", city: "Gandhipuram", price: 298000, days: 10, rating: 4.9 },
      { shop: "Café Thump", city: "Peelamedu", price: 276500, days: 12, rating: 4.8 },
      { shop: "Twin Pipe Customs", city: "RS Puram", price: 312000, days: 8, rating: 4.7 },
    ],
    finished: { title: "Classic 350 · café racer", mods: "Clip-ons · bench seat · bar-end mirrors", price: 62000, rating: 4.8, owner: "Nikhil S." },
  },
  {
    key: "truck",
    label: "Trucks & fleets",
    noun: "truck",
    word: "FLEETS",
    img: { src: "/hero/truck.webp", w: 1800, h: 1061, ground: 0.9821 },
    scale: 1,
    tall: true,
    tyre: 1,
    wheels: [
      { src: "/hero/truck-wheel0.webp", x: 28.77, y: 85.5279, d: 14.4444, k: 1 },
      { src: "/hero/truck-wheel1.webp", x: 90.8634, y: 86.2302, d: 14.2222, k: 1 },
      { src: "/hero/truck-wheel2.webp", x: 74.7782, y: 86.3305, d: 14.2222, k: 1 },
    ],
    blurb: "Trucks, pickups, vans and whole commercial fleets.",
    filters: ["Truck & trailer", "Pickup & van", "Fleet livery"],
    shops: 93,
    job: { id: "KB-2735", title: "8 tractor units · fleet livery", spec: "Forest green wrap, LED roof bar, side skirts", budget: "₹4L – ₹5L", city: "Hosur" },
    bids: [
      { shop: "Fleetline Bodies", city: "Hosur", price: 448000, days: 10, rating: 4.8 },
      { shop: "Roadline Livery", city: "Chennai", price: 426000, days: 12, rating: 4.7 },
      { shop: "Namakkal Coach Co.", city: "Namakkal", price: 471000, days: 9, rating: 4.7 },
    ],
    finished: { title: "V-Cross · work-ready pickup", mods: "Canopy · bed liner · light bar", price: 138000, rating: 4.9, owner: "Ravi K." },
  },
];

export const HERO_PHOTO_CREDITS = [
  { label: "Car photo", credit: "Unsplash", license: "Unsplash Licence", page: "https://images.unsplash.com/photo-1485291571150-772bcfc10da5" },
  { label: "Bike photo", credit: "NØRR FØTOGRAFIE on Unsplash", license: "Unsplash Licence", page: "https://unsplash.com/photos/a-red-motorcycle-parked-on-the-side-of-a-road-G3pJwLEjTFA" },
  { label: "Truck photo", credit: "Pexels", license: "Pexels Licence", page: "https://www.pexels.com/photo/sleek-modern-tractor-trailer-in-studio-33325114/" },
];

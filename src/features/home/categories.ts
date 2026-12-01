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
 * Every vehicle is a true side profile, graded black with a cool rim light so it sits on
 * the dark stage. Each wheel disc is lit evenly, so it looks the same at every angle while it
 * turns; parts that do not turn (fork, swingarm) sit on top in the `occ` layer.
 *
 * Photo sources (credited in the footer):
 * - Car: Unsplash photo-1485291571150-772bcfc10da5 (Unsplash Licence), graded black and silver, mirrored.
 * - Bike: Pexels 12034937 (Pexels Licence), Ducati Panigale V2 on the move, rider toned down.
 * - Truck: Pexels 34610866 (Pexels Licence), Toyota Tacoma TRD Pro repainted dark green, mirrored.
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
    img: { src: "/hero/car.webp", w: 1800, h: 501, ground: 0.983 },
    scale: 1,
    tyre: 1.11,
    wheels: [
      { src: "/hero/car-wheel0.webp", x: 78.3629, y: 73.9917, d: 12.1111, k: 1 },
      { src: "/hero/car-wheel1.webp", x: 16.0584, y: 73.9917, d: 12.1111, k: 1 },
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
    img: { src: "/hero/bike.webp", w: 1800, h: 1305, ground: 0.9858, occ: "/hero/bike-occ.webp" },
    scale: 1,
    tall: true,
    tyre: 1,
    wheels: [
      { src: "/hero/bike-wheel0.webp", x: 14.6729, y: 77.7898, d: 26.8889, k: 0.9 },
      { src: "/hero/bike-wheel1.webp", x: 83.5684, y: 75.657, d: 28.1111, k: 0.92 },
    ],
    blurb: "Sport, naked, cruisers, classics and scooters.",
    filters: ["Sport", "Cruiser & classic", "Scooter"],
    shops: 286,
    job: { id: "KB-2702", title: "Panigale V2 · track-day spec", spec: "Carbon fairings, Termignoni-style exhaust, rearsets", budget: "₹2.5L – ₹3.5L", city: "Coimbatore" },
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
    img: { src: "/hero/truck.webp", w: 1800, h: 647, ground: 0.993 },
    scale: 0.88,
    tyre: 1,
    wheels: [
      { src: "/hero/truck-wheel0.webp", x: 78.4987, y: 78.3271, d: 15.2222, k: 1 },
      { src: "/hero/truck-wheel1.webp", x: 15.4399, y: 78.4313, d: 15.2222, k: 1 },
    ],
    blurb: "Trucks, pickups, vans and whole commercial fleets.",
    filters: ["Truck & trailer", "Pickup & van", "Fleet livery"],
    shops: 93,
    job: { id: "KB-2735", title: "6 Tacoma pickups · fleet livery", spec: "Forest green wrap, LED light bar, bed racks", budget: "₹4L – ₹5L", city: "Hosur" },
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
  { label: "Bike photo", credit: "Pexels", license: "Pexels Licence", page: "https://www.pexels.com/photo/12034937/" },
  { label: "Truck photo", credit: "Pexels", license: "Pexels Licence", page: "https://www.pexels.com/photo/34610866/" },
];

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
 * Every vehicle is a side profile on the dark stage. Wheel centres are measured on the
 * photo (rim and hub fitted to a circle), and each disc is lit evenly so it looks the same
 * at every angle while it turns. Parts that must not turn (fork, swingarm, exhaust, fender)
 * sit on top in the `occ` layer. On the bike only the rim and tyre ring turns.
 *
 * Photo sources (credited in the footer):
 * - Car: Unsplash photo-1485291571150-772bcfc10da5 (Unsplash Licence), black studio grade, mirrored.
 * - Bike: Honda CBR1000RR SP left-side photo supplied by the KSTM Bay team (licence to confirm), regraded red and black, side stand removed and levelled.
 * - Truck: Pexels 8865029 (Pexels Licence), Freightliner tractor repainted dark green, black wheels, cleaned chassis, mirrored.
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
    img: { src: "/hero/car.webp", w: 1800, h: 528, ground: 0.9608 },
    scale: 1,
    tyre: 1.2,
    wheels: [
      { src: "/hero/car-wheel0.webp", x: 76.894, y: 71.8943, d: 10.3333, k: 1 },
      { src: "/hero/car-wheel1.webp", x: 21.7828, y: 75.0189, d: 10.3333, k: 1 },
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
    img: { src: "/hero/bike.webp", w: 1200, h: 647, ground: 0.9859, occ: "/hero/bike-occ.webp" },
    scale: 1.12,
    tall: true,
    tyre: 1,
    wheels: [
      { src: "/hero/bike-wheel0.webp", x: 15.3497, y: 72.5489, d: 28.1667, k: 1 },
      { src: "/hero/bike-wheel1.webp", x: 81.1998, y: 72.0244, d: 28.6667, k: 1 },
    ],
    blurb: "Sport, naked, cruisers, classics and scooters.",
    filters: ["Sport", "Cruiser & classic", "Scooter"],
    shops: 286,
    job: { id: "KB-2702", title: "Fireblade SP · track-day spec", spec: "Carbon fairings, Termignoni-style exhaust, rearsets", budget: "₹2.5L – ₹3.5L", city: "Coimbatore" },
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
    img: { src: "/hero/truck.webp", w: 1800, h: 930, ground: 0.9872, occ: "/hero/truck-occ.webp" },
    scale: 0.82,
    tyre: 1.05,
    wheels: [
      { src: "/hero/truck-wheel0.webp", x: 89.1667, y: 84.6587, d: 13.1111, k: 1 },
      { src: "/hero/truck-wheel1.webp", x: 70.0581, y: 84.8087, d: 12.8889, k: 1 },
      { src: "/hero/truck-wheel2.webp", x: 16.0271, y: 86.3091, d: 13.2222, k: 1 },
    ],
    blurb: "Trucks, pickups, vans and whole commercial fleets.",
    filters: ["Truck & trailer", "Pickup & van", "Fleet livery"],
    shops: 93,
    job: { id: "KB-2735", title: "8 tractor units · fleet livery", spec: "Forest green wrap, door logos, chrome deck plates", budget: "₹4L – ₹5L", city: "Hosur" },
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
  { label: "Bike photo", credit: "Honda CBR1000RR SP side view, supplied by the KSTM Bay team", license: "licence to confirm", page: "" },
  { label: "Truck photo", credit: "Pexels", license: "Pexels Licence", page: "https://www.pexels.com/photo/side-view-of-a-blue-truck-8865029/" },
];

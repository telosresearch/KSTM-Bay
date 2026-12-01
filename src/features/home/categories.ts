/**
 * Vehicle categories shown in the homepage scroll hero.
 *
 * Images live in /public/hero. Each one is a cut-out, side-on photo facing left,
 * with its wheels exported as separate discs so they can spin while the vehicle
 * drives across. Wheel x / y are % of the image box, d is the disc diameter as %
 * of the image width. `ground` is where the tyres touch the floor (fraction of
 * image height) so every vehicle sits on the same floor line.
 *
 * Photo sources (free licences, credited in the footer):
 * - Car: Unsplash photo-1485291571150-772bcfc10da5 (Unsplash Licence), mirrored, mono grade.
 * - Bike: Pexels photo 17821609 (Pexels Licence), recoloured black, logos removed, mirrored.
 * - Truck: Unsplash 9Wo1UdB0ZDo by Hyundai Motor Group (Unsplash Licence), hub badges blurred.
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
  /** Tyre radius divided by the spinning disc's radius (car discs cover the rim only). */
  tyre: number;
  wheels: { src: string; x: number; y: number; d: number }[];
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
    img: { src: "/hero/car.webp", w: 1600, h: 471, ground: 0.92 },
    scale: 1,
    tyre: 1.12,
    wheels: [
      { src: "/hero/car-wheel0.webp", x: 77.061, y: 71.665, d: 10.625 },
      { src: "/hero/car-wheel1.webp", x: 22.018, y: 71.665, d: 10.625 },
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
    img: { src: "/hero/bike.webp", w: 1600, h: 1032, ground: 0.982, occ: "/hero/bike-occ.webp" },
    scale: 0.6,
    tyre: 1,
    wheels: [
      { src: "/hero/bike-wheel0.webp", x: 81.368, y: 72.318, d: 34.5 },
      { src: "/hero/bike-wheel1.webp", x: 13.485, y: 65.248, d: 24.25 },
    ],
    blurb: "Sport, naked, cruisers, classics and scooters.",
    filters: ["Sport", "Cruiser & classic", "Scooter"],
    shops: 286,
    job: { id: "KB-2702", title: "CBR 250 · full blackout", spec: "Gloss black fairings, LED DRL, slip-on exhaust", budget: "₹35k – ₹50k", city: "Coimbatore" },
    bids: [
      { shop: "Ghat Road Moto", city: "Gandhipuram", price: 44500, days: 6, rating: 4.9 },
      { shop: "Café Thump", city: "Peelamedu", price: 41000, days: 8, rating: 4.8 },
      { shop: "Twin Pipe Customs", city: "RS Puram", price: 47800, days: 5, rating: 4.7 },
    ],
    finished: { title: "Classic 350 · café racer", mods: "Clip-ons · bench seat · bar-end mirrors", price: 62000, rating: 4.8, owner: "Nikhil S." },
  },
  {
    key: "truck",
    label: "Trucks & fleets",
    noun: "truck",
    word: "FLEETS",
    img: { src: "/hero/truck.webp", w: 1600, h: 599, ground: 0.975 },
    scale: 0.95,
    tyre: 1,
    wheels: [
      { src: "/hero/truck-wheel0.webp", x: 14.936, y: 77.764, d: 15.125 },
      { src: "/hero/truck-wheel1.webp", x: 76.497, y: 77.764, d: 15.125 },
    ],
    blurb: "Pickups, vans and whole commercial fleets.",
    filters: ["Pickup", "Van & bus", "Fleet livery"],
    shops: 93,
    job: { id: "KB-2735", title: "6 pickups · fleet livery", spec: "Matte black wrap, canopies, roof racks", budget: "₹2.4L – ₹3L", city: "Hosur" },
    bids: [
      { shop: "Fleetline Bodies", city: "Hosur", price: 264000, days: 10, rating: 4.8 },
      { shop: "Roadline Livery", city: "Chennai", price: 252000, days: 12, rating: 4.7 },
      { shop: "Namakkal Coach Co.", city: "Namakkal", price: 279000, days: 9, rating: 4.7 },
    ],
    finished: { title: "V-Cross · work-ready pickup", mods: "Canopy · bed liner · light bar", price: 138000, rating: 4.9, owner: "Ravi K." },
  },
];

export const HERO_PHOTO_CREDITS = [
  { label: "Car photo", credit: "Unsplash", license: "Unsplash Licence", page: "https://images.unsplash.com/photo-1485291571150-772bcfc10da5" },
  { label: "Bike photo", credit: "Pexels", license: "Pexels Licence", page: "https://www.pexels.com/photo/red-and-black-honda-motorbike-parked-on-a-sand-beach-17821609/" },
  { label: "Truck photo", credit: "Hyundai Motor Group on Unsplash", license: "Unsplash Licence", page: "https://unsplash.com/photos/a-black-truck-is-parked-in-a-parking-lot-9Wo1UdB0ZDo" },
];

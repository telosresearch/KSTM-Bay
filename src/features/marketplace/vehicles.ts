import type { ModTypeId } from "./options";

/** The kinds of vehicle an owner can post. Matches the homepage hero categories. */
export const VEHICLE_KINDS = ["car", "bike", "truck"] as const;
export type VehicleKind = (typeof VEHICLE_KINDS)[number];

export function toVehicleKind(v: string | null | undefined): VehicleKind {
  return (VEHICLE_KINDS as readonly string[]).includes(v ?? "") ? (v as VehicleKind) : "car";
}

type ModChoice = { id: ModTypeId; hint: string };

/** Wording and choices for the Post a job form, per vehicle kind. */
export type VehicleCopy = {
  tab: string;
  noun: string;
  eyebrow: string;
  heading: [before: string, highlight: string, after: string];
  stepTitle: string;
  placeholders: { make: string; model: string; variant: string; year: string };
  photoHint: string;
  modsLabel: string;
  mods: ModChoice[];
  descLabel: string;
  descHint: string;
  descPlaceholder: string;
  /** Validation messages that name the vehicle. */
  errors: { make: string; model: string; photos: string };
};

export const VEHICLE_COPY: Record<VehicleKind, VehicleCopy> = {
  car: {
    tab: "Car",
    noun: "car",
    eyebrow: "Post a car job",
    heading: ["Get ", "competing", " mods."],
    stepTitle: "Your car",
    placeholders: { make: "Hyundai", model: "Creta", variant: "SX(O) Turbo", year: "2022" },
    photoHint: "Front, side and rear work best. Shops draw their renders on these.",
    modsLabel: "What do you want done?",
    mods: [
      { id: "wrap", hint: "Colour change, satin, chrome delete" },
      { id: "wheels", hint: "Alloys, offsets, tyre upgrades" },
      { id: "bodykit", hint: "Lips, skirts, spoilers, diffusers" },
      { id: "lighting", hint: "Projectors, DRLs, tail lamps" },
      { id: "interior", hint: "Seat covers, ambient light, steering" },
      { id: "audio", hint: "Head unit, speakers, sub" },
      { id: "suspension", hint: "Lowering springs, coilovers" },
      { id: "performance", hint: "Exhaust, intake, stage-1 tune" },
      { id: "detailing", hint: "Ceramic coat, paint correction" },
      { id: "full", hint: "Let the shops pitch the whole look" },
    ],
    descLabel: "Describe the vibe",
    descHint: "Colours, reference builds, what you'll use the car for.",
    descPlaceholder: "Nardo grey wrap, black 18 inch rims, smoked tail lamps. Daily driver, so it has to handle the rain.",
    errors: { make: "Enter the car make, e.g. Hyundai", model: "Enter the model, e.g. Creta", photos: "Add at least one photo of your car" },
  },
  bike: {
    tab: "Bike",
    noun: "bike",
    eyebrow: "Post a bike job",
    heading: ["Get ", "competing", " bike builds."],
    stepTitle: "Your bike",
    placeholders: { make: "Royal Enfield", model: "Classic 350", variant: "Signals", year: "2023" },
    photoHint: "Both sides, plus close-ups of the tank and exhaust. Shops draw their renders on these.",
    modsLabel: "What should the shops work on?",
    mods: [
      { id: "wrap", hint: "Tank and fairing paint, decals, PPF" },
      { id: "performance", hint: "Slip-on or full exhaust, air filter, remap" },
      { id: "bodykit", hint: "Fairings, tail tidy, fly screen, cowls" },
      { id: "ergonomics", hint: "Seat, clip-ons, rearsets, grips" },
      { id: "wheels", hint: "Alloy or spoked rims, sport tyres" },
      { id: "lighting", hint: "LED headlamp, indicators, aux lamps" },
      { id: "suspension", hint: "Fork springs, rear shock, lowering" },
      { id: "detailing", hint: "Ceramic coat, engine and chrome polish" },
      { id: "full", hint: "Café racer, scrambler, bobber: let shops pitch" },
    ],
    descLabel: "Describe the build",
    descHint: "Colours, reference bikes, and whether it's a daily, a tourer or a track bike.",
    descPlaceholder: "Gloss black tank with a red pinstripe, bar-end mirrors and a slip-on exhaust. Daily ride with weekend runs into the hills.",
    errors: { make: "Enter the bike make, e.g. Royal Enfield", model: "Enter the model, e.g. Classic 350", photos: "Add at least one photo of your bike" },
  },
  truck: {
    tab: "Truck or fleet",
    noun: "truck",
    eyebrow: "Post a truck or fleet job",
    heading: ["Get ", "competing", " fleet quotes."],
    stepTitle: "Your truck",
    placeholders: { make: "Toyota", model: "Hilux", variant: "High 4x4", year: "2021" },
    photoHint: "Full side, front and rear. For a fleet, photos of one unit are enough. Shops draw their renders on these.",
    modsLabel: "What does the truck or fleet need?",
    mods: [
      { id: "livery", hint: "Fleet colours, logos, door and tailgate signage" },
      { id: "wrap", hint: "Full wrap, colour change, PPF on the cab" },
      { id: "utility", hint: "Canopy, bed liner, roof and ladder racks" },
      { id: "lighting", hint: "Light bars, work lamps, marker lights" },
      { id: "wheels", hint: "A/T or M/T tyres, heavy-duty rims" },
      { id: "suspension", hint: "Lift kit, levelling, heavy-duty springs" },
      { id: "bodykit", hint: "Bumpers, bull bar, side steps, skirts" },
      { id: "detailing", hint: "Ceramic coat, fleet wash plans" },
      { id: "full", hint: "Let the shops pitch the whole fleet look" },
    ],
    descLabel: "Describe the job",
    descHint: "Colours, logos, how many units, and what the trucks carry.",
    descPlaceholder: "Forest green wrap with our logo on both doors, a light bar and a bed rack. 6 pickups, all the same model.",
    errors: { make: "Enter the make, e.g. Toyota or Tata", model: "Enter the model, e.g. Hilux", photos: "Add at least one photo of your truck" },
  },
};

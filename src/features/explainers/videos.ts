/**
 * The 60-second explainer videos, one per role.
 *
 * To add a finished video: upload it to YouTube as a Short (unlisted is fine),
 * then paste the ID from its link into `youtubeId` below. For
 * https://youtube.com/shorts/AbC123xyz the ID is "AbC123xyz".
 * Until an ID is set, the site shows a "coming soon" poster in that spot.
 */
import { PHOTOS, type Photo } from "@/features/home/photos";

export type Role = "owner" | "shop" | "freelancer";

export type Explainer = {
  role: Role;
  /** Button label in the "I'm a…" picker. */
  label: string;
  /** Video title shown on the poster. */
  title: string;
  /** One line under the title. */
  pitch: string;
  /** What the video walks through, shown on the poster while there is no video. */
  covers: string[];
  cta: { label: string; href: string };
  poster: Photo;
  youtubeId: string;
};

export const EXPLAINERS: Record<Role, Explainer> = {
  owner: {
    role: "owner",
    label: "I'm a car owner",
    title: "Stop going shop to shop",
    pitch: "Post your car once. Verified shops near you compete with renders and quotes.",
    covers: ["Post your car, mods and budget in 2 minutes", "Get quotes with renders of your car", "Compare price, rating and past builds"],
    cta: { label: "Post my car, it's free →", href: "/jobs/new" },
    poster: PHOTOS.thar,
    youtubeId: "",
  },
  shop: {
    role: "shop",
    label: "I'm a shop",
    title: "Customers come to you, already decided",
    pitch: "Real jobs in your city with the car, the mods and the budget upfront.",
    covers: ["See open jobs near your shop", "Quote with a render and an itemised price", "Let your past builds win the next job"],
    cta: { label: "List my shop free →", href: "/login" },
    poster: PHOTOS.wash,
    youtubeId: "",
  },
  freelancer: {
    role: "freelancer",
    label: "I'm a freelancer",
    title: "Get paid for your skill",
    pitch: "Render artists, wrap designers, installers and car photographers find paying work.",
    covers: ["Build a profile with your best work", "Pitch on jobs that need renders or designs", "Earn credits and ratings that bring repeat work"],
    cta: { label: "Create my profile →", href: "/login" },
    poster: PHOTOS.ferrari,
    youtubeId: "",
  },
};

export const ROLES: Role[] = ["owner", "shop", "freelancer"];

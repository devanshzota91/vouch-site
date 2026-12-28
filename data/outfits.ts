/**
 * Saved outfit combinations shown on the hologram ring in the closet scene.
 * Sample looks for the demo, not real user data.
 */
export type Pattern = "solid" | "cheetah" | "check" | "denim" | "embroidery" | "stripe" | "camo";
export type Piece = { kind: "cap" | "beanie" | "bucket" | "fedora" | "glasses" | "jacket" | "blazer" | "overshirt" | "kurta" | "shell" | "top" | "pants" | "shoes" | "boots" | "loafers" | "mojari" | "watch" | "chain" | "tie" | "square" | "stole"; name: string; color: string; accent?: string; pattern?: Pattern };
export type Outfit = { name: string; vibe: string; pieces: Piece[] };

export const outfits: Outfit[] = [
  {
    name: "The Party Animal",
    vibe: "Loud jacket, quiet everything else.",
    pieces: [
      { kind: "cap", name: "Black baseball cap", color: "#151515" },
      { kind: "glasses", name: "Black wayfarers", color: "#0d0d0d" },
      { kind: "jacket", name: "Cheetah-print bomber", color: "#d9a24a", accent: "#2b1a0e", pattern: "cheetah" },
      { kind: "top", name: "White crew tee", color: "#f4f2ee" },
      { kind: "chain", name: "Silver chain", color: "#cfd4d9" },
      { kind: "pants", name: "Charcoal tapered trousers", color: "#3a3d42" },
      { kind: "shoes", name: "White leather sneakers", color: "#f2f2f2", accent: "#cccccc" },
    ],
  },
  {
    name: "The Boardroom Boss",
    vibe: "Closes deals before the coffee cools.",
    pieces: [
      { kind: "blazer", name: "Navy two-piece suit jacket", color: "#1f2b4a" },
      { kind: "top", name: "Crisp white shirt", color: "#f7f7f5" },
      { kind: "tie", name: "Burgundy silk tie", color: "#7a1f2e" },
      { kind: "square", name: "White pocket square", color: "#ffffff" },
      { kind: "watch", name: "Steel watch", color: "#c3c8ce" },
      { kind: "pants", name: "Navy suit trousers", color: "#1f2b4a" },
      { kind: "loafers", name: "Brown oxfords", color: "#5b3720" },
    ],
  },
  {
    name: "The Sangeet Star",
    vibe: "First on the dance floor, last to leave.",
    pieces: [
      { kind: "kurta", name: "Maroon embroidered kurta", color: "#6e1426", accent: "#e2b85a", pattern: "embroidery" },
      { kind: "stole", name: "Gold silk stole", color: "#d8b15c" },
      { kind: "pants", name: "Ivory churidar", color: "#efe6d2" },
      { kind: "mojari", name: "Gold-thread mojaris", color: "#b8892f" },
      { kind: "watch", name: "Gold watch", color: "#d4af37" },
    ],
  },
  {
    name: "The Weekend Wanderer",
    vibe: "Coffee, a long walk, no plans.",
    pieces: [
      { kind: "beanie", name: "Rust beanie", color: "#a8502a" },
      { kind: "overshirt", name: "Olive overshirt", color: "#5d6a3a" },
      { kind: "top", name: "Grey marl tee", color: "#9a9a9a" },
      { kind: "pants", name: "Light-wash jeans", color: "#7d9cc4", pattern: "denim" },
      { kind: "boots", name: "Tan Chelsea boots", color: "#9b6a3c" },
      { kind: "watch", name: "Field watch, canvas strap", color: "#6b6b4e" },
    ],
  },
  {
    name: "The Monsoon Minimalist",
    vibe: "Bring on the rain.",
    pieces: [
      { kind: "bucket", name: "Black bucket hat", color: "#1b1b1b" },
      { kind: "shell", name: "Black rain shell", color: "#1e2226" },
      { kind: "top", name: "Stone tee", color: "#cbc3b4" },
      { kind: "pants", name: "Grey cargo joggers", color: "#5a5e63" },
      { kind: "shoes", name: "Chunky grey trainers", color: "#b5b9bd", accent: "#3b3f44" },
    ],
  },
  {
    name: "The Date Night Dapper",
    vibe: "Effortless. (It took an hour.)",
    pieces: [
      { kind: "fedora", name: "Tan fedora", color: "#b08a5a" },
      { kind: "top", name: "Sky-blue linen shirt", color: "#9cc3e6" },
      { kind: "pants", name: "Beige chinos", color: "#d5c3a1" },
      { kind: "loafers", name: "Suede loafers", color: "#6b4a2f" },
      { kind: "watch", name: "Tan leather watch", color: "#8a5a32" },
    ],
  },
  {
    name: "The Street Legend",
    vibe: "Main character, every pavement.",
    pieces: [
      { kind: "cap", name: "Olive cap", color: "#4d5a2c" },
      { kind: "jacket", name: "Camo utility jacket", color: "#6b7448", accent: "#3a3f26", pattern: "camo" },
      { kind: "top", name: "Black hoodie", color: "#1a1a1a" },
      { kind: "pants", name: "Black cargo pants", color: "#22252a" },
      { kind: "boots", name: "High-top sneakers", color: "#e9e4d8", accent: "#a23b2a" },
      { kind: "chain", name: "Gold chain", color: "#d4af37" },
    ],
  },
];

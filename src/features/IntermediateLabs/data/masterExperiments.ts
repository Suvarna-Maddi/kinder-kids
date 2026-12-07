// data/masterExperiments.ts
// Centralized, Reusable Master Experiment Library (Verified Official NCERT + TGBIE + BIEAP Manuals).
// CRITICAL RULE: Every practical exists ONCE here as a canonical master experiment and is mapped
// ONLY to boards where it is officially prescribed in boardMappings.ts (ZERO blanket cloning!).

import { MasterExperiment } from "../types/intermediate";
import { NCERT_CLASS11_PHYSICS_EXPERIMENTS } from "./ncertPhysics11Masters";
import { NCERT_CLASS12_PHYSICS_EXPERIMENTS } from "./ncertPhysics12Masters";
import { NCERT_CLASS11_CHEMISTRY_EXPERIMENTS } from "./ncertChemistry11Masters";
import { NCERT_CLASS12_CHEMISTRY_EXPERIMENTS } from "./ncertChemistry12Masters";
import { NCERT_CLASS11_BIOLOGY_EXPERIMENTS } from "./ncertBiology11Masters";
import { NCERT_CLASS12_BIOLOGY_EXPERIMENTS } from "./ncertBiology12Masters";
import { STATE_BOARD_UNIQUE_EXPERIMENTS } from "./stateBoardUniqueMasters";

export const INITIAL_MASTER_EXPERIMENTS: MasterExperiment[] = [
  // PHYSICS — CLASS 11 & 12 (35 Official NCERT Lab Manual Practicals)
  ...NCERT_CLASS11_PHYSICS_EXPERIMENTS,
  ...NCERT_CLASS12_PHYSICS_EXPERIMENTS,

  // CHEMISTRY — CLASS 11 & 12 (36 Official CBSE 2026-27 / NCERT Practicals)
  ...NCERT_CLASS11_CHEMISTRY_EXPERIMENTS,
  ...NCERT_CLASS12_CHEMISTRY_EXPERIMENTS,

  // BIOLOGY (BOTANY & ZOOLOGY) — CLASS 11 & 12 (64 Official NCERT / CBSE Practicals)
  ...NCERT_CLASS11_BIOLOGY_EXPERIMENTS,
  ...NCERT_CLASS12_BIOLOGY_EXPERIMENTS,

  // VERIFIED STATE-BOARD-UNIQUE MASTERS (9 Official TGBIE / BIEAP Practicals)
  ...STATE_BOARD_UNIQUE_EXPERIMENTS,
];

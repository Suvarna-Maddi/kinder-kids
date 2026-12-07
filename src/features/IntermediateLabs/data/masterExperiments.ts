// data/masterExperiments.ts
// Centralized, Reusable Master Experiment Library (NCERT Practical Manual Reference Framework).
// CRITICAL RULE: Every practical exists ONCE here as a canonical master experiment and is mapped
// across boards via boardMappings.ts without duplicating pages or content.

import { MasterExperiment } from "../types/intermediate";
import { NCERT_CLASS11_PHYSICS_EXPERIMENTS } from "./ncertPhysics11Masters";
import { NCERT_CLASS12_PHYSICS_EXPERIMENTS } from "./ncertPhysics12Masters";
import { NCERT_CLASS11_CHEMISTRY_EXPERIMENTS } from "./ncertChemistry11Masters";
import { NCERT_CLASS12_CHEMISTRY_EXPERIMENTS } from "./ncertChemistry12Masters";
import { NCERT_CLASS11_BIOLOGY_EXPERIMENTS } from "./ncertBiology11Masters";
import { NCERT_CLASS12_BIOLOGY_EXPERIMENTS } from "./ncertBiology12Masters";

export const INITIAL_MASTER_EXPERIMENTS: MasterExperiment[] = [
  // =========================================================================
  // PHYSICS — CLASS 11 / FIRST YEAR (All 17 Official NCERT Lab Manual Practicals)
  // =========================================================================
  ...NCERT_CLASS11_PHYSICS_EXPERIMENTS,

  // =========================================================================
  // PHYSICS — CLASS 12 / SECOND YEAR (All 18 Official NCERT Lab Manual Practicals)
  // =========================================================================
  ...NCERT_CLASS12_PHYSICS_EXPERIMENTS,

  // =========================================================================
  // CHEMISTRY — CLASS 11 / FIRST YEAR (All 16 Official CBSE 2026-27 / NCERT Practicals)
  // =========================================================================
  ...NCERT_CLASS11_CHEMISTRY_EXPERIMENTS,

  // =========================================================================
  // CHEMISTRY — CLASS 12 / SECOND YEAR (All 20 Official CBSE 2026-27 / NCERT Practicals)
  // =========================================================================
  ...NCERT_CLASS12_CHEMISTRY_EXPERIMENTS,

  // =========================================================================
  // BIOLOGY (BOTANY & ZOOLOGY) — CLASS 11 (All 34 Official NCERT Lab Manual Exercises)
  // =========================================================================
  ...NCERT_CLASS11_BIOLOGY_EXPERIMENTS,

  // =========================================================================
  // BIOLOGY (BOTANY & ZOOLOGY) — CLASS 12 (All 25 NCERT Exercises + 3 CBSE 2026-27 + 2 Projects)
  // =========================================================================
  ...NCERT_CLASS12_BIOLOGY_EXPERIMENTS,
];

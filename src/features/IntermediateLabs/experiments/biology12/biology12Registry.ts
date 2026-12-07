// experiments/biology12/biology12Registry.ts
// Complete lazy-loaded registry of ALL 30 interactive 3D NCERT Class 12 Biology & CBSE 2026-27 Virtual Labs.

import React, { lazy } from "react";
import { NCERT_CLASS12_BIOLOGY_EXPERIMENTS } from "../../data/ncertBiology12Masters";
import { STATE_BOARD_BIOLOGY_MASTERS } from "../../data/stateBoardUniqueMasters";

const LazyBio12Renderer = lazy(() =>
  import("./Biology12LabRenderer").then((m) => ({ default: m.Biology12LabRenderer }))
);

function makeBio12Component(experimentId: string): React.FC {
  const Comp: React.FC = () => React.createElement(LazyBio12Renderer, { experimentId });
  Comp.displayName = `Bio12Lab_${experimentId}`;
  return Comp;
}

const dynamicEntries: Record<string, React.ComponentType> = {};
[
  ...NCERT_CLASS12_BIOLOGY_EXPERIMENTS,
  ...STATE_BOARD_BIOLOGY_MASTERS.filter((m) => m.defaultYear === 12),
].forEach((exp) => {
  dynamicEntries[exp.id] = makeBio12Component(exp.id);
});

export const BIOLOGY_12_LAB_REGISTRY: Record<string, React.ComponentType> = {
  ...dynamicEntries,
};

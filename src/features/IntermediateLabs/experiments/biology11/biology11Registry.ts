// experiments/biology11/biology11Registry.ts
// Complete lazy-loaded registry of ALL 34 interactive 3D NCERT Class 11 Biology Virtual Labs.

import React, { lazy } from "react";
import { NCERT_CLASS11_BIOLOGY_EXPERIMENTS } from "../../data/ncertBiology11Masters";
import { STATE_BOARD_BIOLOGY_MASTERS } from "../../data/stateBoardUniqueMasters";

const LazyBio11Renderer = lazy(() =>
  import("./Biology11LabRenderer").then((m) => ({ default: m.Biology11LabRenderer }))
);

function makeBio11Component(experimentId: string): React.FC {
  const Comp: React.FC = () => React.createElement(LazyBio11Renderer, { experimentId });
  Comp.displayName = `Bio11Lab_${experimentId}`;
  return Comp;
}

const dynamicEntries: Record<string, React.ComponentType> = {};
[
  ...NCERT_CLASS11_BIOLOGY_EXPERIMENTS,
  ...STATE_BOARD_BIOLOGY_MASTERS.filter((m) => m.defaultYear === 11),
].forEach((exp) => {
  if (exp.id !== "bio-11-ex01-compound-microscope") {
    dynamicEntries[exp.id] = makeBio11Component(exp.id);
  }
});

export const BIOLOGY_11_LAB_REGISTRY: Record<string, React.ComponentType> = {
  "bio-11-ex01-compound-microscope": lazy(() => import("./Bio11Exp01CompoundMicroscope")),
  ...dynamicEntries,
};

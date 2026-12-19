// components/VirtualLabsLanding.tsx
// Science Learning Campus Landing Page inside the existing 3D Labs (/virtuallabs) route:
// Entrance 1: Discovery Lab (preserves all existing 3D experiments)
// Entrance 2: Intermediate Science Practicals (Class 11 & Class 12 — Physics, Chemistry, Botany, Zoology)

import React from "react";
import { ScienceCampus } from "./campus/ScienceCampus";

interface VirtualLabsLandingProps {
  onEnterExisting3DLabs: () => void;
  onEnterIntermediateLabs: () => void;
  existingExperimentCount: number;
  intermediateBoardCount: number;
  intermediateExperimentCount: number;
}

export const VirtualLabsLanding: React.FC<VirtualLabsLandingProps> = (props) => (
  <ScienceCampus {...props} />
);

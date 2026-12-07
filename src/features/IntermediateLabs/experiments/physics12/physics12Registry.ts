// experiments/physics12/physics12Registry.ts
// Lazy-loaded registry mapping all 18 NCERT Class 12 Physics experiment IDs
// to their dedicated interactive 3D Virtual Laboratory components.

import React, { lazy } from "react";

export const PHYSICS_12_LAB_REGISTRY: Record<
  string,
  React.LazyExoticComponent<React.ComponentType>
> = {
  "phy-12-ohms-law-resistivity": lazy(() => import("./Exp01OhmsLaw")),
  "phy-12-metre-bridge-resistivity": lazy(() => import("./Exp02MetreBridgeResistivity")),
  "phy-12-metre-bridge-combination": lazy(() => import("./Exp03MetreBridgeCombination")),
  "phy-12-potentiometer-emf": lazy(() => import("./Exp04PotentiometerEmf")),
  "phy-12-potentiometer-internal-r": lazy(() => import("./Exp05PotentiometerInternalR")),
  "phy-12-galvanometer-half-deflection": lazy(() => import("./Exp06GalvanometerHalfDeflection")),
  "phy-12-galvanometer-conversion": lazy(() => import("./Exp07GalvanometerConversion")),
  "phy-12-ac-sonometer": lazy(() => import("./Exp08ACSonometer")),
  "phy-12-concave-mirror-uv": lazy(() => import("./Exp09ConcaveMirrorUV")),
  "phy-12-convex-lens-uv": lazy(() => import("./Exp10ConvexLensUV")),
  "phy-12-convex-mirror-focal": lazy(() => import("./Exp11ConvexMirrorFocal")),
  "phy-12-concave-lens-focal": lazy(() => import("./Exp12ConcaveLensFocal")),
  "phy-12-glass-prism-deviation": lazy(() => import("./Exp13GlassPrismDeviation")),
  "phy-12-glass-slab-microscope": lazy(() => import("./Exp14GlassSlabMicroscope")),
  "phy-12-liquid-refractive-index": lazy(() => import("./Exp15LiquidRefractiveIndex")),
  "phy-12-pn-junction-diode": lazy(() => import("./Exp16PNJunctionDiode")),
  "phy-12-zener-diode": lazy(() => import("./Exp17ZenerDiode")),
  "phy-12-npn-transistor": lazy(() => import("./Exp18NPNTransistor")),
  "phy-12-magnetic-field-lines": lazy(() => import("../physicsState/ExpMagneticFieldLines")),
  "phy-12-tangent-galvanometer": lazy(() => import("../physicsState/ExpTangentGalvanometer")),
};

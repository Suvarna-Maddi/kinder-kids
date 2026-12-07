// experiments/physics11/physics11Registry.ts
// Lazy-loaded registry mapping all 17 NCERT Class 11 Physics experiment IDs
// to their dedicated, interactive 3D Virtual Laboratory components.

import React, { lazy } from "react";

export const PHYSICS_11_LAB_REGISTRY: Record<
  string,
  React.LazyExoticComponent<React.ComponentType>
> = {
  "phy-11-vernier-calipers": lazy(
    () => import("../VernierCallipers/VernierCallipersExperiment")
  ),
  "phy-11-screw-gauge": lazy(() => import("./Exp02ScrewGauge")),
  "phy-11-spherometer": lazy(() => import("./Exp03Spherometer")),
  "phy-11-beam-balance": lazy(() => import("./Exp04BeamBalance")),
  "phy-11-parallelogram-forces": lazy(() => import("./Exp05ParallelogramVectors")),
  "phy-11-simple-pendulum": lazy(() => import("./Exp06SimplePendulum")),
  "phy-11-limiting-friction": lazy(() => import("./Exp07LimitingFriction")),
  "phy-11-inclined-plane": lazy(() => import("./Exp08InclinedPlane")),
  "phy-11-youngs-modulus": lazy(() => import("./Exp09YoungsModulus")),
  "phy-11-hookes-law-spring": lazy(() => import("./Exp10HelicalSpring")),
  "phy-11-boyles-law": lazy(() => import("./Exp11BoylesLaw")),
  "phy-11-surface-tension": lazy(() => import("./Exp12SurfaceTension")),
  "phy-11-viscosity-stokes": lazy(() => import("./Exp13ViscosityStokes")),
  "phy-11-newtons-cooling": lazy(() => import("./Exp14NewtonsCooling")),
  "phy-11-sonometer": lazy(() => import("./Exp15Sonometer")),
  "phy-11-resonance-tube": lazy(() => import("./Exp16ResonanceTube")),
  "phy-11-specific-heat": lazy(() => import("./Exp17SpecificHeat")),
  "phy-11-archimedes-rd": lazy(() => import("../physicsState/ExpArchimedesRD")),
  "phy-11-apparent-expansion-liquid": lazy(() => import("../physicsState/ExpApparentExpansion")),
};

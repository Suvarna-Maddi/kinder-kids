// experiments/chemistry11/chemistry11Registry.ts
// Lazy-loaded registry mapping ALL 16 Official CBSE 2026-27 Class 11 Chemistry Practicals
// to their dedicated interactive 3D Virtual Chemistry Laboratory components.

import React from "react";

export const CHEMISTRY_11_LAB_REGISTRY: Record<string, React.LazyExoticComponent<React.FC>> = {
  "chem-11-e01-basic-lab-techniques": React.lazy(() =>
    import("./Exp01BasicLabTechniques").then((m) => ({ default: m.Exp01BasicLabTechniques }))
  ),
  "chem-11-e02-melting-point": React.lazy(() =>
    import("./Exp02MeltingPoint").then((m) => ({ default: m.Exp02MeltingPoint }))
  ),
  "chem-11-e03-boiling-point": React.lazy(() =>
    import("./Exp03BoilingPoint").then((m) => ({ default: m.Exp03BoilingPoint }))
  ),
  "chem-11-e04-crystallisation": React.lazy(() =>
    import("./Exp04Crystallisation").then((m) => ({ default: m.Exp04Crystallisation }))
  ),
  "chem-11-ph-indicators": React.lazy(() =>
    import("./Exp05PHDetermination").then((m) => ({ default: m.Exp05PHDetermination }))
  ),
  "chem-11-e06-strong-vs-weak-acid-ph": React.lazy(() =>
    import("./Exp06StrongVsWeakAcidPH").then((m) => ({ default: m.Exp06StrongVsWeakAcidPH }))
  ),
  "chem-11-e07-ph-titration-curve": React.lazy(() =>
    import("./Exp07PHTitrationCurve").then((m) => ({ default: m.Exp07PHTitrationCurve }))
  ),
  "chem-11-e08-common-ion-ph": React.lazy(() =>
    import("./Exp08CommonIonPH").then((m) => ({ default: m.Exp08CommonIonPH }))
  ),
  "chem-11-e09-fe-scn-equilibrium": React.lazy(() =>
    import("./Exp09FeSCNEquilibrium").then((m) => ({ default: m.Exp09FeSCNEquilibrium }))
  ),
  "chem-11-e10-cobalt-chloride-equilibrium": React.lazy(() =>
    import("./Exp10CobaltChlorideEquilibrium").then((m) => ({ default: m.Exp10CobaltChlorideEquilibrium }))
  ),
  "chem-11-oxalic-acid-std-solution": React.lazy(() =>
    import("./Exp11StandardOxalicAcid").then((m) => ({ default: m.Exp11StandardOxalicAcid }))
  ),
  "chem-11-naoh-oxalic-titration": React.lazy(() =>
    import("./Exp12NaOHOxalicTitration").then((m) => ({ default: m.Exp12NaOHOxalicTitration }))
  ),
  "chem-11-e13-na2co3-std-solution": React.lazy(() =>
    import("./Exp13StandardNa2CO3").then((m) => ({ default: m.Exp13StandardNa2CO3 }))
  ),
  "chem-11-e14-hcl-na2co3-titration": React.lazy(() =>
    import("./Exp14HClNa2CO3Titration").then((m) => ({ default: m.Exp14HClNa2CO3Titration }))
  ),
  "chem-11-salt-analysis-basic": React.lazy(() =>
    import("./Exp15SaltAnalysisClass11").then((m) => ({ default: m.Exp15SaltAnalysisClass11 }))
  ),
  "chem-11-e16-lassaigne-elements": React.lazy(() =>
    import("./Exp16LassaigneElements").then((m) => ({ default: m.Exp16LassaigneElements }))
  ),
};

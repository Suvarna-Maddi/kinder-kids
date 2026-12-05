// experiments/chemistry12/chemistry12Registry.ts
// Lazy-loaded registry mapping ALL 20 Official CBSE 2026-27 Class 12 Chemistry Practicals
// to their dedicated interactive 3D Virtual Chemistry Laboratory components.

import React from "react";

export const CHEMISTRY_12_LAB_REGISTRY: Record<string, React.LazyExoticComponent<React.FC>> = {
  "chem-12-e01-lyophilic-lyophobic-sol": React.lazy(() =>
    import("./Exp01ColloidalSols").then((m) => ({ default: m.Exp01ColloidalSols }))
  ),
  "chem-12-e02-dialysis-of-sol": React.lazy(() =>
    import("./Exp02DialysisOfSol").then((m) => ({ default: m.Exp02DialysisOfSol }))
  ),
  "chem-12-e03-emulsifying-agents": React.lazy(() =>
    import("./Exp03EmulsifyingAgents").then((m) => ({ default: m.Exp03EmulsifyingAgents }))
  ),
  "chem-12-e04-thiosulphate-hcl-kinetics": React.lazy(() =>
    import("./Exp04ThiosulphateKinetics").then((m) => ({ default: m.Exp04ThiosulphateKinetics }))
  ),
  "chem-12-e05-iodide-h2o2-kinetics": React.lazy(() =>
    import("./Exp05IodidePeroxideKinetics").then((m) => ({ default: m.Exp05IodidePeroxideKinetics }))
  ),
  "chem-12-e06-iodate-sulphite-clock": React.lazy(() =>
    import("./Exp06IodateSulphiteClock").then((m) => ({ default: m.Exp06IodateSulphiteClock }))
  ),
  "chem-12-e07-enthalpy-dissolution": React.lazy(() =>
    import("./Exp07EnthalpyDissolution").then((m) => ({ default: m.Exp07EnthalpyDissolution }))
  ),
  "chem-12-e08-enthalpy-neutralisation": React.lazy(() =>
    import("./Exp08EnthalpyNeutralisation").then((m) => ({ default: m.Exp08EnthalpyNeutralisation }))
  ),
  "chem-12-e09-enthalpy-acetone-chloroform": React.lazy(() =>
    import("./Exp09EnthalpyAcetoneChloroform").then((m) => ({ default: m.Exp09EnthalpyAcetoneChloroform }))
  ),
  "chem-12-e10-daniell-cell-potential": React.lazy(() =>
    import("./Exp10DaniellCellPotential").then((m) => ({ default: m.Exp10DaniellCellPotential }))
  ),
  "chem-12-paper-chromatography": React.lazy(() =>
    import("./Exp11PigmentChromatography").then((m) => ({ default: m.Exp11PigmentChromatography }))
  ),
  "chem-12-e12-inorganic-chromatography": React.lazy(() =>
    import("./Exp12InorganicChromatography").then((m) => ({ default: m.Exp12InorganicChromatography }))
  ),
  "chem-12-e13-double-salt-preparation": React.lazy(() =>
    import("./Exp13DoubleSaltPrep").then((m) => ({ default: m.Exp13DoubleSaltPrep }))
  ),
  "chem-12-e14-potassium-ferric-oxalate": React.lazy(() =>
    import("./Exp14PotassiumFerricOxalate").then((m) => ({ default: m.Exp14PotassiumFerricOxalate }))
  ),
  "chem-12-e15-organic-preparations": React.lazy(() =>
    import("./Exp15OrganicPreparations").then((m) => ({ default: m.Exp15OrganicPreparations }))
  ),
  "chem-12-functional-groups": React.lazy(() =>
    import("./Exp16FunctionalGroups").then((m) => ({ default: m.Exp16FunctionalGroups }))
  ),
  "chem-12-e17-biomolecules-tests": React.lazy(() =>
    import("./Exp17BiomoleculesTests").then((m) => ({ default: m.Exp17BiomoleculesTests }))
  ),
  "chem-12-kmno4-oxalic-acid": React.lazy(() =>
    import("./Exp18KMnO4OxalicTitration").then((m) => ({ default: m.Exp18KMnO4OxalicTitration }))
  ),
  "chem-12-kmno4-mohrs-salt": React.lazy(() =>
    import("./Exp19KMnO4MohrTitration").then((m) => ({ default: m.Exp19KMnO4MohrTitration }))
  ),
  "chem-12-e20-salt-analysis": React.lazy(() =>
    import("./Exp20SaltAnalysisClass12").then((m) => ({ default: m.Exp20SaltAnalysisClass12 }))
  ),
};

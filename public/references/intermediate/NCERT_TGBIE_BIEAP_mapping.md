# Cross-Board Practical Mapping: NCERT vs TGBIE (Telangana) vs BIEAP (Andhra Pradesh)

**Purpose:** Map every verified TGBIE and BIEAP practical experiment against the **135 existing KinderKidsSpace NCERT Master Experiments** (`src/features/IntermediateLabs/data/ncert*Masters.ts`) to maximize scientifically accurate simulation reuse and isolate ONLY the genuinely missing board-unique simulations to build next.

---

## 1. High-Level Reuse vs New-Build Summary

| Subject | Existing NCERT Masters in KinderKidsSpace | TGBIE Verified Entries (Class 11 Full + Class 12 Plan) | BIEAP Verified Entries (Class 11 + Class 12 Full) | Direct Reuse / Exact Match | Reuse with Board Wrapper / Parameter Adaptation | Genuinely Missing New Simulations Needed |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Physics** | **35** (17 C11 + 18 C12) | **20** (10 C11 + 10 C12 plan) | **20** (10 C11 + 10 C12) | 12 | 4 | **5 New Physics Sims** *(Archimedes Relative Density [TGBIE], Apparent Expansion of Liquid [BIEAP], Magnetic Field Lines & Neutral Points [TGBIE+BIEAP], Tangent Galvanometer [TGBIE+BIEAP], Ohm's Law via $R–\cot\theta$ TG [BIEAP])* |
| **Chemistry** | **36** (16 C11 + 20 C12) | **10** (C11 full; C12 manual missing) | **34** (14 C11 + 20 C12) | 30 | 3 | **1 New Chemistry Sim** *(BIEAP Exp 2.3: $\text{KI} + \text{K}_2\text{S}_2\text{O}_8$ Kinetics — or variant of Kinetics engine; all other BIEAP & TGBIE C11 modules map directly to our 36 existing Chemistry 3D labs!)* |
| **Botany** | **42** (22 C11 + 20 C12) | **29** (18 C11 + 11 C12 plan) | **32** (21 C11 + 11 C12) | 28 | 3 | **2 New Botany Modules** *(Dissecting Microscope [TGBIE C11] & Economic Botany 6-Plant Specimen Lab [TGBIE C11])* |
| **Zoology** | **22** (12 C11 + 10 C12) | **44** (1 Microscope + 43 C11 items; C12 plan blocks) | **69** (1 Microscope + 68 C11/C12 items) | 18 | 28 | **4 New Zoology Visual/Chart Labs** *(Organ-System Chart Explorer for Cockroach/Frog/Earthworm [TGBIE+BIEAP], Human Organ-System Chart Explorer [BIEAP C12], Mammalian Organ Histology Slide Set [BIEAP C12: Stomach/Intestine/Kidney/Liver/Pancreas], Extended Invertebrate/Vertebrate 30-Specimen Spotter Pack)* |
| **TOTAL** | **135** | **103** | **155** | **88** | **38** | **12 Targeted New / Extended Interactive Modules** |

> **Key Architectural Insight:** Over **80% of TGBIE and BIEAP practicals** map directly to our existing 135 NCERT 3D laboratories! We will preserve separate board-specific titles, experiment numbering, exact PDF page citations, schemes of valuation (TGBIE 15M vs BIEAP 30M vs CBSE 30M), and board-specific observation tables while reusing proven 3D physics/chemistry/biology simulation engines wherever scientifically identical.

---

## 2. Detailed Subject-by-Subject Mapping

### 2.1 PHYSICS (NCERT 35 vs TGBIE 20 vs BIEAP 20)

| # | TGBIE Practical | BIEAP Practical | Existing NCERT Master ID | Mapping Class | Action Required |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | C11 P-1: Vernier Calipers — Volume of Metal Cylinder (PDF pp. 8–10) | C11 Exp 1: Vernier Callipers — Sphere/Cylinder/Block Mass (PDF pp. 9–16) | `phy-11-vernier-calipers` | **Exact Match** | Reuse 3D engine; add TGBIE cylinder-only & BIEAP mass-from-density presets |
| 2 | C11 P-2: Screw Gauge — Cross-Sectional Area to 3 Sig. Figs (PDF pp. 11–13) | C11 Exp 2: Screw Gauge — Wire Diameter & Glass Plate Thickness (PDF pp. 17–23) | `phy-11-screw-gauge` | **Exact Match** | Reuse 3D engine; include $A=\pi R^2$ 3-sig-fig output for TGBIE |
| 3 | — *(Not in TGBIE C11 2026–27)* | C11 Exp 3: Physical Balance — Mass to 1 mg & Volume (PDF pp. 24–27) | `phy-11-beam-balance` | **Equivalent (Adapt)** | Reuse `phy-11-beam-balance`; add 10 mg rider resting-point ($RP$) calculation & $V=m/\rho$ for BIEAP |
| 4 | C11 P-3: Parallelogram Law of Vectors — Weight of Stone (PDF pp. 14–17) | C11 Exp 5: Concurrent Forces — Parallelogram & Triangle Law + RD/Vol (PDF pp. 33–37) | `phy-11-parallelogram-forces` | **Exact Match / Adapt** | Reuse 3D Gravesand's board; add Triangle Law & submerged stone RD mode for BIEAP |
| 5 | C11 P-4: Simple Pendulum & $g$ + % Error (PDF pp. 18–20)<br>C11 P-5: Second's Pendulum $L–T$ & $L–T^2$ (PDF pp. 21–23) | C11 Exp 4: Simple Pendulum — $g$, $l–T^2$ & Seconds Pendulum (PDF pp. 28–32) | `phy-11-simple-pendulum` | **Exact Match** | Reuse 3D engine; expose as 2 separate entries (P-4 & P-5) for TGBIE and 1 combined entry (Exp 4) for BIEAP |
| 6 | C11 P-6: Force Constant of a Spring — Static Load vs Extension (PDF pp. 24–25) | C11 Exp 6: Force Constant & Effective Mass via Oscillations $T^2–m$ (PDF pp. 38–43) | `phy-11-hookes-law-spring` | **Exact Match / Adapt** | Reuse 3D helical spring; ensure both static $k=Mg/e$ (TGBIE) and dynamic $T^2–m$ (BIEAP/NCERT) modes are selectable |
| 7 | C11 P-7: Surface Tension by Capillary Rise (PDF pp. 26–27) | C11 Exp 7: Surface Tension of Water by Capillary Rise (PDF pp. 44–47) | `phy-11-surface-tension` | **Exact Match** | Reuse 3D capillary + travelling microscope lab |
| 8 | **C11 P-8: Archimedes Principle — Relative Density of a Stone** (PDF pp. 28–29) | — *(Covered via Exp 5 Concurrent Forces in BIEAP)* | *None* | **UNIQUE (TGBIE)** | **BUILD NEW 3D SIM:** Spring balance + stone suspended in air ($W_1$) & immersed in water beaker ($W_2$), computing $RD = W_1/(W_1-W_2)$ |
| 9 | C11 P-9: Newton's Law of Cooling — Cooling Curve of Water (PDF pp. 30–31) | — *(Not in BIEAP 20)* | `phy-11-newtons-cooling` | **Exact Match** | Reuse 3D cooling-curve lab with TGBIE 200 mL beaker + 5-min step preset |
| 10 | C11 P-10: Boyle's Law — Quill Tube $h–1/l$ & Atmospheric Pressure $H$ (PDF pp. 32–34) | C11 Exp 9: Boyle's Law — Quill Tube $h–1/l$ & $H$ (PDF pp. 52–56) | `phy-11-boyles-law` | **Equivalent (Adapt)** | Add **Quill Tube inclination mode** (Hg pellet vertical height $h$ vs air column $1/l$ intercept $-H$) alongside NCERT Boyle's law apparatus |
| 11 | — *(Not in TGBIE C11 2026–27)* | **C11 Exp 8: Apparent Expansion of a Liquid** — Specific Gravity Bottle $\gamma_a$ & $\gamma_r$ (PDF pp. 48–51) | *None* | **UNIQUE (BIEAP)** | **BUILD NEW 3D SIM:** Specific gravity bottle, water bath heater, thermometer & mass weighings ($m_1, m_2, m_3$) to compute $\gamma_a$ and $\gamma_r = \gamma_a + 3\alpha_g$ |
| 12 | — *(Not in TGBIE C11 2026–27)* | C11 Exp 10: Specific Heat of a Solid by Method of Mixtures (PDF pp. 57–60) | `phy-11-specific-heat` | **Exact Match** | Reuse 3D calorimeter method-of-mixtures lab |
| 13 | C12 Plan #1: Velocity of Sound by Resonance Apparatus (PDF p. 2) | C12 Exp 11: Velocity of Sound at $0^\circ\text{C}$ & Tuning Fork Comparison (PDF pp. 61–65) | `phy-11-resonance-tube` | **Exact Match** | Reuse 3D resonance column lab (note: Class 11 in NCERT, Class 12 in TGBIE & BIEAP) |
| 14 | C12 Plan #2: Focal Length of Concave Mirror (PDF p. 2) | C12 Exp 12: Focal Length of Concave Mirror (PDF pp. 66–69) | `phy-12-concave-mirror-uv` | **Exact Match** | Reuse 3D optical bench concave mirror lab |
| 15 | C12 Plan #3: Focal Length of Convex Lens (PDF p. 3) | C12 Exp 13: Focal Length of Convex Lens incl. Conjugate Foci (PDF pp. 70–74) | `phy-12-convex-lens-uv` | **Exact Match / Adapt** | Reuse 3D convex lens lab; add conjugate foci $f=(D^2-d^2)/4D$ calculation mode |
| 16 | **C12 Plan #6: Magnetic Lines of Force** (PDF p. 5) | **C12 Exp 14: Mapping Magnetic Field Lines & Neutral Points** (PDF pp. 75–78) | *None* | **UNIQUE (TGBIE + BIEAP)** | **BUILD NEW 3D SIM:** Interactive drawing board, bar magnet (N→S and N→N orientations), draggable compass needle tracing field lines, locating null points & computing magnetic moment $M$ |
| 17 | C12 Plan #4: Refractive Index of Prism (PDF p. 3) | C12 Exp 15: Refractive Index of Prism via $i–d$ Curve (PDF pp. 79–82) | `phy-12-glass-prism-deviation` | **Exact Match** | Reuse 3D prism spectrometer/pin-method lab |
| 18 | **C12 Plan #8: Tangent Galvanometer** (PDF p. 6) | **C12 Exp 16: Tangent Galvanometer** ($I = K\tan\theta$ & Reduction Factor $K$, PDF pp. 83–86) | *None* | **UNIQUE (TGBIE + BIEAP)** | **BUILD NEW 3D SIM:** 3D Tangent Galvanometer circular coil aligned in magnetic meridian, commutator reversing switch, rheostat, ammeter, and $\theta_1$–$\theta_4$ compass deflection readings |
| 19 | C12 Plan #7: Ohm's Law (PDF p. 5) | **C12 Exp 17: Ohm's Law Verification via $R–\cot\theta$ Graph** (PDF pp. 87–89) | `phy-12-ohms-law-resistivity` *(partial)* | **Board-Distinct Method** | **BUILD NEW MODE (on TG engine):** Verify Ohm's law using Tangent Galvanometer + Resistance Box plotting $R$ vs $\cot\theta$ and reading negative intercept $-(r+G)$ |
| 20 | C12 Plan #5: Meter Bridge (PDF p. 4) | C12 Exp 18: Meter Bridge — Specific Resistance & Series/Parallel Laws (PDF pp. 90–94) | `phy-12-metre-bridge-resistivity`, `phy-12-metre-bridge-combination` | **Exact Match** | Reuse both 3D Metre Bridge labs |
| 21 | C12 Plan #9: P-N Junction Diode (PDF p. 6) | C12 Exp 19: Junction Diode $I–V$ Characteristics (PDF pp. 95–98) | `phy-12-pn-junction-diode` | **Exact Match** | Reuse 3D p-n diode lab |
| 22 | C12 Plan #10: Transistor Characteristics (PDF p. 6) | C12 Exp 20: CE Transistor Input, Output & Transfer Characteristics (PDF pp. 99–107) | `phy-12-npn-transistor` | **Exact Match** | Reuse 3D CE transistor lab |

---

### 2.2 CHEMISTRY (NCERT 36 vs TGBIE C11 Full vs BIEAP C11 & C12 Full)

> **TGBIE Class 12 Note:** Official TGBIE 2nd Year Chemistry Lab Manual & Annual Plan are unavailable on `tgbienew.cgg.gov.in` and therefore omitted from this mapping until published.

| Board Practical | Existing NCERT Master ID | Mapping Class | Notes / Adaptation |
| :--- | :--- | :--- | :--- |
| TGBIE C11 Ch. 2 (A & B: 8 techniques) / BIEAP C11 Ch. 2 (10 techniques) | `chem-11-e01-basic-lab-techniques` | **Exact Match** | Reuse 3D bench (glass cutting, bending, jet, cork boring, heating, filtration, volume measurement) |
| BIEAP C11 Exp 3.1, 3.2, 3.3 (MP, BP, Crystallisation) | `chem-11-e02-melting-point`, `chem-11-e03-boiling-point`, `chem-11-e04-crystallisation` | **Exact Match** | Reuse directly |
| BIEAP C11 Exp 4.1–4.5 (pH of solutions, fruit juices, dilution, strong vs weak acid, titration) | `chem-11-ph-indicators`, `chem-11-e06-strong-vs-weak-acid-ph`, `chem-11-e07-ph-titration-curve` | **Exact Match** | Reuse directly (Exp 4.1–4.3 covered in `chem-11-ph-indicators`) |
| BIEAP C11 Exp 5.1 & 5.2 ($\text{Fe}^{3+}/\text{SCN}^-$ & $[\text{Co(H}_2\text{O)}_6]^{2+}/\text{Cl}^-$ equilibrium) | `chem-11-e09-fe-scn-equilibrium`, `chem-11-e10-cobalt-chloride-equilibrium` | **Exact Match** | Reuse directly |
| BIEAP C11 Ch. 6 (6.2–6.6: Oxalic Acid / NaOH & $\text{Na}_2\text{CO}_3$ / HCl titrations) | `chem-11-oxalic-acid-std-solution`, `chem-11-naoh-oxalic-titration`, `chem-11-e13-na2co3-std-solution`, `chem-11-e14-hcl-na2co3-titration` | **Exact Match** | Reuse directly |
| **TGBIE C11 Ch. 3–4 (5 Anions, 10 Cations)** & BIEAP C11 Ch. 7 / C12 Ch. 11 Salt Analysis | `chem-11-salt-analysis-basic`, `chem-12-e20-salt-analysis` | **Exact Match (Filter Preset)** | Reuse 3D Qualitative Salt Analysis lab; add TGBIE 1st Year preset restricted strictly to the 5 TGBIE anions ($\text{CO}_3^{2-}, \text{Cl}^-, \text{Br}^-, \text{NO}_3^-, \text{SO}_4^{2-}$) & 10 cations ($\text{Pb}^{2+}, \text{Cu}^{2+}, \text{Al}^{3+}, \text{Fe}^{2+}, \text{Mn}^{2+}, \text{Zn}^{2+}, \text{Ca}^{2+}, \text{Ba}^{2+}, \text{Mg}^{2+}, \text{NH}_4^+$) |
| BIEAP C11 Ch. 8 (Lassaigne's Test for N, S, Halogens) | `chem-11-e16-lassaigne-elements` | **Exact Match** | Reuse directly |
| BIEAP C12 Exp 1.1–1.3 (Sols, Dialysis, Emulsifying Agents) | `chem-12-e01-lyophilic-lyophobic-sol`, `chem-12-e02-dialysis-of-sol`, `chem-12-e03-emulsifying-agents` | **Exact Match** | Reuse directly |
| BIEAP C12 Exp 2.1, 2.2, 2.4 ($\text{Na}_2\text{S}_2\text{O}_3+\text{HCl}$, $\text{I}^-+\text{H}_2\text{O}_2$, $\text{KIO}_3+\text{Na}_2\text{SO}_3$) | `chem-12-e04-thiosulphate-hcl-kinetics`, `chem-12-e05-iodide-h2o2-kinetics`, `chem-12-e06-iodate-sulphite-clock` | **Exact Match** | Reuse directly |
| **BIEAP C12 Exp 2.3: Rate of Reaction Between $\text{KI}$ and $\text{K}_2\text{S}_2\text{O}_8$** (PDF pp. 116–117) | *None (closest: `chem-12-e05`)* | **UNIQUE (BIEAP)** | **ADD VARIANT SIM** on existing Chemical Kinetics 3D engine for $\text{KI} + \text{K}_2\text{S}_2\text{O}_8$ clock titration |
| BIEAP C12 Exp 3.1–3.3 (Enthalpy of Solution, Neutralization, Acetone–Chloroform) | `chem-12-e07-enthalpy-dissolution`, `chem-12-e08-enthalpy-neutralisation`, `chem-12-e09-enthalpy-acetone-chloroform` | **Exact Match** | Reuse directly |
| BIEAP C12 Exp 4.1 (Daniell Cell Potential) | `chem-12-e10-daniell-cell-potential` | **Exact Match** | Reuse directly |
| BIEAP C12 Exp 5.1 & 5.2 (Pigment & $\text{Pb}^{2+}/\text{Cd}^{2+}$ Paper Chromatography) | `chem-12-paper-chromatography`, `chem-12-e12-inorganic-chromatography` | **Exact Match** | Reuse directly |
| BIEAP C12 Exp 6.1–6.3 & 7.1–7.3 (Inorganic & Organic Preparations) | `chem-12-e13-double-salt-preparation`, `chem-12-e14-potassium-ferric-oxalate`, `chem-12-e15-organic-preparations` | **Exact Match** | Reuse directly |
| BIEAP C12 Ch. 8 (6 Functional Groups), Ch. 9 (Carbohydrates & Proteins), Exp 10.1–10.2 ($\text{KMnO}_4$ vs Oxalic Acid & Mohr's Salt) | `chem-12-functional-groups`, `chem-12-e17-biomolecules-tests`, `chem-12-kmno4-oxalic-acid`, `chem-12-kmno4-mohrs-salt` | **Exact Match** | Reuse directly |

---

### 2.3 BOTANY (NCERT 42 vs TGBIE 29 vs BIEAP 32)

| TGBIE / BIEAP Practical | Existing NCERT Master ID | Mapping Class | Action Required |
| :--- | :--- | :--- | :--- |
| **TGBIE C11 Dissecting Microscope** (Book p. 2 / PDF p. 9) | *None (NCERT covers Compound Microscope only)* | **UNIQUE (TGBIE)** | **BUILD NEW 3D INTERACTIVE:** Dissecting microscope (foot, limb, glass stage, mirror, rack-and-pinion arm, lens) |
| TGBIE C11 & BIEAP C11 Compound Microscope | `bio-11-ex01-compound-microscope` | **Exact Match** | Reuse flagship 14-part 3D Compound Microscope |
| TGBIE C11 & BIEAP C11 Bacteria, Fungi & Plant Groups | `bio-11-ex02-bacteria-fungi-plants` | **Exact Match** | Reuse 3D Microscopy/Specimen Lab (verify all TGBIE QB #20–28 taxa) |
| TGBIE C11 & BIEAP C11 Root / Stem / Leaf Modifications & Inflorescences | `bio-11-ex07`, `bio-11-ex08`, `bio-11-ex09`, `bio-11-ex10` | **Exact Match** | Reuse 3D Botany Dissection Labs (ensure *Vanda*, *Arachis*, *Pistia*, *Bryophyllum*, *Nepenthes*, *Euphorbia*, *Ficus* spotters included) |
| TGBIE C11 & BIEAP C11 Reproductive Parts of Flowers & Fruits | `bio-12-ex01-flower-reproductive-parts` | **Exact Match / Adapt** | Reuse; add Hesperidium (*Citrus*), Pepo (*Cucumis*), Drupe (Coconut) fruit specimen cards for TGBIE/BIEAP Class 11 |
| BIEAP C11 Pollen Germination %, Pollen Tube on Stigma, Female Gametophyte | `bio-12-ex02`, `bio-12-ex03`, `bio-12-ex05` | **Exact Match** | Reuse (Class 12 in NCERT, Class 11 in BIEAP!) |
| TGBIE C11 & BIEAP C11 Taxonomy: Fabaceae (*Tephrosia*), Solanaceae (*Datura*), Liliaceae (*Allium*) | `bio-11-ex11-flowering-plant-families` | **Exact Match** | Reuse 3D floral dissection lab with state-board exam species |
| TGBIE C11 & BIEAP C11 Herbarium Sheets & Histology (Plant Tissues) | `bio-11-ex13-herbarium-sheets`, `bio-11-ex04-plant-tissues-diversity` | **Exact Match** | Reuse (note: 10 sheets TGBIE vs 15 sheets BIEAP) |
| TGBIE C11/C12 & BIEAP C11/C12 Anatomy of Dicot/Monocot Root & Stem | `bio-11-ex12-anatomy-stem-root` | **Exact Match** | Reuse 3D sectioning/staining & microscopy lab |
| TGBIE C11 & BIEAP C11 Mitosis (Onion Root Tip) & Meiosis Slides | `bio-11-ex06`, `bio-12-ex06`, `bio-12-ex07` | **Exact Match** | Reuse directly |
| **TGBIE C11 #18 Economic Botany (6 Economic Plants: Ragi, Red Gram, Sunflower, Black Pepper, Neem, Coffee)** (Book pp. 79–81 / PDF pp. 86–88) | *None* | **UNIQUE (TGBIE)** | **BUILD NEW 3D SPECIMEN LAB:** Interactive 3D Economic Botany spotter workbench for all 6 prescribed crops with botanical name, family, useful part, active phytochemicals & uses |
| TGBIE C12 & BIEAP C12 Plant Physiology & Ecology (Osmosis, Plasmolysis, $\text{CoCl}_2$ Transpiration, Chromatography, Imbibition, Stomata, Aerobic/Anaerobic Respiration, Phototropism, Apical Dominance, Transpiration Pull, Quadrat Density/Frequency, Controlled Pollination) | `bio-11-ex15`, `bio-11-ex16`, `bio-11-ex17`, `bio-11-ex18`, `bio-11-ex19`, `bio-11-ex23`, `bio-11-ex24`, `bio-11-ex25`, `bio-12-ex12`, `bio-12-ex23`, `bio-12-ex24` | **Exact Match** | Reuse all 11 existing 3D Plant Physiology / Ecology / Pollination labs (note class-year shift: NCERT Class 11 Physiology is taught in **Class 12** in both TGBIE & BIEAP!) |

---

### 2.4 ZOOLOGY (NCERT 22 vs TGBIE C11 Full + C12 Plan vs BIEAP C11 & C12 Full)

| TGBIE / BIEAP Practical | Existing NCERT Master ID | Mapping Class | Action Required |
| :--- | :--- | :--- | :--- |
| TGBIE C11 & BIEAP C11 Compound Microscope | `bio-11-ex01-compound-microscope` | **Exact Match** | Reuse flagship 3D Compound Microscope |
| BIEAP C11 Invertebrate Slides (*Amoeba, Euglena, Paramoecium, Hydra*) | `bio-11-ex03-selected-animals` / `bio-12-ex21` | **Equivalent (Adapt)** | Reuse 3D Microscopy Workbench with dedicated 4-slide Whole Mount preset |
| TGBIE C11 & BIEAP C11 Histology Slides (Squamous, Columnar, Cartilage, Bone/Haversian, Mammal Blood Smear, Striated & Smooth Muscle) | `bio-11-ex05-animal-tissues-slide` | **Exact Match** | Reuse 3D Histology Microscopy Lab (add all 7 prescribed board slides) |
| **TGBIE C11 & BIEAP C11/C12 Animal Specimens (20 Invertebrates + 10 Vertebrates incl. *Euspongia, Aurelia, Metridium, Taenia, Nereis, Scolopendra, Julus, Aranea, Palamnaeus, Unio, Catla, Cirrhinus, Hydrophis, Naja, Vipera, Rabbit*)** | `bio-11-ex03-selected-animals` *(covers 12 NCERT taxa)* | **Partial Overlap — Extend** | **EXTEND 3D ZOOLOGY SPECIMEN ENGINE:** Add the missing TGBIE/BIEAP regional spotter taxa so all 30 prescribed specimens are interactively inspectable with 2–4 board identification points |
| **TGBIE C11 & BIEAP C11 Organ System Charts/Models (Cockroach Digestive/Nervous/Mouth Parts; Frog Digestive/Male & Female Reproductive; Earthworm Digestive/Nervous/Spermathecae)** | `bio-11-ex14-animal-morphology-models` *(external morphology only)* | **UNIQUE (TGBIE + BIEAP)** | **BUILD NEW INTERACTIVE 3D/CHART MODULE:** Non-dissection virtual organ-system model & interactive 4-part labelling lab (compliant with GoI no-dissection directive) |
| **BIEAP C12 Vertebrate (Mammalian) Histology Slides (T.S. Stomach, Intestine, Liver, Pancreas, Testis, Ovary & L.S. Kidney)** (PDF pp. 53–59) | `bio-12-ex04-mammalian-gametogenesis` *(Testis & Ovary only)* | **Partial Overlap — Extend** | **BUILD 5 NEW HISTOLOGY SLIDES** (Stomach, Intestine, Kidney, Liver, Pancreas) inside `MicroscopyWorkbench3DLab` |
| BIEAP C12 Mammalian Joints (Ball & Socket, Hinge, Pivot, Gliding) | `bio-11-ex34-human-joints` | **Exact Match** | Reuse 3D Human Joints lab (Class 11 in NCERT, Class 12 in BIEAP/TGBIE) |
| BIEAP C12 Physiology Experiments (5): Salivary Amylase on Starch, Starch Iodine Test, Glucose Benedict's Test, Lipids Ethanol Emulsion Test, Albumin Heller's $\text{HNO}_3$ Ring Test | `bio-11-ex26`, `bio-11-ex20`, `bio-11-ex22`, `bio-11-ex31` | **Exact Match** | Reuse existing 3D Biochemistry Wet Labs with 4-sample (A, B, C, D) board exam workflow |
| **BIEAP C12 Human Anatomy Charts/Models (Digestive, Arterial, Venous, Male & Female Urinogenital Systems)** (PDF pp. 80–84) | *None* | **UNIQUE (BIEAP + TGBIE C12 Plan)** | **BUILD NEW INTERACTIVE 3D/CHART MODULE:** Interactive 3D Human Organ-System Model & Exam Labelling Trainer (5 prescribed systems) |

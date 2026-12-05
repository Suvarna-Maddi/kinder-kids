# NCERT Class 11 Physics Laboratory Manual — Private Reference Library

> **PRIVATE DEVELOPER & AI AGENT REFERENCE ONLY — DO NOT EXPOSE TO PUBLIC STATIC SERVING.**

## Collection Metadata

| Field | Value |
| :--- | :--- |
| **Collection Name** | NCERT Class 11 Physics Laboratory Manual (Experiments 1–17) |
| **Education Board / Reference** | NCERT (National Council of Educational Research and Training) |
| **Class** | 11 |
| **Subject** | Physics |
| **Academic Session** | `2025–26` (verified directly from the printed session stamp on all 6 PDFs) |
| **Numbered Experiments** | 17 (Manual pages 23–124 across 102 total PDF pages) |
| **Project Module** | KinderKidsSpace — Intermediate Virtual Labs |

---

## Source Documents & Experiment Distribution

All six original NCERT Laboratory Manual PDFs have been verified directly page-by-page. The actual experiment distribution matches the expected structure completely:

| Original Filename | PDF Pages | Manual Pages | Experiment Numbers | Experiments Covered |
| :--- | :---: | :---: | :---: | :--- |
| `kelm102.pdf` | 37 | 23–59 | **1–5** | Vernier Callipers (E1), Screw Gauge (E2), Spherometer (E3), Beam Balance (E4), Parallelogram Law of Vector Addition (E5) |
| `kelm103.pdf` | 14 | 60–73 | **6–7** | Simple Pendulum L–T & L–T² Graphs (E6), Limiting Friction & Normal Reaction (E7) |
| `kelm104.pdf` | 9 | 74–82 | **8–9** | Downward Force on an Inclined Plane (E8), Young's Modulus by Searle's Apparatus (E9) |
| `kelm105.pdf` | 6 | 83–88 | **10** | Helical Spring Force Constant & Effective Mass via T²–m Oscillation Graph (E10) |
| `kelm106.pdf` | 15 | 89–103 | **11–13** | Boyle's Law P–V & P–1/V (E11), Surface Tension by Capillary Rise (E12), Viscosity via Terminal Velocity / Stokes' Law (E13) |
| `kelm107.pdf` | 21 | 104–124 | **14–17** | Newton's Law of Cooling Curve (E14), Sonometer Laws (E15), Resonance Tube Velocity of Sound (E16), Specific Heat Capacity by Method of Mixtures (E17) |

---

## Directory Structure

```text
resources/ncert/class-11/physics/
├── kelm102.pdf              # Experiments 1–5
├── kelm103.pdf              # Experiments 6–7
├── kelm104.pdf              # Experiments 8–9
├── kelm105.pdf              # Experiment 10
├── kelm106.pdf              # Experiments 11–13
├── kelm107.pdf              # Experiments 14–17
├── README.md                # This reference guide
├── experiment-index.json    # Master verified index of all 17 experiments
└── experiments/
    ├── exp-01.json          # Traceable 15-section reference for Experiment 1
    ├── ...
    └── exp-17.json          # Traceable 15-section reference for Experiment 17
```

---

## Purpose of This Reference Library

This directory serves as the permanent, traceable scientific specification library for developers and AI coding agents implementing interactive virtual practicals for:

```text
3D Labs
  → Intermediate Labs
    → NCERT
      → Class 11
        → Physics
          → Experiment Catalogue
            → Experiment 1 to Experiment 17
```

Each experiment in this library is intended to be transformed into a rich **interactive virtual laboratory** — **not** a raw PDF viewer — supporting:

- Original structured experiment guides (Aim, Apparatus, Theory, Formulae, Procedure, Precautions, Sources of Error)
- Custom apparatus illustrations and 2D/3D interactive simulations
- Interactive observation tables with input validation
- Validated scientific calculators (no arbitrary user-evaluated expressions)
- Live graph plotting (for Experiments 6, 7, 8, 9, 10, 11, 13, 14, 15)
- Board-configurable Practical Record Book templates & Viva Voce practice

---

## Instructions for Developers & AI Coding Agents

1. **Start from `experiment-index.json`**: Read [experiment-index.json](./experiment-index.json) to locate any experiment's official number, verbatim Aim, source PDF filename, exact PDF/manual page range, graph requirement, and recommended simulation style.
2. **Use traceable per-experiment files**: Open `experiments/exp-XX.json` when building a simulation, calculator, or observation table. Each section records the exact `pdf_pages` from which it was extracted and explicitly stores `null` when a section is absent in the NCERT manual — **never fabricate missing sections as official NCERT text**.
3. **Consult original PDFs for diagrams & tables**: Refer directly to the listed `pdf_pages` in `kelm102.pdf`–`kelm107.pdf` when designing apparatus diagrams, observation table columns, and expected graph shapes.
4. **Preserve scientific terminology & units**: Keep SI/CGS conventions, least counts, zero-error sign rules, and formula symbols consistent with the source manual.
5. **Known source manual note**: In `kelm107.pdf` (PDF p. 16, Manual p. 119), Experiment 17's printed Aim contains a minor typographical slip (`"a given (i) and solid (ii) a liquid"`). The verbatim text is preserved in `aim_verbatim` while the normalized index title reads `"(i) Solid and (ii) Liquid"`.

---

## Copyright, Licensing & Access Protection

- **Private by default**: The `resources/` directory sits outside `public/` and `src/assets/` and is **not** copied into `.output/public` or served as static website files by Vite or Nitro.
- **Do not serve or expose raw PDFs publicly**: Never move or duplicate these PDFs into `public/`, `src/assets/`, or any unauthenticated download endpoint.
- **Do not copy entire manual pages verbatim into public frontend content**: Author original educational explanations, original diagrams, original interactive simulations, and verified calculation models inspired by the curriculum structure.
- **Verify permissions before redistribution**: Do not assume publicly downloadable NCERT PDFs carry unrestricted republication rights; verify official NCERT copyright and licensing terms before offering any direct PDF downloads to end users.

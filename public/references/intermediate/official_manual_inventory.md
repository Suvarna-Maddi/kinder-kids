# Official Intermediate Practical Manual Inventory (TGBIE & BIEAP)

**Prepared for:** KinderKidsSpace Intermediate Virtual Laboratories  
**Verification Date:** December 2026  
**Policy:** Primary official board publications only. All downloaded PDFs are preserved unmodified under `public/references/intermediate/`. Unavailable official PDFs are explicitly marked as missing — no third-party notes, coaching materials, or fabricated procedures have been substituted.

---

## 1. Executive Summary

| Board | Issuing Authority | Official Portal / API Verified | PDFs Downloaded | Subjects Covered (Full Manuals) | Years Covered (Full Manuals) | Missing Official PDFs |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **TGBIE** (Telangana) | Telangana Board of Intermediate Education, Hyderabad | `https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/` (live portal for `tgbie.cgg.gov.in`) | **10** (4 Lab Manuals + 1 Official Practical Reform Circular + 5 Annual Academic Plans) | Physics, Chemistry, Botany, Zoology (**Class 11 / 1st Year 2026–27 Revised Editions**) | **Class 11 (Full Lab Manuals)**; Class 12 practical schedules via Official 2026–27 Annual Academic Plans (Physics, Botany, Zoology) | 2nd Year standalone Lab Manuals (Physics, Chemistry, Botany, Zoology); Annual Academic Plans for Physics I, Chemistry I, Chemistry II |
| **BIEAP** (Andhra Pradesh) | Board of Intermediate Education, Andhra Pradesh, Tadepalli / Vijayawada | `https://bie.ap.gov.in/` (redirect from `bieap.apcfss.in`) via public API `https://bieapi.apcfss.in/apbie/header-services/labmanualpaths/{sno}` | **4** (Combined 1st & 2nd Year English-Medium Practical Manuals) | Physics, Chemistry, Botany, Zoology (**Combined 1st Year + 2nd Year**) | **Class 11 & Class 12 (Complete 2-Year Coverage)** | Separate `getsyllabusdataview/{59,60,72,73,74,75}` Practical Question Bank downloads returned 0 bytes unauthenticated (note: full Question Banks & Schemes of Valuation are already embedded inside the 4 official manuals) |

---

## 2. Downloaded & Verified Official Documents

### 2.1 Telangana — TGBIE (`public/references/intermediate/TGBIE/`)

| # | Local Path | Official Filename & Source URL | Authority & Edition | Academic Year | Coverage | Size / Pages | Text Extraction & Verification Status |
| :---: | :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| 1 | `TGBIE/Circular-1.pdf` | `Circular-1.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/Circular-1.pdf) | TGBIE ERTW (`File No. TGBIE-ERTW/REVS/1/2024-ERTW`, signed `01-10-2026`) | 2026–27 | Policy Circular introducing **15-mark External Practical Exams in 1st Year Sciences** (60M Theory + 15M Practical) | 1.2 MB / 2 pp. | Scanned PDF; visually verified via rendered PNGs — **VERIFIED OFFICIAL** |
| 2 | `TGBIE/Class-11/Physics/First_Year_Intermediate_Physics_Lab_Manual.pdf` | `First_Year_Intermediate_Physics_Lab_Manual.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/First_Year_Intermediate_Physics_Lab_Manual.pdf) | TGBIE, Hyderabad (2026–27 Revised Edition; Ed. Dr. B. Venkatram Reddy, Kakatiya Univ.) | 2026–27 | **Class 11 (1st Year) Physics** — 10 Practicals, Scheme of Valuation (15M, book p. 28 / PDF p. 35), Syllabus (book p. 29 / PDF p. 36) | 16.6 MB / 44 pp. | 32 text pages + image appendix pages visually verified — **VERIFIED OFFICIAL** |
| 3 | `TGBIE/Class-11/Chemistry/First_Year_Intermediate_Chemistry_Lab_Manual.pdf` | `First_Year_Intermediate_Chemistry_Lab_Manual.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/First_Year_Intermediate_Chemistry_Lab_Manual.pdf) | TGBIE, Hyderabad (2026–27 Revised Edition; ERTW TGBIE) | 2026–27 | **Class 11 (1st Year) Chemistry** — Ch. 1 Intro, Ch. 2 Basic Lab Techniques (8 techniques), Ch. 3–4 Qualitative Inorganic Analysis (5 Anions, 10 Cations), Syllabus (book p. 66 / PDF p. 73), MQP & Scheme (15M, book p. 70 / PDF p. 77) | 37.7 MB / 87 pp. | Image-rendered pages; TOC, Syllabus & MQP visually verified via PNGs — **VERIFIED OFFICIAL** |
| 4 | `TGBIE/Class-11/Botany/First_Year_Intermediate_Botany_Lab_Manual1.pdf` | `First_Year_Intermediate_Botany_Lab_Manual1.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/First_Year_Intermediate_Botany_Lab_Manual1.pdf) | TGBIE, Hyderabad (2026–27 Revised Edition; Ed. Dr. A. Sabitha Rani, Osmania Univ.) | 2026–27 | **Class 11 (1st Year) Botany** — Microscopes (Dissecting & Compound), Plant Diversity, Morphology, Flowers/Fruits, Taxonomy (3 families), Histology, Anatomy (4 sections), Cell Biology, Economic Botany (6 plants), MQP (15M, book p. 82 / PDF p. 89), Question Bank (36 items, book p. 83 / PDF p. 90) | 57.2 MB / 98 pp. | 89 text pages + TOC/MQP visually verified — **VERIFIED OFFICIAL** |
| 5 | `TGBIE/Class-11/Zoology/First_Year_Intermediate_Zoology_Lab_Manual.pdf` | `First_Year_Intermediate_Zoology_Lab_Manual.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/First_Year_Intermediate_Zoology_Lab_Manual.pdf) | TGBIE, Hyderabad (2026–27 Revised Edition; Ed. Dr. J. Venkateshwara Rao, Osmania Univ.) | 2026–27 | **Class 11 (1st Year) Zoology** — Compound Microscope, 6 Cockroach/Frog System Charts, 20 Invertebrate Specimens, 10 Vertebrate Specimens, 7 Histology Slides, MQP & Scheme (15M, book p. 48 / PDF p. 56), Question Bank (43 items, book pp. 49–50 / PDF pp. 57–58) | 26.9 MB / 65 pp. | 56 text pages cleanly extracted — **VERIFIED OFFICIAL** |
| 6 | `TGBIE/Class-11/Botany/Academic_Annual_Plan_Botany_I.pdf` | `Academic_Annual_Plan_Botany_I.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/Academic_Annual_Plan_Botany_I.pdf) | TGBIE, Hyderabad | 2026–27 | Class 11 Botany Annual Plan listing 18 scheduled practical units (`#1`–`#18`) | 543 KB / 7 pp. | 7/7 text pages — **VERIFIED OFFICIAL** |
| 7 | `TGBIE/Class-11/Zoology/Academic_Annual_Plan_Zoology_I.pdf` | `Academic_Annual_Plan_Zoology_I.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/Academic_Annual_Plan_Zoology_I.pdf) | TGBIE, Hyderabad | 2026–27 | Class 11 Zoology Annual Plan listing scheduled practical chart/specimen/slide blocks | 570 KB / 6 pp. | 6/6 text pages — **VERIFIED OFFICIAL** |
| 8 | `TGBIE/Class-12/Physics/Academic_Annual_Plan_Physics_II.pdf` | `Academic_Annual_Plan_Physics_II.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/Academic_Annual_Plan_Physics_II.pdf) | TGBIE, Hyderabad | 2026–27 | Class 12 Physics Annual Plan enumerating **10 Second Year Practicals** (`#1`–`#10`, PDF pp. 2–6) | 1.56 MB / 7 pp. | 7/7 text pages — **VERIFIED OFFICIAL** |
| 9 | `TGBIE/Class-12/Botany/Academic_Annual_Plan_Botany_II.pdf` | `Academic_Annual_Plan_Botany_II.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/Academic_Annual_Plan_Botany_II.pdf) | TGBIE, Hyderabad | 2026–27 | Class 12 Botany Annual Plan enumerating **11 Second Year Practicals** (`#1`–`#6` student-performed, `#7`–`#11` demo/activity, PDF pp. 1–5) | 541 KB / 6 pp. | 6/6 text pages — **VERIFIED OFFICIAL** |
| 10 | `TGBIE/Class-12/Zoology/Academic_Annual_Plan_Zoology_II.pdf` | `Academic_Annual_Plan_Zoology_II.pdf` — [Source](https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/Academic_Annual_Plan_Zoology_II.pdf) | TGBIE, Hyderabad | 2026–27 | Class 12 Zoology Annual Plan listing practical blocks (Charts: Cockroach, Human Anatomy, Earthworm; Specimens/Joints/Slides; Physiology Experiments) | 580 KB / 8 pp. | 8/8 text pages — **VERIFIED OFFICIAL** |

### 2.2 Andhra Pradesh — BIEAP (`public/references/intermediate/BIEAP/`)

> **Coverage Note:** Each BIEAP English-Medium Practical Manual is an official **combined single-volume publication covering BOTH First Year (Class 11) and Second Year (Class 12)**. Per folder rules, each unmodified PDF is saved under `BIEAP/Class-11/<Subject>/` and explicitly cross-referenced for Class 12 in `official_source_manifest.json`.

| # | Local Path | Official Source API URL | Authority & Edition | Portal Upload / Academic Scope | Coverage | Size / Pages | Verification Status |
| :---: | :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| 11 | `BIEAP/Class-11/Physics/BIEAP_Physics_Lab_Manual_EM.pdf` | [labmanualpaths/1](https://bieapi.apcfss.in/apbie/header-services/labmanualpaths/1) | BIEAP, Tadepalli, Guntur (1st Ed. 2013, **Reprint 2023**; Ed. Dr. M. Salagram) | Active on `bie.ap.gov.in` (uploaded 2026-03-24) | **Class 11 (Expts 1–10) & Class 12 (Expts 11–20)** + MQP & Scheme of Valuation (30M, book p. 100 / PDF p. 108) + 38-item Practical Question Bank (book pp. 101–103 / PDF pp. 109–111) | 12.2 MB / 112 pp. | 110/112 text pages cleanly extracted — **VERIFIED OFFICIAL** |
| 12 | `BIEAP/Class-11/Chemistry/BIEAP_Chemistry_Lab_Manual_EM.pdf` | [labmanualpaths/3](https://bieapi.apcfss.in/apbie/header-services/labmanualpaths/3) | BIEAP, Tadepalli, Guntur (1st Ed. 2013, **Reprint 2023**; Ed. Prof. M. Adinarayana) | Active on `bie.ap.gov.in` (uploaded 2026-03-24) | **Class 11 (Ch. 1–8 + Projects)** & **Class 12 (Ch. 1–11 + Projects)** + Appendix I MQP & Scheme of Valuation (30M, book pp. 183–186 / PDF pp. 197–200) + Appendix II Reagents (book pp. 187–192 / PDF pp. 201–206) | 15.7 MB / 208 pp. | 203/208 text pages cleanly extracted — **VERIFIED OFFICIAL** |
| 13 | `BIEAP/Class-11/Botany/BIEAP_Botany_Lab_Manual_EM.pdf` | [labmanualpaths/5](https://bieapi.apcfss.in/apbie/header-services/labmanualpaths/5) | BIEAP, Tadepalli, Guntur (1st Ed. 2013, **Reprint 2023**; Ed. Prof. S. Seeta Ram Rao) | Active on `bie.ap.gov.in` (uploaded 2026-03-24) | **Class 11 (21 syllabus units)** & **Class 12 (12 physiology/ecology experiments + Controlled Pollination activity)** + Practical Syllabus (book pp. 107–108 / PDF pp. 117–118) + Scheme of Valuation (30M, book p. 109 / PDF p. 119) | 57.2 MB / 120 pp. | 118/120 text pages cleanly extracted — **VERIFIED OFFICIAL** |
| 14 | `BIEAP/Class-11/Zoology/BIEAP_Zoology_Lab_Manual_EM.pdf` | [labmanualpaths/7](https://bieapi.apcfss.in/apbie/header-services/labmanualpaths/7) | BIEAP, Tadepalli, Guntur (1st Ed. 2013, **Reprint 2023**; Ed. Prof. V. Vanita Das) | Active on `bie.ap.gov.in` (uploaded 2026-03-24) | **Class 11** (Microscope, 4 Invertebrate Slides, 8 Histology Slides, 19 Invertebrate Specimens, 6 Earthworm/Cockroach Charts) & **Class 12** (7 Mammalian Slides, 10 Vertebrate Specimens, 4 Joints, 5 Physiology Experiments, 5 Human Anatomy Charts) + 68-item Practical Question Bank (book pp. 73–75 / PDF pp. 85–87) + Scheme of Valuation (30M w.e.f. March 2022, book p. 76 / PDF p. 88) | 49.1 MB / 88 pp. | 84/88 text pages cleanly extracted — **VERIFIED OFFICIAL** |

---

## 3. Explicitly Missing / Unavailable Official Documents

Per project verification rules, the following official documents were actively searched on the respective government portals and **could not be retrieved**; no third-party replacements have been substituted:

| Board | Target Document | Attempted Official Source(s) | Exact Failure / Availability Finding |
| :--- | :--- | :--- | :--- |
| **TGBIE** | Standalone **Second Year (Class 12) Lab Manuals** for Physics, Chemistry, Botany, and Zoology | `https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/` (and legacy `tgbie.cgg.gov.in`) | TGBIE currently publishes only the 2026–27 Revised **First Year** Lab Manuals on its public portal (reforms began with 1st Year in AY 2026–27 per `Circular-1.pdf`). Standalone `Second_Year_Intermediate_*_Lab_Manual.pdf` URLs returned HTTP 404/500. Class 12 practical topic lists for Physics, Botany, and Zoology are partially documented via TGBIE's official 2026–27 Annual Academic Plans (above). |
| **TGBIE** | `Academic_Annual_Plan_Physics_I.pdf`, `Academic_Annual_Plan_Chemistry_I.pdf`, `Academic_Annual_Plan_Chemistry_II.pdf` | `https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/` | Chemistry I & II Annual Academic Plans returned HTTP 404/500; Physics I Annual Plan returned HTTP error during retrieval (note: First Year Physics syllabus & annual plan are already embedded inside `First_Year_Intermediate_Physics_Lab_Manual.pdf`). **TGBIE Class 12 Chemistry** therefore has NO official TGBIE PDF currently downloadable. |
| **BIEAP** | Standalone Syllabus & 2nd Year Practical Question Bank PDFs (`sno 59, 60, 72, 73, 74, 75`) | `https://bieapi.apcfss.in/apbie/header-services/getsyllabusdataview/{sno}` | Metadata exists in `getsyllabusdata`, but unauthenticated GET returned 0-byte responses (empty files removed). **Impact is minimal:** the 4 downloaded official BIEAP Practical Manuals already contain the complete official Syllabi, Schemes of Valuation, and full Practical Question Banks (Physics 38 Qs, Chemistry 30M Scheme, Botany Syllabus + Scheme, Zoology 68 Qs + Scheme). |

---

## 4. Official Practical Examination & Record-Book Guidelines Summary

### TGBIE (Telangana — 1st Year Reformed Scheme w.e.f. AY 2026–27)
Verified from `Circular-1.pdf` (`01-10-2026`) and all four 2026–27 1st Year Lab Manuals:
- **Marks Split:** Theory 60 Marks + **External Practical Exam 15 Marks** (Time: **1½ hours**).
- **Physics (15M, Book p. 28 / PDF p. 35):** Formula & Procedure (3) + Tables (1) + Precautions (2) + Observations (2) + Calculations/Graph/Result (3) + Viva-Voce (2) + Record (2).
- **Chemistry (15M, Book p. 70 / PDF p. 77):** Salt Qualitative Analysis — Preliminary Tests (2) + Anion Identification (4) + Cation Group & Confirmation (3) + Correct Salt Report (1) + Record (3) + Viva-Voce (2). (Only water-soluble salts; min. 12 salts per batch of 20.)
- **Botany (15M, Book p. 82 / PDF p. 89):** Twig A Taxonomy/Floral Diagram & Formula (4) + T.S. Slide B Anatomy (3) + Spotters C, D, E (3×1 = 3) + Record (2) + Herbarium (1; min. 10 herbarium sheets) + Viva-Voce (2).
- **Zoology (15M, Book p. 48 / PDF p. 56):** 1 Displayed System Chart/Model (3) + 4 Spotters A–D (4×2 = 8) + Viva-Voce (2) + Record (2). *(Dissections are prohibited per Government of India directive.)*

### BIEAP (Andhra Pradesh — Combined 2-Year Scheme, IPE 30 Marks)
Verified from the 4 official BIEAP Reprint 2023 Practical Manuals:
- **Time & Max Marks:** **3 Hours**, **30 Marks** (conducted at end of 2nd Year covering both 1st & 2nd Year practicals).
- **Physics (30M, Book p. 100 / PDF p. 108):** Formula & Procedure (5) + Tabular Form, Observations & Graph (8) + Calculations, Result & Units (6) + Precautions (2) + Viva-Voce (5) + Certified Record (4; 1M per 5 experiments).
- **Chemistry (30M, Book pp. 183–186 / PDF pp. 197–200):** I. Qualitative Salt Analysis (10) + II. Titrimetric Analysis (8) + III. One of Organic Functional Group / Colloidal Sols / Chromatography / Carbohydrates or Proteins (6) + Viva-Voce (2) + Project Work (2) + Record (2).
- **Botany (30M, Book p. 109 / PDF p. 119):** I. Twig A Taxonomy (6) + II. T.S. Slide B Anatomy (6) + III. Physiology Experiment C (6) + IV. Spotters D, E, F, G, H (5×1 = 5) + V. Record (5) + Herbarium (2; min. 15 sheets).
- **Zoology (30M, w.e.f. March 2022, Book p. 76 / PDF p. 88):** I. System Model/Chart/Projection (6) + II. Physiology Experiment on Samples A–D (5) + III. 7 Spotters A–G (7×2 = 14) + IV. Record (5).

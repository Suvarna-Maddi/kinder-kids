// data/sampleBoards.ts
// Verified Official Education Board Registry for Intermediate Virtual Labs (Class 11 & Class 12).
// ONLY boards with downloaded, verified official board practical manuals/syllabi are published here
// (NO unverified draft boards and NO cloned NCERT experiment counts across state boards!).

import { EducationBoard, BoardSubject } from "../types/intermediate";

export function buildBoardSubjects(boardId: string, combinesBiology: boolean): BoardSubject[] {
  const base: BoardSubject[] = [
    {
      id: `${boardId}-physics`,
      boardId,
      subjectKey: "physics",
      displayName: "Physics",
      includedTags: ["physics"],
      description: "Mechanics, optics, electricity, magnetism, waves, and precision measurement instruments.",
      accentColor: "#2563eb",
      displayOrder: 1,
    },
    {
      id: `${boardId}-chemistry`,
      boardId,
      subjectKey: "chemistry",
      displayName: "Chemistry",
      includedTags: ["chemistry"],
      description: "Volumetric titrations, qualitative salt analysis, chromatography, thermochemistry & kinetics.",
      accentColor: "#059669",
      displayOrder: 2,
    },
  ];

  if (combinesBiology) {
    base.push({
      id: `${boardId}-biology`,
      boardId,
      subjectKey: "biology",
      displayName: "Biology",
      includedTags: ["botany", "zoology"],
      description: "Combined Botany & Zoology practicals: microscopy, physiology, genetics, and specimen spotting.",
      accentColor: "#7c3aed",
      displayOrder: 3,
    });
  } else {
    base.push(
      {
        id: `${boardId}-botany`,
        boardId,
        subjectKey: "botany",
        displayName: "Botany",
        includedTags: ["botany"],
        description: "Plant anatomy, histology slides, osmosis, transpiration, photosynthesis, taxonomy & economic botany.",
        accentColor: "#16a34a",
        displayOrder: 3,
      },
      {
        id: `${boardId}-zoology`,
        boardId,
        subjectKey: "zoology",
        displayName: "Zoology",
        includedTags: ["zoology"],
        description: "Animal diversity spotters, organ-system charts, mammalian histology, joints & physiology experiments.",
        accentColor: "#db2777",
        displayOrder: 4,
      }
    );
  }
  return base;
}

export const INITIAL_EDUCATION_BOARDS: EducationBoard[] = [
  {
    id: "board-cbse",
    code: "CBSE",
    name: "Central Board of Secondary Education (NCERT)",
    shortName: "CBSE / NCERT",
    region: "National (India)",
    description:
      "All 135 verified official NCERT Class 11 & 12 Laboratory Manual practicals cross-referenced with the CBSE 2026–27 Senior Secondary Practical Syllabi (Physics 35, Chemistry 36, Biology 64).",
    accentColor: "#2563eb",
    badgeBg: "#eff6ff",
    combinesBiology: true,
    curriculumVersion: "NCERT Lab Manuals + CBSE 2026–27 Syllabus (Verified)",
    verificationStatus: "verified_official",
    isPublished: true,
    levels: [
      {
        id: "cbse-11",
        boardId: "board-cbse",
        yearNumber: 11,
        label: "Class 11",
        shortLabel: "Class 11",
        subtitle: "67 Official NCERT Practicals — Physics (17), Chemistry (16), Biology (34).",
      },
      {
        id: "cbse-12",
        boardId: "board-cbse",
        yearNumber: 12,
        label: "Class 12",
        shortLabel: "Class 12",
        subtitle: "68 Official NCERT & CBSE Practicals — Physics (18), Chemistry (20), Biology (30).",
      },
    ],
    subjects: buildBoardSubjects("board-cbse", true),
    examRule: {
      id: "rule-cbse",
      boardId: "board-cbse",
      curriculumVersion: "NCERT Lab Manuals + CBSE 2026–27 Syllabus",
      practicalPatternNote:
        "30 Marks Practical (3 Hours) + 70 Marks Theory across Physics, Chemistry & Biology (verified from official CBSE 2026–27 Senior Secondary Practical Syllabi).",
      totalPracticalMarks: 30,
      internalMarks: null,
      externalMarks: 30,
      hasYear1PracticalExam: true,
      hasYear2PracticalExam: true,
      combinedTwoYearExam: false,
      recordBookNote: "Practical file with observations, graphs, and investigatory project per CBSE 2026–27 guidelines.",
      vivaRequirementNote: "Experiment-linked viva voce assessed alongside practical demonstration and spotting.",
      verificationStatus: "verified_official",
    },
  },
  {
    id: "board-tgbie",
    code: "TGBIE",
    name: "Telangana Board of Intermediate Education",
    shortName: "Telangana (TGBIE)",
    region: "Telangana",
    description:
      "Verified official TGBIE 2026–27 Revised First Year Lab Manuals (15-Mark External Practicals per Circular-1 dt. 01-10-2026) and Official 2026–27 Second Year Annual Academic Plans with separate Botany & Zoology labs.",
    accentColor: "#059669",
    badgeBg: "#ecfdf5",
    combinesBiology: false,
    curriculumVersion: "TGBIE 2026–27 Official Manuals & Annual Plans (Verified)",
    verificationStatus: "verified_official",
    isPublished: true,
    levels: [
      {
        id: "tgbie-1",
        boardId: "board-tgbie",
        yearNumber: 11,
        label: "First Year (Intermediate)",
        shortLabel: "1st Year",
        subtitle: "31 Official 2026–27 Revised Practicals (15M External Exam) — Physics (10), Chemistry (2), Botany (14), Zoology (5).",
      },
      {
        id: "tgbie-2",
        boardId: "board-tgbie",
        yearNumber: 12,
        label: "Second Year (Intermediate)",
        shortLabel: "2nd Year",
        subtitle: "24 Official 2026–27 Annual Plan Practicals — Physics (10), Botany (11), Zoology (3). (2nd Yr Chemistry manual pending on tgbienew.cgg.gov.in.)",
      },
    ],
    subjects: buildBoardSubjects("board-tgbie", false),
    examRule: {
      id: "rule-tgbie",
      boardId: "board-tgbie",
      curriculumVersion: "TGBIE 2026–27 Official Manuals & Circular-1 (01-10-2026)",
      practicalPatternNote:
        "1st Year Sciences (w.e.f. AY 2026–27): 15 Marks External Practical (1½ hrs) + 60 Marks Theory per TGBIE Circular-1. Separate Botany & Zoology practical exams; dissections prohibited.",
      totalPracticalMarks: 15,
      internalMarks: null,
      externalMarks: 15,
      hasYear1PracticalExam: true,
      hasYear2PracticalExam: true,
      combinedTwoYearExam: false,
      recordBookNote: "Interleaved record book + minimum 10 certified herbarium sheets (1st Year Botany).",
      vivaRequirementNote: "2-mark external viva voce + specimen/slide spotting & organ-system charts.",
      verificationStatus: "verified_official",
    },
  },
  {
    id: "board-bieap",
    code: "BIEAP",
    name: "Board of Intermediate Education, Andhra Pradesh",
    shortName: "Andhra Pradesh (BIEAP)",
    region: "Andhra Pradesh",
    description:
      "All 96 verified official BIEAP Intermediate Practicals extracted from the 4 combined First & Second Year English-Medium Manuals (Reprint 2023, bie.ap.gov.in) across Physics (20), Chemistry (35), Botany (27), and Zoology (14).",
    accentColor: "#0284c7",
    badgeBg: "#f0f9ff",
    combinesBiology: false,
    curriculumVersion: "BIEAP Official Combined Lab Manuals — Reprint 2023 (Verified)",
    verificationStatus: "verified_official",
    isPublished: true,
    levels: [
      {
        id: "bieap-1",
        boardId: "board-bieap",
        yearNumber: 11,
        label: "First Year (Intermediate)",
        shortLabel: "1st Year",
        subtitle: "46 Official Practicals — Physics (10), Chemistry (15), Botany (16), Zoology (5).",
      },
      {
        id: "bieap-2",
        boardId: "board-bieap",
        yearNumber: 12,
        label: "Second Year (Intermediate)",
        shortLabel: "2nd Year",
        subtitle: "50 Official Practicals — Physics (10), Chemistry (20), Botany (11), Zoology (9) — 30M Combined IPE Exam.",
      },
    ],
    subjects: buildBoardSubjects("board-bieap", false),
    examRule: {
      id: "rule-bieap",
      boardId: "board-bieap",
      curriculumVersion: "BIEAP Official Combined Lab Manuals (Reprint 2023)",
      practicalPatternNote:
        "30 Marks Combined 2-Year IPE Practical Exam (3 Hours) at end of Second Year across Physics, Chemistry, Botany & Zoology (verified from official BIEAP Schemes of Valuation).",
      totalPracticalMarks: 30,
      internalMarks: null,
      externalMarks: 30,
      hasYear1PracticalExam: false,
      hasYear2PracticalExam: true,
      combinedTwoYearExam: true,
      recordBookNote: "Certified practical record covering 1st & 2nd Year + minimum 15 herbarium sheets (Botany).",
      vivaRequirementNote: "External examiner practical demonstration, spotting (A–H / A–G), record review & viva voce.",
      verificationStatus: "verified_official",
    },
  },
];

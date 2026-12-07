// data/boardMappings.ts
// Reusable Board-Specific Mapping Layer: maps Master Experiments to every board, class/year, and subject
// with board-specific practical numbers, optional title overrides, and exam groupings (NO duplicate experiments!).

import {
  BoardExperimentMapping,
  BoardSubjectKey,
  EducationBoard,
  MasterExperiment,
} from "../types/intermediate";

// Board-specific serial prefix & exam grouping conventions (clearly marked sample_draft until verified)
function formatPracticalNumber(boardCode: string, subjectKey: BoardSubjectKey, seq: number): string {
  if (boardCode === "CBSE") return `Expt. ${seq}`;
  if (boardCode === "ISC") return `P2-${String(seq).padStart(2, "0")}`;
  if (boardCode === "TGBIE" || boardCode === "BIEAP") {
    const pfx =
      subjectKey === "physics"
        ? "PHY"
        : subjectKey === "chemistry"
        ? "CHE"
        : subjectKey === "botany"
        ? "BOT"
        : "ZOO";
    return `${pfx}-${String(seq).padStart(2, "0")}`;
  }
  if (boardCode === "TN") return `Pr. ${seq}`;
  if (boardCode === "MH") return `Exp. ${seq}`;
  return `Exp. ${seq}`;
}

function resolveExamGrouping(boardCode: string, exp: MasterExperiment, seq: number): string {
  if (boardCode === "CBSE") {
    if (exp.subjectTag === "chemistry") {
      if (exp.simulationStyle === "titration" || exp.id.includes("std-solution")) {
        return "Volumetric Analysis (8M)";
      }
      if (exp.simulationStyle === "salt_analysis") {
        return "Salt Analysis (8M)";
      }
      return "Content-Based Experiment (6M)";
    }
    if (exp.subjectTag === "botany" || exp.subjectTag === "zoology") {
      if (exp.ncertMeta) {
        if (exp.ncertMeta.syllabusStatus === "cbse_prescribed_experiment") {
          return "CBSE Prescribed: Part A Practical";
        }
        if (exp.ncertMeta.syllabusStatus === "cbse_prescribed_spotting") {
          return "CBSE Prescribed: Part B Spotting";
        }
        if (exp.ncertMeta.syllabusStatus === "ncert_investigatory_project") {
          return "NCERT Investigatory Project";
        }
        return "NCERT Lab Manual Exercise";
      }
      return exp.simulationStyle === "specimen_microscope" ? "Part B: Spotting" : "Part A: Major/Minor";
    }
    return seq <= 3 ? "Section A" : "Section B";
  }
  if (boardCode === "TGBIE" || boardCode === "BIEAP") {
    if (exp.simulationStyle === "specimen_microscope") return "Section II: Spotting & Slides";
    if (exp.simulationStyle === "titration") return "Question 1: Volumetric Analysis";
    if (exp.simulationStyle === "salt_analysis") return "Question 2: Salt Analysis";
    return "Major Practical";
  }
  if (boardCode === "ISC") return "Paper 2 Practical";
  if (boardCode === "MH") return seq <= 2 ? "Long Experiment" : "Short Experiment / Spotting";
  return "Core Practical";
}

// Optional board-specific title customization (demonstrates reusing ONE master experiment with board-specific metadata!)
const BOARD_TITLE_OVERRIDES: Record<string, string> = {
  "TGBIE::phy-11-vernier-calipers": "Vernier Calipers — Volume of a Sphere and Cylinder",
  "BIEAP::phy-11-vernier-calipers": "Vernier Calipers — Measurement of Diameter and Volume",
  "TGBIE::chem-12-kmno4-mohrs-salt": "Estimation of KMnO₄ Using Standard Mohr's Salt Solution",
  "BIEAP::chem-12-kmno4-mohrs-salt": "Volumetric Estimation of KMnO₄ vs Ferrous Ammonium Sulphate",
  "ISC::phy-12-ohms-law-resistivity": "Determination of Specific Resistance (ρ) of a Wire by V–I Graph",
};

export function generateInitialBoardMappings(
  boards: EducationBoard[],
  masterExperiments: MasterExperiment[]
): BoardExperimentMapping[] {
  const mappings: BoardExperimentMapping[] = [];

  boards.forEach((board) => {
    board.levels.forEach((level) => {
      board.subjects.forEach((subject) => {
        const matchingMasters = masterExperiments.filter(
          (exp) =>
            exp.defaultYear === level.yearNumber &&
            subject.includedTags.includes(exp.subjectTag) &&
            exp.status !== "archived"
        );

        matchingMasters.forEach((exp, idx) => {
          const seq = idx + 1;
          const overrideKey = `${board.code}::${exp.id}`;
          const practicalNumber =
            board.code === "CBSE" && exp.ncertMeta?.exerciseNumber
              ? exp.ncertMeta.exerciseNumber
              : formatPracticalNumber(board.code, subject.subjectKey, seq);

          mappings.push({
            id: `map-${board.id}-${level.yearNumber}-${subject.subjectKey}-${exp.id}`,
            boardId: board.id,
            curriculumVersion: board.curriculumVersion,
            yearNumber: level.yearNumber,
            subjectKey: subject.subjectKey,
            experimentId: exp.id,
            officialTitle: BOARD_TITLE_OVERRIDES[overrideKey] || exp.canonicalTitle,
            practicalNumber,
            marks: null, // Never invent official board marks — configurable via Admin Dashboard!
            examGrouping: resolveExamGrouping(board.code, exp, seq),
            isRequired: exp.ncertMeta
              ? exp.ncertMeta.syllabusStatus === "cbse_prescribed_experiment" ||
                exp.ncertMeta.syllabusStatus === "cbse_prescribed_spotting"
              : true,
            displayOrder: seq,
            verificationStatus: exp.ncertMeta ? "verified_official" : "sample_draft",
          });
        });
      });
    });
  });

  return mappings;
}

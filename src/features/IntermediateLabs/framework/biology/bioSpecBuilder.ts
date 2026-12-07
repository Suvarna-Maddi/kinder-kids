// framework/biology/bioSpecBuilder.ts
// Converts verified NCERT MasterExperiment records + interactive experiment config into a complete BiologyExperimentSpec.

import { NCERT_CLASS11_BIOLOGY_EXPERIMENTS } from "../../data/ncertBiology11Masters";
import { NCERT_CLASS12_BIOLOGY_EXPERIMENTS } from "../../data/ncertBiology12Masters";
import { STATE_BOARD_BIOLOGY_MASTERS } from "../../data/stateBoardUniqueMasters";
import { MasterExperiment } from "../../types/intermediate";
import {
  BiologyExperimentSpec,
  BiologyKeyTerm,
  BiologyMCQ,
  BiologySpecimenQuestion,
  BiologyVivaItem,
} from "./biologyTypes";

const ALL_BIO_MASTERS: Record<string, MasterExperiment> = Object.fromEntries(
  [
    ...NCERT_CLASS11_BIOLOGY_EXPERIMENTS,
    ...NCERT_CLASS12_BIOLOGY_EXPERIMENTS,
    ...STATE_BOARD_BIOLOGY_MASTERS,
  ].map((m) => [m.id, m])
);

export function getBioMaster(id: string): MasterExperiment {
  const m = ALL_BIO_MASTERS[id];
  if (!m) {
    throw new Error(`Unknown NCERT Biology master experiment ID: ${id}`);
  }
  return m;
}

export interface BioSpecOverride {
  id: string;
  badgeTitle: string;
  badgeIcon: string;
  xpReward?: number;
  whyItWorks: string;
  keyTerms: BiologyKeyTerm[];
  expectedResult: string;
  conclusion: string;
  mcqs: BiologyMCQ[];
  specimenQuestions?: BiologySpecimenQuestion[];
  extraViva?: BiologyVivaItem[];
}

export function buildBiologySpec(ov: BioSpecOverride): BiologyExperimentSpec {
  const m = getBioMaster(ov.id);
  const meta = m.ncertMeta!;
  const isClass11 = m.defaultYear === 11;
  const sourceUrl = meta.sourcePdf.startsWith("kelm")
    ? `https://ncert.nic.in/pdf/publication/sciencelaboratorymanuals/classXI/biology/${meta.sourcePdf}`
    : meta.sourcePdf.startsWith("lelm")
    ? `https://ncert.nic.in/pdf/publication/sciencelaboratorymanuals/classXII/biology/${meta.sourcePdf}`
    : meta.sourcePdf.startsWith("First_Year_Intermediate_")
    ? `https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/${meta.sourcePdf}`
    : meta.sourcePdf.startsWith("BIEAP_")
    ? "https://bie.ap.gov.in/"
    : "https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Biology_SecP2_2026-27.pdf";

  const baseViva: BiologyVivaItem[] = m.vivaSample.map((v) => ({
    id: v.id,
    question: v.question,
    answer: v.answer,
    fromNcert: true,
  }));

  return {
    id: m.id,
    classLevel: isClass11 ? 11 : 12,
    reference: {
      exerciseNumber: meta.exerciseNumber,
      exactTitle: m.canonicalTitle,
      sourcePdf: meta.sourcePdf,
      pdfPage: meta.bookPage,
      bookPage: meta.bookPage,
      sourceUrl,
      syllabusStatus: meta.syllabusStatus,
      cbseMappingNote: meta.cbseMappingNote,
      chapterTopic: meta.chapterTopic,
      biologyLabSection: m.subjectTag === "zoology" ? "zoology" : "botany",
    },
    difficulty: m.difficulty,
    estimatedMinutes: m.estimatedMinutes,
    xpReward: ov.xpReward ?? 160,
    badgeTitle: ov.badgeTitle,
    badgeIcon: ov.badgeIcon,
    learningObjectives: [
      m.aim,
      `Perform the authentic ${meta.exerciseNumber} (${meta.sourcePdf}) hands-on workflow inside the 3D virtual laboratory.`,
      "Record accurate biological observations, identify anatomical/cellular structures, and verify NCERT precautions.",
    ],
    scientificBackground: `${m.aim} This practical directly aligns with ${meta.chapterTopic} in NCERT Class ${m.defaultYear} Biology (${meta.sourcePdf}, ${meta.bookPage}).`,
    scientificPrinciple: m.theorySummary,
    whyItWorks: ov.whyItWorks,
    keyTerms: ov.keyTerms,
    apparatus: m.apparatus.map((a) => ({
      name: a.name,
      specification: a.specification,
      purpose: "Required by official NCERT laboratory procedure.",
    })),
    expectedResult: ov.expectedResult,
    conclusion: ov.conclusion,
    precautions: m.precautions,
    mcqs: ov.mcqs,
    specimenQuestions: ov.specimenQuestions ?? [],
    vivaQuestions: [...baseViva, ...(ov.extraViva ?? [])],
  };
}

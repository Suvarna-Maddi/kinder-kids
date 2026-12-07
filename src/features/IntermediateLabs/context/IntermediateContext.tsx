// context/IntermediateContext.tsx
// Manages persistent student selection (Board -> Class -> Subject -> Experiment),
// student progress/bookmarks/viva history, and Admin CRUD state for boards, experiments & mappings.

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import {
  AcademicYearNumber,
  BoardExperimentMapping,
  BoardSubjectKey,
  CanonicalSubjectTag,
  EducationBoard,
  ExperimentCompletionStatus,
  IntermediateSelectionState,
  MasterExperiment,
  PublishStatus,
  ResolvedBoardExperiment,
  StudentExperimentRecord,
} from "../types/intermediate";
import { INITIAL_EDUCATION_BOARDS, buildBoardSubjects } from "../data/sampleBoards";
import { INITIAL_MASTER_EXPERIMENTS } from "../data/masterExperiments";
import { generateInitialBoardMappings } from "../data/boardMappings";

const STORAGE_KEYS = {
  SELECTION: "kks_inter_selection_v2",
  PROGRESS: "kks_inter_progress_v1",
  CUSTOM_BOARDS: "kks_inter_admin_boards_v2",
  CUSTOM_EXPERIMENTS: "kks_inter_admin_exps_v6",
  CUSTOM_MAPPINGS: "kks_inter_admin_maps_v6",
};

interface IntermediateContextValue {
  // Catalog state
  boards: EducationBoard[];
  masterExperiments: MasterExperiment[];
  mappings: BoardExperimentMapping[];

  // Persistent Student Selection
  selection: IntermediateSelectionState;
  selectedBoard: EducationBoard | null;
  selectedSubject: EducationBoard["subjects"][number] | null;
  activeExperimentEntry: ResolvedBoardExperiment | null;
  catalogueExperiments: ResolvedBoardExperiment[];

  // Navigation setters (preserve context cleanly)
  selectBoard: (boardId: string | null) => void;
  selectYear: (yearNumber: AcademicYearNumber | null) => void;
  selectSubject: (subjectKey: BoardSubjectKey | null) => void;
  openExperiment: (mappingId: string | null) => void;
  resumeExperiment: (boardId: string, experimentId: string) => void;

  // Student Progress & Bookmarks
  progressMap: Record<string, StudentExperimentRecord>;
  getProgress: (experimentId: string) => StudentExperimentRecord | undefined;
  markStatus: (experimentId: string, status: ExperimentCompletionStatus) => void;
  toggleSaved: (experimentId: string) => void;
  recordVivaScore: (experimentId: string, score: number, total: number) => void;

  // Admin Operations (only exposed in UI to authenticated Admins)
  adminAddBoard: (input: {
    code: string;
    name: string;
    shortName: string;
    region: string;
    description: string;
    combinesBiology: boolean;
    year1Label: string;
    year2Label: string;
    accentColor: string;
  }) => void;
  adminToggleBoardBiologyGrouping: (boardId: string) => void;
  adminAddMasterExperiment: (input: {
    canonicalTitle: string;
    subjectTag: CanonicalSubjectTag;
    defaultYear: AcademicYearNumber;
    aim: string;
    estimatedMinutes: number;
    mapToBoardId?: string;
    practicalNumber?: string;
  }) => void;
  adminUpdateExperimentStatus: (experimentId: string, status: PublishStatus) => void;
  adminUpdateMapping: (
    mappingId: string,
    patch: Partial<Pick<BoardExperimentMapping, "officialTitle" | "practicalNumber" | "marks" | "examGrouping" | "isRequired">>
  ) => void;
  adminResetDemoData: () => void;
}

const IntermediateContext = createContext<IntermediateContextValue | null>(null);

function safeLoad<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const IntermediateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [boards, setBoards] = useState<EducationBoard[]>(() =>
    safeLoad(STORAGE_KEYS.CUSTOM_BOARDS, INITIAL_EDUCATION_BOARDS)
  );
  const [masterExperiments, setMasterExperiments] = useState<MasterExperiment[]>(() =>
    safeLoad(STORAGE_KEYS.CUSTOM_EXPERIMENTS, INITIAL_MASTER_EXPERIMENTS)
  );
  const [mappings, setMappings] = useState<BoardExperimentMapping[]>(() =>
    safeLoad(
      STORAGE_KEYS.CUSTOM_MAPPINGS,
      generateInitialBoardMappings(INITIAL_EDUCATION_BOARDS, INITIAL_MASTER_EXPERIMENTS)
    )
  );

  // Initialize selection from URL params first, falling back to localStorage so students never repeat selection!
  const [selection, setSelection] = useState<IntermediateSelectionState>(() => {
    const saved = safeLoad<IntermediateSelectionState>(STORAGE_KEYS.SELECTION, {
      boardId: null,
      yearNumber: null,
      subjectKey: null,
      activeMappingId: null,
    });
    if (typeof window === "undefined") return saved;
    const params = new URLSearchParams(window.location.search);
    const urlBoard = params.get("board");
    const urlYear = params.get("year");
    const urlSubject = params.get("subject") as BoardSubjectKey | null;
    const urlMap = params.get("map");
    if (urlBoard || urlYear || urlSubject || urlMap) {
      return {
        boardId: urlBoard || saved.boardId,
        yearNumber: urlYear === "11" ? 11 : urlYear === "12" ? 12 : saved.yearNumber,
        subjectKey: urlSubject || saved.subjectKey,
        activeMappingId: urlMap || null,
      };
    }
    return saved;
  });

  const [progressMap, setProgressMap] = useState<Record<string, StudentExperimentRecord>>(() =>
    safeLoad(STORAGE_KEYS.PROGRESS, {})
  );

  // Persist to localStorage & sync URL query params cleanly
  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEYS.SELECTION, JSON.stringify(selection));
    const url = new URL(window.location.href);
    url.searchParams.set("section", "intermediate");
    if (selection.boardId) url.searchParams.set("board", selection.boardId);
    else url.searchParams.delete("board");
    if (selection.yearNumber) url.searchParams.set("year", String(selection.yearNumber));
    else url.searchParams.delete("year");
    if (selection.subjectKey) url.searchParams.set("subject", selection.subjectKey);
    else url.searchParams.delete("subject");
    if (selection.activeMappingId) url.searchParams.set("map", selection.activeMappingId);
    else url.searchParams.delete("map");
    window.history.replaceState({}, "", url.toString());
  }, [selection]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progressMap));
    }
  }, [progressMap]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_BOARDS, JSON.stringify(boards));
      localStorage.setItem(STORAGE_KEYS.CUSTOM_EXPERIMENTS, JSON.stringify(masterExperiments));
      localStorage.setItem(STORAGE_KEYS.CUSTOM_MAPPINGS, JSON.stringify(mappings));
    }
  }, [boards, masterExperiments, mappings]);

  const selectedBoard = useMemo(
    () => boards.find((b) => b.id === selection.boardId) || null,
    [boards, selection.boardId]
  );

  const selectedSubject = useMemo(
    () =>
      selectedBoard?.subjects.find((s) => s.subjectKey === selection.subjectKey) || null,
    [selectedBoard, selection.subjectKey]
  );

  const catalogueExperiments = useMemo<ResolvedBoardExperiment[]>(() => {
    if (!selection.boardId || !selection.yearNumber || !selection.subjectKey) return [];
    const expById = new Map(masterExperiments.map((e) => [e.id, e]));
    return mappings
      .filter(
        (m) =>
          m.boardId === selection.boardId &&
          m.yearNumber === selection.yearNumber &&
          m.subjectKey === selection.subjectKey
      )
      .map((mapping) => {
        const experiment = expById.get(mapping.experimentId);
        if (!experiment || experiment.status !== "published") return null;
        return { mapping, experiment };
      })
      .filter((x): x is ResolvedBoardExperiment => x !== null)
      .sort((a, b) => a.mapping.displayOrder - b.mapping.displayOrder);
  }, [selection.boardId, selection.yearNumber, selection.subjectKey, mappings, masterExperiments]);

  const activeExperimentEntry = useMemo<ResolvedBoardExperiment | null>(() => {
    if (!selection.activeMappingId) return null;
    const mapping = mappings.find((m) => m.id === selection.activeMappingId);
    if (!mapping) return null;
    const experiment = masterExperiments.find((e) => e.id === mapping.experimentId);
    if (!experiment) return null;
    return { mapping, experiment };
  }, [selection.activeMappingId, mappings, masterExperiments]);

  // Navigation Handlers
  const selectBoard = useCallback((boardId: string | null) => {
    setSelection((prev) => ({
      boardId,
      // Keep year if valid, clear subject when switching board so board-specific grouping applies
      yearNumber: boardId ? prev.yearNumber : null,
      subjectKey: null,
      activeMappingId: null,
    }));
  }, []);

  const selectYear = useCallback((yearNumber: AcademicYearNumber | null) => {
    setSelection((prev) => ({
      ...prev,
      yearNumber,
      subjectKey: yearNumber ? prev.subjectKey : null,
      activeMappingId: null,
    }));
  }, []);

  const selectSubject = useCallback((subjectKey: BoardSubjectKey | null) => {
    setSelection((prev) => ({
      ...prev,
      subjectKey,
      activeMappingId: null,
    }));
  }, []);

  const openExperiment = useCallback(
    (mappingId: string | null) => {
      setSelection((prev) => ({ ...prev, activeMappingId: mappingId }));
      if (mappingId) {
        const m = mappings.find((x) => x.id === mappingId);
        if (m) {
          setProgressMap((prev) => {
            const cur = prev[m.experimentId];
            return {
              ...prev,
              [m.experimentId]: {
                experimentId: m.experimentId,
                boardId: m.boardId,
                status: cur?.status === "completed" ? "completed" : "in_progress",
                vivaBestScore: cur?.vivaBestScore,
                vivaTotalQuestions: cur?.vivaTotalQuestions,
                saved: cur?.saved ?? false,
                lastAccessedAt: new Date().toISOString(),
                completedAt: cur?.completedAt,
              },
            };
          });
        }
      }
    },
    [mappings]
  );

  const resumeExperiment = useCallback(
    (boardId: string, experimentId: string) => {
      const mapping =
        mappings.find((m) => m.boardId === boardId && m.experimentId === experimentId) ||
        mappings.find((m) => m.experimentId === experimentId);
      if (!mapping) return;
      setSelection({
        boardId: mapping.boardId,
        yearNumber: mapping.yearNumber,
        subjectKey: mapping.subjectKey,
        activeMappingId: mapping.id,
      });
    },
    [mappings]
  );

  // Student Progress Helpers
  const getProgress = useCallback(
    (experimentId: string) => progressMap[experimentId],
    [progressMap]
  );

  const markStatus = useCallback(
    (experimentId: string, status: ExperimentCompletionStatus) => {
      setProgressMap((prev) => {
        const cur = prev[experimentId];
        return {
          ...prev,
          [experimentId]: {
            experimentId,
            boardId: selection.boardId || cur?.boardId || "board-cbse",
            status,
            vivaBestScore: cur?.vivaBestScore,
            vivaTotalQuestions: cur?.vivaTotalQuestions,
            saved: cur?.saved ?? false,
            lastAccessedAt: new Date().toISOString(),
            completedAt: status === "completed" ? new Date().toISOString() : cur?.completedAt,
          },
        };
      });
    },
    [selection.boardId]
  );

  const toggleSaved = useCallback(
    (experimentId: string) => {
      setProgressMap((prev) => {
        const cur = prev[experimentId];
        return {
          ...prev,
          [experimentId]: {
            experimentId,
            boardId: selection.boardId || cur?.boardId || "board-cbse",
            status: cur?.status ?? "not_started",
            vivaBestScore: cur?.vivaBestScore,
            vivaTotalQuestions: cur?.vivaTotalQuestions,
            saved: !(cur?.saved ?? false),
            lastAccessedAt: cur?.lastAccessedAt || new Date().toISOString(),
            completedAt: cur?.completedAt,
          },
        };
      });
    },
    [selection.boardId]
  );

  const recordVivaScore = useCallback(
    (experimentId: string, score: number, total: number) => {
      setProgressMap((prev) => {
        const cur = prev[experimentId];
        const best = Math.max(cur?.vivaBestScore ?? 0, score);
        return {
          ...prev,
          [experimentId]: {
            experimentId,
            boardId: selection.boardId || cur?.boardId || "board-cbse",
            status: cur?.status === "completed" ? "completed" : "in_progress",
            vivaBestScore: best,
            vivaTotalQuestions: total,
            saved: cur?.saved ?? false,
            lastAccessedAt: new Date().toISOString(),
            completedAt: cur?.completedAt,
          },
        };
      });
    },
    [selection.boardId]
  );

  // Admin Management Operations
  const adminAddBoard: IntermediateContextValue["adminAddBoard"] = useCallback(
    (input) => {
      const id = `board-${input.code.toLowerCase().replace(/[^a-z0-9]/g, "")}-${Date.now()}`;
      const newBoard: EducationBoard = {
        id,
        code: input.code.toUpperCase(),
        name: input.name,
        shortName: input.shortName || input.code.toUpperCase(),
        region: input.region || "State Board",
        description: input.description,
        accentColor: input.accentColor || "#2563eb",
        badgeBg: "#f8fafc",
        combinesBiology: input.combinesBiology,
        curriculumVersion: `${input.code.toUpperCase()} Custom Curriculum (Draft)`,
        verificationStatus: "sample_draft",
        isPublished: true,
        levels: [
          {
            id: `${id}-11`,
            boardId: id,
            yearNumber: 11,
            label: input.year1Label || "Class 11",
            shortLabel: input.year1Label || "Class 11",
            subtitle: "First Year / Class 11 practicals",
          },
          {
            id: `${id}-12`,
            boardId: id,
            yearNumber: 12,
            label: input.year2Label || "Class 12",
            shortLabel: input.year2Label || "Class 12",
            subtitle: "Second Year / Class 12 practicals",
          },
        ],
        subjects: buildBoardSubjects(id, input.combinesBiology),
        examRule: {
          id: `rule-${id}`,
          boardId: id,
          curriculumVersion: `${input.code.toUpperCase()} Custom Curriculum (Draft)`,
          practicalPatternNote: "Custom admin-configured board rules (unverified draft).",
          totalPracticalMarks: null,
          internalMarks: null,
          externalMarks: null,
          hasYear1PracticalExam: true,
          hasYear2PracticalExam: true,
          combinedTwoYearExam: false,
          recordBookNote: "Configurable record layout.",
          vivaRequirementNote: "Configurable viva voce.",
          verificationStatus: "sample_draft",
        },
      };
      setBoards((prev) => [...prev, newBoard]);
      // Automatically map reusable master experiments to this new board!
      const newMaps = generateInitialBoardMappings([newBoard], masterExperiments);
      setMappings((prev) => [...prev, ...newMaps]);
    },
    [masterExperiments]
  );

  const adminToggleBoardBiologyGrouping = useCallback(
    (boardId: string) => {
      setBoards((prevBoards) => {
        const updated = prevBoards.map((b) => {
          if (b.id !== boardId) return b;
          const nextCombines = !b.combinesBiology;
          return {
            ...b,
            combinesBiology: nextCombines,
            subjects: buildBoardSubjects(b.id, nextCombines),
          };
        });
        const target = updated.find((b) => b.id === boardId);
        if (target) {
          setMappings((prevMaps) => [
            ...prevMaps.filter((m) => m.boardId !== boardId),
            ...generateInitialBoardMappings([target], masterExperiments),
          ]);
        }
        return updated;
      });
    },
    [masterExperiments]
  );

  const adminAddMasterExperiment: IntermediateContextValue["adminAddMasterExperiment"] = useCallback(
    (input) => {
      const id = `custom-${input.subjectTag}-${input.defaultYear}-${Date.now()}`;
      const newExp: MasterExperiment = {
        id,
        slug: id,
        canonicalTitle: input.canonicalTitle,
        subjectTag: input.subjectTag,
        defaultYear: input.defaultYear,
        simulationStyle: "2d_interactive",
        estimatedMinutes: input.estimatedMinutes || 30,
        difficulty: "standard",
        status: "published",
        aim: input.aim,
        apparatus: [{ name: "Standard Laboratory Apparatus", specification: "Configure in Admin" }],
        theorySummary: "Detailed theory, equations, and diagrams configurable via Admin module.",
        formulas: [],
        procedureSteps: [
          "Set up laboratory apparatus cleanly and verify instrument calibration.",
          "Record observations systematically across multiple trials.",
          "Calculate derived values and validate against theoretical expectations.",
        ],
        precautions: ["Follow standard laboratory safety protocols and minimize parallax error."],
        sourcesOfError: ["Instrument calibration offset or environmental drift."],
        vivaSample: [
          {
            id: `v-${id}-1`,
            question: `What is the primary scientific objective of "${input.canonicalTitle}"?`,
            answer: input.aim,
          },
        ],
      };

      setMasterExperiments((prev) => [newExp, ...prev]);

      // Map to target board (or all boards if none specified)
      const targetBoards = input.mapToBoardId
        ? boards.filter((b) => b.id === input.mapToBoardId)
        : boards;

      const addedMaps: BoardExperimentMapping[] = [];
      targetBoards.forEach((b) => {
        const matchingSub = b.subjects.find((s) => s.includedTags.includes(input.subjectTag));
        if (!matchingSub) return;
        const existingCount = mappings.filter(
          (m) =>
            m.boardId === b.id &&
            m.yearNumber === input.defaultYear &&
            m.subjectKey === matchingSub.subjectKey
        ).length;
        addedMaps.push({
          id: `map-${b.id}-${input.defaultYear}-${matchingSub.subjectKey}-${id}`,
          boardId: b.id,
          curriculumVersion: b.curriculumVersion,
          yearNumber: input.defaultYear,
          subjectKey: matchingSub.subjectKey,
          experimentId: id,
          officialTitle: input.canonicalTitle,
          practicalNumber: input.practicalNumber || `Expt. ${existingCount + 1}`,
          marks: null,
          examGrouping: "Core Practical",
          isRequired: true,
          displayOrder: existingCount + 1,
          verificationStatus: "sample_draft",
        });
      });
      setMappings((prev) => [...prev, ...addedMaps]);
    },
    [boards, mappings]
  );

  const adminUpdateExperimentStatus = useCallback(
    (experimentId: string, status: PublishStatus) => {
      setMasterExperiments((prev) =>
        prev.map((e) => (e.id === experimentId ? { ...e, status } : e))
      );
    },
    []
  );

  const adminUpdateMapping = useCallback(
    (
      mappingId: string,
      patch: Partial<
        Pick<
          BoardExperimentMapping,
          "officialTitle" | "practicalNumber" | "marks" | "examGrouping" | "isRequired"
        >
      >
    ) => {
      setMappings((prev) => prev.map((m) => (m.id === mappingId ? { ...m, ...patch } : m)));
    },
    []
  );

  const adminResetDemoData = useCallback(() => {
    setBoards(INITIAL_EDUCATION_BOARDS);
    setMasterExperiments(INITIAL_MASTER_EXPERIMENTS);
    setMappings(
      generateInitialBoardMappings(INITIAL_EDUCATION_BOARDS, INITIAL_MASTER_EXPERIMENTS)
    );
  }, []);

  const value: IntermediateContextValue = {
    boards,
    masterExperiments,
    mappings,
    selection,
    selectedBoard,
    selectedSubject,
    activeExperimentEntry,
    catalogueExperiments,
    selectBoard,
    selectYear,
    selectSubject,
    openExperiment,
    resumeExperiment,
    progressMap,
    getProgress,
    markStatus,
    toggleSaved,
    recordVivaScore,
    adminAddBoard,
    adminToggleBoardBiologyGrouping,
    adminAddMasterExperiment,
    adminUpdateExperimentStatus,
    adminUpdateMapping,
    adminResetDemoData,
  };

  return <IntermediateContext.Provider value={value}>{children}</IntermediateContext.Provider>;
};

export function useIntermediateLabs() {
  const ctx = useContext(IntermediateContext);
  if (!ctx) throw new Error("useIntermediateLabs must be used inside IntermediateProvider");
  return ctx;
}

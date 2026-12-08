export const VIRTUAL_LABS_CATALOG = {
  "chem-color-mix": { xp: 50, stars: 3, category: "chemistry", badgeId: "badge-color-wizard", steps: 3 },
  "chem-states-matter": { xp: 60, stars: 3, category: "chemistry", badgeId: "badge-matter-master", steps: 5 },
  "chem-mixtures": { xp: 60, stars: 3, category: "chemistry", badgeId: "badge-mixture-sorter", steps: 4 },
  "chem-reaction-volcano": { xp: 80, stars: 3, category: "chemistry", badgeId: "badge-volcano-hero", steps: 2 },
  "chem-acids-bases": { xp: 70, stars: 3, category: "chemistry", badgeId: "badge-ph-detective", steps: 3 },
  "chem-density-tower": { xp: 75, stars: 3, category: "chemistry", badgeId: "badge-density-pro", steps: 3 },
  "phys-circuit-builder": { xp: 70, stars: 3, category: "physics", badgeId: "badge-circuit-genius", steps: 3 },
  "phys-gravity-drop": { xp: 60, stars: 3, category: "physics", badgeId: "badge-gravity-explorer", steps: 3 },
  "phys-magnetic-fields": { xp: 65, stars: 3, category: "physics", badgeId: "badge-magnet-master", steps: 3 },
  "phys-light-optics": { xp: 70, stars: 3, category: "physics", badgeId: "badge-optics-wizard", steps: 3 },
  "phys-sound-waves": { xp: 65, stars: 3, category: "physics", badgeId: "badge-sound-explorer", steps: 2 },
  "phys-simple-machines": { xp: 70, stars: 3, category: "physics", badgeId: "badge-machine-builder", steps: 3 },
  "bio-human-body": { xp: 70, stars: 3, category: "biology", badgeId: "badge-body-explorer", steps: 3 },
  "bio-heart-circulation": { xp: 75, stars: 3, category: "biology", badgeId: "badge-heart-hero", steps: 3 },
  "bio-plant-growth": { xp: 60, stars: 3, category: "biology", badgeId: "badge-plant-guardian", steps: 3 },
  "bio-photosynthesis": { xp: 70, stars: 3, category: "biology", badgeId: "badge-sun-chemist", steps: 3 },
  "bio-microscope-cell": { xp: 80, stars: 3, category: "biology", badgeId: "badge-cell-detective", steps: 3 },
  "space-solar-system": { xp: 80, stars: 3, category: "space", badgeId: "badge-space-explorer", steps: 3 },
  "space-earth-rotation": { xp: 65, stars: 3, category: "space", badgeId: "badge-earth-watcher", steps: 2 },
  "space-moon-phases": { xp: 70, stars: 3, category: "space", badgeId: "badge-moon-tracker", steps: 3 },
  "space-gravity-rocket": { xp: 85, stars: 3, category: "space", badgeId: "badge-rocket-commander", steps: 3 },
  "env-water-cycle": { xp: 65, stars: 3, category: "environment", badgeId: "badge-water-guardian", steps: 3 },
  "env-recycling-sorting": { xp: 60, stars: 3, category: "environment", badgeId: "badge-eco-hero", steps: 3 },
  "env-renewable-energy": { xp: 75, stars: 3, category: "environment", badgeId: "badge-clean-energy", steps: 3 },
  "math-3d-geometry": { xp: 70, stars: 3, category: "math", badgeId: "badge-geometry-master", steps: 3 },
  "math-fractions-pizza": { xp: 65, stars: 3, category: "math", badgeId: "badge-fraction-chef", steps: 3 },
  "math-balance-algebra": { xp: 75, stars: 3, category: "math", badgeId: "badge-algebra-wizard", steps: 3 },
};

// Exact correctIndex arrays extracted from src/features/VirtualLabs/data/labsData.ts
export const SERVER_QUIZ_KEYS = {
  "chem-color-mix": [0, 0, 0],
  "chem-states-matter": [0, 1, 2, 1, 0],
  "chem-mixtures": [0, 1, 0, 1, 0],
  "chem-reaction-volcano": [0],
  "chem-acids-bases": [0],
  "chem-density-tower": [0],
  "phys-circuit-builder": [0],
  "phys-gravity-drop": [0],
  "phys-magnetic-fields": [0],
  "phys-light-optics": [0],
  "phys-sound-waves": [0],
  "phys-simple-machines": [0],
  "bio-human-body": [0],
  "bio-heart-circulation": [0],
  "bio-plant-growth": [0],
  "bio-photosynthesis": [0],
  "bio-microscope-cell": [0],
  "space-solar-system": [0],
  "space-earth-rotation": [0],
  "space-moon-phases": [0],
  "space-gravity-rocket": [0],
  "env-water-cycle": [0],
  "env-recycling-sorting": [0],
  "env-renewable-energy": [0],
  "math-3d-geometry": [0],
  "math-fractions-pizza": [0],
  "math-balance-algebra": [0],
};

export function getCanonicalStepIds(experimentId) {
  const entry = VIRTUAL_LABS_CATALOG[experimentId];
  if (!entry) return [];
  return Array.from({ length: entry.steps }, (_, i) => `${experimentId}-step-${i + 1}`);
}

export function validateCompletionSubmission(experimentId, payload) {
  const entry = VIRTUAL_LABS_CATALOG[experimentId];
  if (!entry) {
    return { valid: false, reason: "Unknown experimentId" };
  }
  if (!payload || typeof payload !== "object") {
    return { valid: false, reason: "Completion payload is required" };
  }

  const { completedStepIds, quizAnswers } = payload;
  const requiredSteps = getCanonicalStepIds(experimentId);

  if (!Array.isArray(completedStepIds) || completedStepIds.length === 0) {
    return { valid: false, reason: "Completed step IDs are required" };
  }

  const uniqueSteps = new Set(completedStepIds);
  if (uniqueSteps.size !== completedStepIds.length) {
    return { valid: false, reason: "Duplicate step IDs are not permitted" };
  }

  for (const stepId of completedStepIds) {
    if (typeof stepId !== "string" || !requiredSteps.includes(stepId)) {
      return { valid: false, reason: "Unknown or invalid step ID" };
    }
  }

  if (completedStepIds.length !== requiredSteps.length) {
    return { valid: false, reason: "All mandatory experiment steps must be completed" };
  }

  const key = SERVER_QUIZ_KEYS[experimentId];
  if (!key) {
    return { valid: false, reason: "Server quiz grading configuration is not available for this experiment" };
  }

  if (!Array.isArray(quizAnswers) || quizAnswers.length !== key.length) {
    return { valid: false, reason: "Incomplete or invalid quiz answers" };
  }

  let correct = 0;
  for (let i = 0; i < key.length; i++) {
    const ans = quizAnswers[i];
    if (typeof ans !== "number" || !Number.isInteger(ans) || ans < 0 || ans > 10) {
      return { valid: false, reason: "Invalid quiz answer index" };
    }
    if (ans === key[i]) correct++;
  }

  const computedScore = Math.round((correct / key.length) * 100);
  if (computedScore < 60) {
    return { valid: false, reason: "Minimum passing quiz score (60%) not met" };
  }

  return { valid: true, entry, computedScore };
}

export function evaluateEligibleBadges(completedExperiments) {
  const earned = new Set();
  for (const expId of Object.keys(completedExperiments || {})) {
    const entry = VIRTUAL_LABS_CATALOG[expId];
    if (entry?.badgeId) {
      earned.add(entry.badgeId);
    }
  }
  return Array.from(earned);
}

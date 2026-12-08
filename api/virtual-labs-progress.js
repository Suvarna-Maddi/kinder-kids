import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, verifyAuthToken } from "./_lib/firebase-admin.js";
import { VIRTUAL_LABS_CATALOG, validateCompletionSubmission, evaluateEligibleBadges } from "./_lib/virtual-labs-catalog.js";

const DEFAULT_PROGRESS = {
  completedExperiments: {},
  unlockedBadges: [],
  totalXp: 0,
  totalStars: 0,
};

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const decodedToken = await verifyAuthToken(req);
    const userId = decodedToken.uid;
    const db = getAdminDb();
    const userRef = db.collection("users").doc(userId);

    if (req.method === "GET") {
      const userDoc = await userRef.get();
      if (!userDoc.exists) {
        return res.status(200).json({ progress: DEFAULT_PROGRESS });
      }
      const data = userDoc.data();
      return res.status(200).json({
        progress: data.virtualLabsProgress || DEFAULT_PROGRESS,
      });
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const { experimentId, completedStepIds, quizAnswers } = body;

    if (!experimentId || typeof experimentId !== "string" || !VIRTUAL_LABS_CATALOG[experimentId]) {
      return res.status(400).json({ message: "Unknown or invalid experimentId" });
    }

    const validation = validateCompletionSubmission(experimentId, { completedStepIds, quizAnswers });
    if (!validation.valid) {
      return res.status(400).json({ message: validation.reason });
    }

    // Derive rewards strictly from the trusted server-side catalogue
    const catalogEntry = validation.entry;
    const serverStars = catalogEntry.stars;
    const serverXp = catalogEntry.xp;

    let newlyCompleted = false;

    const updatedProgress = await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      const existing = userDoc.exists && userDoc.data().virtualLabsProgress
        ? { ...DEFAULT_PROGRESS, ...userDoc.data().virtualLabsProgress }
        : { ...DEFAULT_PROGRESS, completedExperiments: {}, unlockedBadges: [] };

      const alreadyCompleted = Boolean(existing.completedExperiments?.[experimentId]);

      if (!alreadyCompleted) {
        newlyCompleted = true;
        existing.completedExperiments = {
          ...existing.completedExperiments,
          [experimentId]: {
            completedAt: new Date().toISOString(),
            stars: serverStars,
            xp: serverXp,
            score: validation.computedScore,
          },
        };
        existing.totalXp = (existing.totalXp || 0) + serverXp;
        existing.totalStars = (existing.totalStars || 0) + serverStars;
      }

      // Compute eligible badges strictly server-side
      const eligibleBadges = evaluateEligibleBadges(existing.completedExperiments);
      const mergedBadges = Array.from(new Set([...(existing.unlockedBadges || []), ...eligibleBadges]));
      existing.unlockedBadges = mergedBadges;

      const updatePayload = {
        virtualLabsProgress: existing,
      };
      if (!alreadyCompleted && serverStars > 0) {
        updatePayload.stars = FieldValue.increment(serverStars);
      }

      transaction.set(userRef, updatePayload, { merge: true });
      return existing;
    });

    return res.status(200).json({
      success: true,
      newlyCompleted,
      score: validation.computedScore,
      rewardDelta: newlyCompleted ? { xp: serverXp, stars: serverStars } : { xp: 0, stars: 0 },
      progress: updatedProgress,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status === 401 || status === 403) {
      return res.status(status).json({ message: error.message });
    }
    console.error("Error in virtual-labs-progress API");
    return res.status(500).json({ message: "Internal server error" });
  }
}

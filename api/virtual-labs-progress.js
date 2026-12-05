import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

function ensureFirebaseInitialized() {
  if (!getApps().length) {
    try {
      initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
        }),
      });
    } catch (error) {
      console.error("Firebase admin init error:", error);
      throw error;
    }
  }
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const userId = req.query.userId || req.body?.userId;
  if (!userId) {
    return res.status(400).json({ message: "userId parameter is required" });
  }

  try {
    ensureFirebaseInitialized();
    const db = getFirestore();
    const userRef = db.collection("users").doc(userId);

    if (req.method === "GET") {
      const doc = await userRef.get();
      if (!doc.exists) {
        return res.status(200).json({
          completedExperiments: {},
          unlockedBadges: [],
          totalXp: 0,
          totalStars: 0,
        });
      }
      const data = doc.data();
      return res.status(200).json(data.virtualLabsProgress || {
        completedExperiments: {},
        unlockedBadges: [],
        totalXp: 0,
        totalStars: 0,
      });
    }

    if (req.method === "POST") {
      const { experimentId, score, stars, xp, badgeId } = req.body;
      const doc = await userRef.get();
      const existing = (doc.exists ? doc.data().virtualLabsProgress : null) || {
        completedExperiments: {},
        unlockedBadges: [],
        totalXp: 0,
        totalStars: 0,
      };

      if (experimentId) {
        existing.completedExperiments[experimentId] = {
          completedAt: new Date().toISOString(),
          score: score || 100,
          stars: stars || 3,
        };
      }
      if (badgeId && !existing.unlockedBadges.includes(badgeId)) {
        existing.unlockedBadges.push(badgeId);
      }
      existing.totalXp = (existing.totalXp || 0) + (xp || 0);
      existing.totalStars = (existing.totalStars || 0) + (stars || 0);

      await userRef.set(
        {
          virtualLabsProgress: existing,
          stars: (doc.exists ? doc.data().stars || 0 : 0) + (stars || 0),
        },
        { merge: true }
      );

      return res.status(200).json({ success: true, progress: existing });
    }
  } catch (error) {
    console.error("Virtual Labs API error:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
}

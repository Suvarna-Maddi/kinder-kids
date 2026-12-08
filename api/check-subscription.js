import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb, verifyAuthToken } from "./_lib/firebase-admin.js";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const decodedToken = await verifyAuthToken(req);
    const userId = decodedToken.uid;
    const db = getAdminDb();

    const userRef = db.collection("users").doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: "User not found" });
    }

    const userData = userDoc.data();

    if (userData.isPremium && userData.subscriptionExpiryDate) {
      const now = Timestamp.now();
      const expiryDate = userData.subscriptionExpiryDate;

      if (expiryDate.toMillis() < now.toMillis()) {
        await userRef.update({
          isPremium: false,
          premiumUnlocked: false,
        });

        return res.status(200).json({
          isActive: false,
          message: "Subscription expired",
          expiryDate: expiryDate.toDate().toISOString(),
        });
      }

      return res.status(200).json({
        isActive: true,
        message: "Subscription is active",
        expiryDate: expiryDate.toDate().toISOString(),
        subscriptionStartDate: userData.subscriptionStartDate
          ? userData.subscriptionStartDate.toDate().toISOString()
          : null,
      });
    }

    return res.status(200).json({
      isActive: false,
      message: "User does not have an active subscription",
    });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status === 401 || status === 403) {
      return res.status(status).json({ message: error.message });
    }
    console.error("Error checking subscription");
    return res.status(500).json({ message: "Internal server error checking subscription" });
  }
}

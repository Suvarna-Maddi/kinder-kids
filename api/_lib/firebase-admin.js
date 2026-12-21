import { initializeApp, cert, getApps, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export const SUBSCRIPTION_PLANS = {
  preschool: {
    id: "preschool",
    label: "Pre-School Student",
    amountInr: 49,
    currency: "INR",
    durationDays: 30,
  },
  school: {
    id: "school",
    label: "School Student (Grades 1–10)",
    amountInr: 99,
    currency: "INR",
    durationDays: 30,
  },
  college: {
    id: "college",
    label: "College Student",
    amountInr: 149,
    currency: "INR",
    durationDays: 30,
  },
  organization: {
    id: "organization",
    label: "Organization (Bulk)",
    amountInr: 29, // per student seat
    minSeats: 10,
    maxSeats: 5000,
    currency: "INR",
    durationDays: 30,
  },
  // Backward-compatible alias
  monthly: {
    id: "monthly",
    label: "Pre-School Student",
    amountInr: 49,
    currency: "INR",
    durationDays: 30,
  },
};

export function getFirebaseAdminApp() {
  if (getApps().length > 0) {
    return getApp();
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    : undefined;

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Server configuration error: Firebase Admin credentials are not configured.");
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
}

export function getAdminDb() {
  getFirebaseAdminApp();
  return getFirestore();
}

export async function verifyAuthToken(req) {
  getFirebaseAdminApp();
  const authHeader = req.headers?.authorization || req.headers?.Authorization;
  if (!authHeader || typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    const err = new Error("Missing or invalid Authorization header");
    err.statusCode = 401;
    throw err;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    const err = new Error("Empty bearer token");
    err.statusCode = 401;
    throw err;
  }

  let decodedToken;
  try {
    // Check revocation & disabled-account status
    decodedToken = await getAuth().verifyIdToken(token, true);
  } catch {
    const err = new Error("Invalid or expired authentication token");
    err.statusCode = 401;
    throw err;
  }

  // Require verified email for all accounts (including administrators)
  if (decodedToken.email_verified !== true) {
    const err = new Error("Email verification required");
    err.statusCode = 403;
    throw err;
  }

  return decodedToken;
}

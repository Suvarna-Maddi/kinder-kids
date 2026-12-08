import crypto from "crypto";
import Razorpay from "razorpay";
import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb, verifyAuthToken } from "./_lib/firebase-admin.js";

function timingSafeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const decodedToken = await verifyAuthToken(req);
    const userId = decodedToken.uid;

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing required payment verification fields" });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret) {
      console.error("Razorpay configuration missing on server.");
      return res.status(500).json({ message: "Server payment configuration missing" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (!timingSafeEqualHex(expectedSignature, razorpay_signature)) {
      return res.status(400).json({ success: false, message: "Invalid payment signature" });
    }

    const db = getAdminDb();
    const orderRef = db.collection("orders").doc(razorpay_order_id);
    const orderSnap = await orderRef.get();

    if (!orderSnap.exists) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const orderData = orderSnap.data();
    if (orderData.userId !== userId) {
      return res.status(403).json({ success: false, message: "Order does not belong to authenticated user" });
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (!payment || payment.order_id !== razorpay_order_id) {
      return res.status(400).json({ success: false, message: "Payment does not match order" });
    }
    if (payment.status !== "captured") {
      return res.status(400).json({ success: false, message: "Payment is not captured" });
    }
    if (payment.amount !== orderData.expectedAmount * 100 || payment.currency !== orderData.currency) {
      return res.status(400).json({ success: false, message: "Payment amount or currency mismatch" });
    }

    const now = Timestamp.now();
    const durationDays = orderData.durationDays || 30;
    const durationMs = durationDays * 24 * 60 * 60 * 1000;

    const paymentRef = db.collection("payments").doc(razorpay_order_id);
    const userRef = db.collection("users").doc(userId);
    const lockRef = db.collection("order_locks").doc(`${userId}_${orderData.planId}`);

    let computedExpiryDate;

    await db.runTransaction(async (transaction) => {
      const freshOrderSnap = await transaction.get(orderRef);
      if (!freshOrderSnap.exists || freshOrderSnap.data().status !== "created") {
        throw new Error("Duplicate payment record");
      }

      const lockSnap = await transaction.get(lockRef);
      if (!lockSnap.exists || lockSnap.data().status !== "created" || lockSnap.data().orderId !== razorpay_order_id) {
        throw new Error("Invalid or missing order lock");
      }

      const paymentDoc = await transaction.get(paymentRef);
      if (paymentDoc.exists) {
        throw new Error("Duplicate payment record");
      }

      const userDoc = await transaction.get(userRef);
      let baseTimeMs = now.toMillis();
      let subscriptionStartDate = now;

      if (userDoc.exists) {
        const userData = userDoc.data();
        if (
          userData.isPremium &&
          userData.subscriptionExpiryDate &&
          userData.subscriptionExpiryDate.toMillis() > now.toMillis()
        ) {
          // Active subscription renewal: extend from existing expiry date
          baseTimeMs = userData.subscriptionExpiryDate.toMillis();
          subscriptionStartDate = userData.subscriptionStartDate || now;
        }
      }

      computedExpiryDate = Timestamp.fromDate(new Date(baseTimeMs + durationMs));

      transaction.set(paymentRef, {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        amount: orderData.expectedAmount,
        currency: orderData.currency,
        planId: orderData.planId,
        status: "success",
        userId,
        purchaseTimestamp: now,
      });

      transaction.update(orderRef, {
        status: "paid",
        paymentId: razorpay_payment_id,
        paidAt: now,
      });

      const lockRef = db.collection("order_locks").doc(`${userId}_${orderData.planId}`);
      transaction.set(
        lockRef,
        {
          status: "paid",
          orderId: razorpay_order_id,
          paidAt: now,
        },
        { merge: true },
      );

      transaction.set(
        userRef,
        {
          isPremium: true,
          premiumUnlocked: true,
          subscriptionStartDate,
          subscriptionExpiryDate: computedExpiryDate,
          paymentId: razorpay_payment_id,
        },
        { merge: true },
      );
    });

    return res.status(200).json({
      success: true,
      message: "Payment verified and premium unlocked",
      paymentId: razorpay_payment_id,
      expiryDate: computedExpiryDate.toDate().toISOString(),
    });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status === 401 || status === 403) {
      return res.status(status).json({ success: false, message: error.message });
    }
    if (error.message === "Duplicate payment record") {
      return res.status(200).json({
        success: true,
        message: "Payment already processed",
      });
    }
    if (error.message === "User already has an active subscription") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    console.error("Error verifying payment");
    return res.status(500).json({ success: false, message: "Internal server error verifying payment" });
  }
}

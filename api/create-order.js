import Razorpay from "razorpay";
import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb, SUBSCRIPTION_PLANS, verifyAuthToken } from "./_lib/firebase-admin.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const decodedToken = await verifyAuthToken(req);
    const userId = decodedToken.uid;

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const planId = typeof body.planId === "string" ? body.planId : "preschool";
    const plan = SUBSCRIPTION_PLANS[planId];

    if (!plan) {
      return res.status(400).json({ message: "Invalid subscription plan" });
    }

    let seatCount = 1;
    if (plan.id === "organization") {
      const requestedSeats = Number(body.seatCount ?? plan.minSeats);
      if (!Number.isInteger(requestedSeats) || requestedSeats < plan.minSeats || requestedSeats > plan.maxSeats) {
        return res.status(400).json({
          message: `Organization plans require between ${plan.minSeats} and ${plan.maxSeats} seats.`,
        });
      }
      seatCount = requestedSeats;
    }

    const expectedAmountInr = plan.id === "organization" ? plan.amountInr * seatCount : plan.amountInr;

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.error("Razorpay keys are missing in environment variables.");
      return res.status(500).json({ message: "Payment gateway configuration missing" });
    }

    const db = getAdminDb();
    const lockRef = db.collection("order_locks").doc(`${userId}_${plan.id}`);
    const fifteenMinsAgoMs = Date.now() - 15 * 60 * 1000;

    // Atomic per-user/per-plan lock to prevent concurrent duplicate pending orders
    const lockResult = await db.runTransaction(async (transaction) => {
      const lockSnap = await transaction.get(lockRef);
      if (lockSnap.exists) {
        const lockData = lockSnap.data();
        const lockTimeMs = lockData.createdAt?.toMillis ? lockData.createdAt.toMillis() : 0;
        if (lockTimeMs > fifteenMinsAgoMs) {
          if (lockData.status === "created" && lockData.orderId) {
            return { reuseOrder: lockData };
          }
          if (lockData.status === "creating") {
            return { inProgress: true };
          }
        }
      }
      transaction.set(lockRef, {
        userId,
        planId: plan.id,
        status: "creating",
        createdAt: Timestamp.now(),
      });
      return { acquired: true };
    });

    if (lockResult.inProgress) {
      return res.status(409).json({ message: "Order creation already in progress. Please retry shortly." });
    }

    if (lockResult.reuseOrder) {
      return res.status(200).json({
        order_id: lockResult.reuseOrder.orderId,
        amount: lockResult.reuseOrder.expectedAmount * 100,
        currency: lockResult.reuseOrder.currency,
        key_id: process.env.RAZORPAY_KEY_ID,
      });
    }

    let order;
    try {
      const instance = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });

      const options = {
        amount: expectedAmountInr * 100,
        currency: plan.currency,
        receipt: `rcpt_${userId.slice(0, 10)}_${Date.now()}`,
        notes: {
          userId,
          planId: plan.id,
          seatCount: String(seatCount),
        },
      };

      order = await instance.orders.create(options);
    } catch (razorpayErr) {
      await lockRef.delete().catch(() => {});
      throw razorpayErr;
    }

    try {
      const batch = db.batch();
      const now = Timestamp.now();
      batch.set(db.collection("orders").doc(order.id), {
        orderId: order.id,
        userId,
        planId: plan.id,
        seatCount,
        expectedAmount: expectedAmountInr,
        currency: plan.currency,
        durationDays: plan.durationDays,
        status: "created",
        createdAt: now,
      });

      batch.set(lockRef, {
        userId,
        planId: plan.id,
        orderId: order.id,
        expectedAmount: plan.amountInr,
        currency: plan.currency,
        status: "created",
        createdAt: now,
      });
      await batch.commit();
    } catch (persistErr) {
      await lockRef.set({ status: "failed", updatedAt: Timestamp.now() }, { merge: true }).catch(() => {});
      throw persistErr;
    }

    return res.status(200).json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status === 401 || status === 403) {
      return res.status(status).json({ message: error.message });
    }
    console.error("Error creating Razorpay order");
    return res.status(500).json({ message: "Failed to create order" });
  }
}

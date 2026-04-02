import { onCall, onRequest, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

initializeApp();
const db = getFirestore();

const paymongoSecretKey = defineSecret("PAYMONGO_SECRET_KEY");

// The base URL of the deployed frontend app
const APP_URL = "https://solarbuddy-89fc6.web.app";

/**
 * Creates a PayMongo Checkout Session for GCash payment.
 * Called from the frontend with the user's UID.
 */
export const createCheckoutSession = onCall(
  { secrets: [paymongoSecretKey] },
  async (request) => {
    // Ensure the caller is authenticated
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be signed in to make a payment.");
    }

    const uid = request.auth.uid;
    const email = request.auth.token.email || "";

    const secretKey = paymongoSecretKey.value();
    const authHeader = "Basic " + Buffer.from(secretKey + ":").toString("base64");

    // Create PayMongo Checkout Session via REST API
    const response = await fetch("https://api.paymongo.com/v1/checkout_sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader,
      },
      body: JSON.stringify({
        data: {
          attributes: {
            line_items: [
              {
                name: "SolarBuddy Access",
                description: "One-time payment for full SolarBuddy app access",
                amount: 85000, // PHP 850.00 in centavos
                currency: "PHP",
                quantity: 1,
              },
            ],
            payment_method_types: ["gcash", "card", "grab_pay", "paymaya"],
            description: "SolarBuddy Access - One-time Payment",
            send_email_receipt: true,
            show_description: true,
            show_line_items: true,
            success_url: `${APP_URL}?payment=success&uid=${uid}`,
            cancel_url: `${APP_URL}?payment=cancelled`,
            metadata: {
              uid: uid,
              email: email,
            },
          },
        },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("PayMongo API error:", response.status, errorBody);
      throw new HttpsError("internal", "Failed to create checkout session. Please try again.");
    }

    const result = await response.json();
    const checkoutSession = result.data;
    const checkoutSessionId = checkoutSession.id;
    const checkoutUrl = checkoutSession.attributes.checkout_url;

    // Store checkout session reference in Firestore
    await db.collection("users").doc(uid).collection("payments").doc(checkoutSessionId).set({
      checkoutSessionId: checkoutSessionId,
      amount: 85000,
      currency: "PHP",
      status: "pending",
      createdAt: FieldValue.serverTimestamp(),
    });

    // Also store latest checkout session ID on user doc for easy lookup
    await db.collection("users").doc(uid).update({
      latestCheckoutSessionId: checkoutSessionId,
    });

    return {
      checkoutUrl: checkoutUrl,
      checkoutSessionId: checkoutSessionId,
    };
  }
);

/**
 * Webhook endpoint for PayMongo events.
 * Listens for checkout_session.payment.paid to auto-approve users.
 */
export const paymongoWebhook = onRequest(
  { secrets: [paymongoSecretKey] },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    try {
      const event = req.body;

      // Log the event for debugging
      console.log("PayMongo webhook event:", JSON.stringify(event, null, 2));

      const eventType = event?.data?.attributes?.type;

      if (eventType === "checkout_session.payment.paid") {
        const checkoutData = event.data.attributes.data;
        const checkoutSessionId = checkoutData?.id;
        const metadata = checkoutData?.attributes?.metadata;
        const uid = metadata?.uid;

        if (!uid) {
          console.error("No UID in webhook metadata. Session:", checkoutSessionId);
          res.status(200).send("OK - no UID found");
          return;
        }

        console.log(`Payment confirmed for user ${uid}, session ${checkoutSessionId}`);

        // Update user document - mark as paid and approved
        await db.collection("users").doc(uid).update({
          paymentStatus: "paid",
          approved: true,
          paidAt: FieldValue.serverTimestamp(),
          paymongoCheckoutSessionId: checkoutSessionId,
        });

        // Update payment subcollection document if it exists
        if (checkoutSessionId) {
          const paymentRef = db.collection("users").doc(uid).collection("payments").doc(checkoutSessionId);
          const paymentSnap = await paymentRef.get();
          if (paymentSnap.exists) {
            await paymentRef.update({
              status: "paid",
              paidAt: FieldValue.serverTimestamp(),
            });
          }
        }

        console.log(`User ${uid} approved after payment.`);
      }

      // Always respond 200 to acknowledge receipt
      res.status(200).send("OK");
    } catch (error) {
      console.error("Webhook processing error:", error);
      // Still return 200 so PayMongo doesn't retry excessively
      res.status(200).send("OK - processed with errors");
    }
  }
);

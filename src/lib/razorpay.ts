export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-script")) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailedResponse {
  error: {
    code: string;
    description: string;
    source: string;
    step: string;
    reason: string;
    metadata: {
      order_id: string;
      payment_id: string;
    };
  };
}

export const initiatePayment = async (
  amount: number,
  userDetails: { id?: string; name?: string; email?: string; contact?: string },
  onSuccess: (data: { success: boolean; paymentId: string; expiryDate: string; order_id?: string }) => void,
  onError: (error: any) => void,
) => {
  const isLoaded = await loadRazorpayScript();
  if (!isLoaded) {
    onError(new Error("Razorpay SDK failed to load. Are you online?"));
    return;
  }

  try {
    const { auth } = await import("./firebase");
    const currentUser = auth?.currentUser;
    if (!currentUser) {
      throw new Error("Please log in to continue with payment");
    }
    const idToken = await currentUser.getIdToken();

    // 1. Create order on backend using server-side plan pricing
    const orderResponse = await fetch("/api/create-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ planId: "monthly" }),
    });

    if (!orderResponse.ok) {
      const errBody = await orderResponse.json().catch(() => ({}));
      throw new Error(errBody.message || "Failed to create order");
    }

    const orderData = await orderResponse.json();

    // 2. Open Razorpay modal
    const options = {
      key: orderData.key_id, // Frontend only receives the public Key ID
      amount: orderData.amount,
      currency: orderData.currency,
      name: "Kinder Kids",
      description: "Premium Upgrade",
      order_id: orderData.order_id,
      handler: async function (response: RazorpaySuccessResponse) {
        try {
          const freshToken = await currentUser.getIdToken();
          // 3. Verify payment on backend
          const verifyResponse = await fetch("/api/verify-payment", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${freshToken}`,
            },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          const verifyData = await verifyResponse.json();

          if (verifyResponse.ok && verifyData.success) {
            onSuccess(verifyData);
          } else {
            onError(new Error(verifyData.message || "Payment verification failed"));
          }
        } catch (error) {
          onError(error);
        }
      },
      modal: {
        ondismiss: function () {
          onError(new Error("Payment cancelled by user"));
        },
      },
      prefill: {
        name: userDetails.name || "Kinder Kids User",
        email: userDetails.email || "hello@kinderkidsspace.in",
        contact: userDetails.contact || "",
      },
      theme: {
        color: "#3399cc",
      },
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const paymentObject = new (window as any).Razorpay(options);
    paymentObject.on("payment.failed", function (response: RazorpayFailedResponse) {
      onError(response.error);
    });
    paymentObject.open();
  } catch (error) {
    onError(error);
  }
};

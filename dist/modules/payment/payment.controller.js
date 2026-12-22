import { createCheckoutSession, handleStripeWebhook, verifyCheckoutSession, } from "./payment.service.js";
export const createPaymentController = async (req, res) => {
    try {
        const userId = req.user?.sub;
        const { deliveryAddress, buyNow } = req.body;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        if (!deliveryAddress?.customerName ||
            !deliveryAddress?.contactNumber ||
            !deliveryAddress?.address) {
            return res.status(400).json({
                success: false,
                message: "Delivery address is required.",
            });
        }
        const session = await createCheckoutSession(userId, deliveryAddress, buyNow);
        return res.status(200).json({
            success: true,
            data: session,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Payment session creation failed.",
        });
    }
};
export const stripeWebhookController = async (req, res) => {
    const signature = req.headers["stripe-signature"];
    if (typeof signature !== "string") {
        return res.status(400).send("Missing Stripe signature");
    }
    try {
        await handleStripeWebhook(req.body, signature);
        console.log("Stripe webhook processed successfully");
        return res.status(200).json({
            received: true,
        });
    }
    catch (error) {
        console.error("Stripe webhook error:", error);
        return res.status(400).send("Webhook failed");
    }
};
export const verifyPaymentController = async (req, res) => {
    try {
        const userId = req.user?.sub;
        const sessionId = req.params.sessionId;
        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized",
            });
        }
        if (typeof sessionId !== "string" || !sessionId) {
            return res.status(400).json({
                message: "Invalid session ID.",
            });
        }
        const result = await verifyCheckoutSession(sessionId, userId);
        return res.status(200).json(result);
    }
    catch (error) {
        return res.status(400).json({
            message: error instanceof Error ? error.message : "Payment verification failed.",
        });
    }
};
//# sourceMappingURL=payment.controller.js.map
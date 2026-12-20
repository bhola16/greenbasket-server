import { createCheckoutSession, handleStripeWebhook, } from "./payment.service.js";
export const createPaymentController = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { deliveryAddress } = req.body;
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
        const session = await createCheckoutSession(userId, deliveryAddress);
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
        return res.status(200).json({
            received: true,
        });
    }
    catch (error) {
        console.error("Stripe webhook error:", error);
        return res
            .status(400)
            .send(error instanceof Error ? error.message : "Webhook failed");
    }
};
//# sourceMappingURL=payment.controller.js.map
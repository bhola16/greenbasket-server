import { stripe } from "../../config/stripe.js";
import { orderCollection } from "../order/order.model.js";
import { confirmOrder, createOrder, failOrder, saveStripeSession, } from "../order/order.service.js";
export const createCheckoutSession = async (userId, deliveryAddress, buyNow) => {
    const order = await createOrder(userId, deliveryAddress, buyNow);
    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: order.items.map((item) => ({
            price_data: {
                currency: "bdt",
                product_data: {
                    name: item.name,
                },
                unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity,
        })),
        metadata: {
            orderId: order._id.toString(),
            userId,
        },
        success_url: `${process.env.FRONTEND_URL}/dashboard/customer/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/dashboard/customer/checkout/cancel`,
    });
    await saveStripeSession(order._id.toString(), session.id);
    return {
        sessionId: session.id,
        url: session.url,
    };
};
export const handleStripeWebhook = async (body, signature) => {
    const event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
    switch (event.type) {
        case "checkout.session.completed":
        case "checkout.session.async_payment_succeeded": {
            const session = event.data.object;
            if (session.payment_status === "paid") {
                const paymentIntentId = typeof session.payment_intent === "string"
                    ? session.payment_intent
                    : session.payment_intent?.id;
                if (!paymentIntentId) {
                    throw new Error("Missing payment intent ID.");
                }
                await confirmOrder(session.id, paymentIntentId);
            }
            break;
        }
        case "checkout.session.expired":
        case "checkout.session.async_payment_failed": {
            await failOrder(event.data.object.id);
            break;
        }
        default:
            break;
    }
};
export const verifyCheckoutSession = async (sessionId, userId) => {
    const order = await orderCollection().findOne({
        stripeSessionId: sessionId,
        userId,
    });
    if (!order) {
        throw new Error("Order not found or access denied.");
    }
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.metadata?.userId !== userId) {
        throw new Error("Unauthorized payment session.");
    }
    return {
        orderId: order._id?.toString(),
        paymentStatus: session.payment_status,
        orderPaymentStatus: order.paymentStatus,
        verified: session.payment_status === "paid" && order.paymentStatus === "PAID",
    };
};
//# sourceMappingURL=payment.service.js.map
import { ObjectId } from "mongodb";
import { client, db } from "../../config/db.js";
import { stripe } from "../../config/stripe.js";
import { cartCollection } from "../cart/cart.model.js";
import { getCart } from "../cart/cart.service.js";
import { storeCollection } from "../store/store.model.js";
import { orderCollection, } from "./order.model.js";
// Create order
export const createOrder = async (userId, deliveryAddress, buyNow) => {
    const cart = buyNow ? null : await getCart(userId);
    if (!buyNow && (!cart || cart.items.length === 0)) {
        throw new Error("Your cart is empty");
    }
    const itemsToPurchase = buyNow
        ? [
            {
                productId: buyNow.productId,
                quantity: buyNow.quantity,
            },
        ]
        : cart.items;
    const validatedItems = [];
    for (const item of itemsToPurchase) {
        if (!ObjectId.isValid(item.productId)) {
            throw new Error("Invalid product ID");
        }
        const product = await db.collection("products").findOne({
            _id: new ObjectId(item.productId),
        });
        if (!product || product.status !== "available") {
            throw new Error("Product is unavailable");
        }
        const stock = Number(product.stock);
        if (!Number.isSafeInteger(item.quantity) ||
            item.quantity < 1 ||
            !Number.isFinite(stock) ||
            item.quantity > stock) {
            throw new Error(`Insufficient stock for ${product.name}`);
        }
        const regularPrice = Number(product.price);
        const discount = Number(product.discount || 0);
        if (!Number.isFinite(regularPrice) ||
            regularPrice < 0 ||
            !Number.isFinite(discount) ||
            discount < 0) {
            throw new Error("Invalid product price");
        }
        const price = Math.round(Math.max(0, regularPrice - discount) * 100) / 100;
        validatedItems.push({
            productId: item.productId,
            storeId: product.storeId.toString(),
            name: product.name,
            image: product.imageUrl,
            category: product.category,
            unit: product.unit,
            storeName: product.storeName,
            price,
            regularPrice,
            discountedPrice: discount > 0 ? price : null,
            stockQuantity: stock,
            quantity: item.quantity,
            subtotal: Math.round(price * item.quantity * 100) / 100,
            status: "CONFIRMED",
        });
    }
    const totalPrice = Math.round(validatedItems.reduce((total, item) => total + item.subtotal, 0) * 100) / 100;
    const now = new Date();
    const order = {
        userId,
        userName: cart?.userName ?? deliveryAddress.customerName,
        deliveryAddress,
        items: validatedItems,
        totalPrice,
        checkoutType: buyNow ? "BUY_NOW" : "CART",
        orderStatus: "PENDING",
        paymentStatus: "UNPAID",
        paymentMethod: "STRIPE",
        createdAt: now,
        updatedAt: now,
    };
    const result = await orderCollection().insertOne(order);
    return {
        ...order,
        _id: result.insertedId,
    };
};
// Save Stripe session
export const saveStripeSession = async (orderId, sessionId) => {
    return orderCollection().updateOne({ _id: new ObjectId(orderId) }, {
        $set: {
            stripeSessionId: sessionId,
            updatedAt: new Date(),
        },
    });
};
// Confirm paid order
export const confirmOrder = async (sessionId, paymentIntentId) => {
    const session = client.startSession();
    try {
        await session.withTransaction(async () => {
            const order = await orderCollection().findOne({
                stripeSessionId: sessionId,
                paymentStatus: "UNPAID",
                orderStatus: "PENDING",
            }, { session });
            if (!order) {
                console.log("Order not found or already processed:", sessionId);
                return;
            }
            // Deduct product stock
            for (const item of order.items) {
                const result = await db.collection("products").updateOne({
                    _id: new ObjectId(item.productId),
                    stock: { $gte: item.quantity },
                }, [
                    {
                        $set: {
                            stock: { $subtract: ["$stock", item.quantity] },
                        },
                    },
                    {
                        $set: {
                            status: {
                                $cond: {
                                    if: { $eq: ["$stock", 0] },
                                    then: "unavailable",
                                    else: "$status",
                                },
                            },
                        },
                    },
                ], { session });
                if (!result.matchedCount) {
                    throw new Error(`Insufficient stock for ${item.name}`);
                }
            }
            const now = new Date();
            // Confirm paid order
            await orderCollection().updateOne({
                _id: order._id,
                paymentStatus: "UNPAID",
                orderStatus: "PENDING",
            }, {
                $set: {
                    orderStatus: "CONFIRMED",
                    paymentStatus: "PAID",
                    "items.$[].status": "CONFIRMED",
                    stripePaymentIntentId: paymentIntentId,
                    paidAt: now,
                    updatedAt: now,
                },
            }, { session });
            // Remove purchased items from cart
            if (order.checkoutType !== "BUY_NOW") {
                const carts = cartCollection();
                const cart = await carts.findOne({ userId: order.userId }, { session });
                if (cart) {
                    const remainingItems = cart.items.flatMap((item) => {
                        const purchased = order.items.find((p) => p.productId === item.productId);
                        if (!purchased)
                            return [item];
                        const quantity = item.quantity - purchased.quantity;
                        if (quantity <= 0)
                            return [];
                        return [
                            {
                                ...item,
                                quantity,
                                subtotal: Math.round(item.price * quantity * 100) / 100,
                            },
                        ];
                    });
                    await carts.updateOne({ userId: order.userId }, {
                        $set: {
                            items: remainingItems,
                            updatedAt: now,
                        },
                    }, { session });
                }
            }
        });
        console.log("Order transaction completed:", sessionId);
    }
    catch (error) {
        console.error("Confirm order error:", error);
        throw error;
    }
    finally {
        await session.endSession();
    }
};
// Handle failed payment
export const failOrder = async (sessionId) => {
    const now = new Date();
    return orderCollection().updateOne({
        stripeSessionId: sessionId,
        paymentStatus: "UNPAID",
        orderStatus: "PENDING",
    }, {
        $set: {
            orderStatus: "CANCELLED",
            paymentStatus: "FAILED",
            "items.$[].status": "CANCELLED",
            "items.$[].updatedAt": now,
            updatedAt: now,
        },
    });
};
// Get customer orders
export const getCustomerOrders = async (userId) => {
    return orderCollection().find({ userId }).sort({ createdAt: -1 }).toArray();
};
// Cancel customer order
export const cancelCustomerOrder = async (userId, orderId) => {
    if (!ObjectId.isValid(orderId)) {
        throw new Error("Invalid order ID.");
    }
    const filter = {
        _id: new ObjectId(orderId),
        userId,
        orderStatus: "PENDING",
        paymentStatus: "UNPAID",
    };
    const order = await orderCollection().findOne(filter);
    if (!order) {
        throw new Error("Order not found or cannot be cancelled.");
    }
    // Check Stripe before cancellation
    if (order.stripeSessionId) {
        const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
        if (session.payment_status === "paid") {
            throw new Error("Paid orders cannot be cancelled.");
        }
        if (session.payment_status === "no_payment_required") {
            throw new Error("This order requires payment review.");
        }
        if (session.status === "open") {
            await stripe.checkout.sessions.expire(session.id);
        }
        else if (session.status !== "expired") {
            throw new Error("Payment is processing. Please wait.");
        }
    }
    const now = new Date();
    const result = await orderCollection().updateOne(filter, {
        $set: {
            orderStatus: "CANCELLED",
            paymentStatus: "FAILED",
            "items.$[].status": "CANCELLED",
            "items.$[].updatedAt": now,
            updatedAt: now,
        },
    });
    if (!result.matchedCount) {
        throw new Error("Order status changed. Please refresh.");
    }
    return result;
};
// Get manager's approved store
const getManagerStore = async (email) => {
    const store = await storeCollection.findOne({
        managerEmail: email,
        status: "approved",
    });
    if (!store?._id) {
        throw new Error("Approved store not found.");
    }
    return store;
};
// Get manager orders (product-wise)
export const getManagerOrders = async (email) => {
    const store = await getManagerStore(email);
    const storeId = store._id.toString();
    const orders = await orderCollection()
        .find({
        "items.storeId": storeId,
        paymentStatus: "PAID",
    })
        .sort({ createdAt: -1 })
        .toArray();
    return orders.flatMap((order) => order.items
        .filter((item) => item.storeId === storeId)
        .map((item) => ({
        _id: order._id,
        customerName: order.deliveryAddress.customerName,
        deliveryAddress: order.deliveryAddress,
        createdAt: order.createdAt,
        item,
        totalPrice: item.subtotal,
        paymentStatus: order.paymentStatus,
        orderStatus: item.status ?? "CONFIRMED",
    })));
};
// Update individual product order status
export const updateManagerOrderStatus = async (email, orderId, productId, status) => {
    if (!ObjectId.isValid(orderId)) {
        throw new Error("Invalid order ID.");
    }
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID.");
    }
    const allowedStatuses = ["ACCEPTED", "REJECTED"];
    if (!allowedStatuses.includes(status)) {
        throw new Error("Invalid order status.");
    }
    const store = await getManagerStore(email);
    const storeId = store._id.toString();
    const now = new Date();
    const result = await orderCollection().updateOne({
        _id: new ObjectId(orderId),
        paymentStatus: "PAID",
        items: {
            $elemMatch: {
                productId,
                storeId,
                status: "CONFIRMED",
            },
        },
    }, {
        $set: {
            "items.$.status": status,
            "items.$.updatedAt": now,
            updatedAt: now,
        },
    });
    if (!result.matchedCount) {
        throw new Error("Product not found, already reviewed, or access denied.");
    }
    return result;
};
//# sourceMappingURL=order.service.js.map
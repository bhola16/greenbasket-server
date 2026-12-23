import { ObjectId } from "mongodb";
import { client, db } from "../../config/db.js";
import { stripe } from "../../config/stripe.js";
import { cartCollection } from "../cart/cart.model.js";
import { getCart } from "../cart/cart.service.js";
import { storeCollection } from "../store/store.model.js";
import { orderCollection, } from "./order.model.js";
// Allowed product status transitions
const allowedTransitions = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["READY_FOR_DELIVERY", "CANCELLED"],
    READY_FOR_DELIVERY: ["OUT_FOR_DELIVERY"],
    OUT_FOR_DELIVERY: [],
    CANCELLED: [],
};
// Calculate overall order status
const calculateOrderStatus = (items) => {
    const activeItems = items.filter((item) => item.status !== "CANCELLED");
    if (activeItems.length === 0) {
        return "CANCELLED";
    }
    const statusPriority = [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "READY_FOR_DELIVERY",
        "OUT_FOR_DELIVERY",
    ];
    return (statusPriority.find((status) => activeItems.some((item) => item.status === status)) ?? "PENDING");
};
// Calculate product status counts
const getStatusCounts = (items) => {
    const counts = {
        PENDING: 0,
        CONFIRMED: 0,
        PROCESSING: 0,
        READY_FOR_DELIVERY: 0,
        OUT_FOR_DELIVERY: 0,
        CANCELLED: 0,
    };
    for (const item of items) {
        counts[item.status] += 1;
    }
    return counts;
};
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
            // Waiting for store manager confirmation
            status: "PENDING",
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
            if (!order)
                return;
            const now = new Date();
            // Update payment status
            const result = await orderCollection().updateOne({
                _id: order._id,
                paymentStatus: "UNPAID",
            }, {
                $set: {
                    paymentStatus: "PAID",
                    stripePaymentIntentId: paymentIntentId,
                    paidAt: now,
                    updatedAt: now,
                },
            }, { session });
            // Clear cart only for cart checkout
            if (result.modifiedCount > 0 && order.checkoutType === "CART") {
                await cartCollection().updateOne({ userId: order.userId }, {
                    $set: {
                        items: [],
                        updatedAt: now,
                    },
                }, { session });
            }
        });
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
    const orders = await orderCollection()
        .find({ userId })
        .sort({ createdAt: -1 })
        .toArray();
    return orders.map((order) => ({
        ...order,
        statusCounts: getStatusCounts(order.items),
    }));
};
// Get customer dashboard overview
export async function getCustomerOverview(userId) {
    const result = await orderCollection()
        .aggregate([
        {
            $match: { userId },
        },
        {
            $facet: {
                stats: [
                    {
                        $group: {
                            _id: null,
                            totalOrders: { $sum: 1 },
                            pendingOrders: {
                                $sum: {
                                    $cond: [{ $eq: ["$orderStatus", "PENDING"] }, 1, 0],
                                },
                            },
                            activeOrders: {
                                $sum: {
                                    $cond: [
                                        {
                                            $in: [
                                                "$orderStatus",
                                                [
                                                    "CONFIRMED",
                                                    "PROCESSING",
                                                    "READY_FOR_DELIVERY",
                                                    "OUT_FOR_DELIVERY",
                                                ],
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                            },
                            cancelledOrders: {
                                $sum: {
                                    $cond: [{ $eq: ["$orderStatus", "CANCELLED"] }, 1, 0],
                                },
                            },
                            totalSpent: {
                                $sum: {
                                    $cond: [
                                        {
                                            $and: [
                                                { $eq: ["$paymentStatus", "PAID"] },
                                                { $ne: ["$orderStatus", "CANCELLED"] },
                                            ],
                                        },
                                        "$totalPrice",
                                        0,
                                    ],
                                },
                            },
                        },
                    },
                    { $project: { _id: 0 } },
                ],
                orderStatus: [
                    {
                        $group: {
                            _id: "$orderStatus",
                            value: { $sum: 1 },
                        },
                    },
                    {
                        $project: {
                            _id: 0,
                            name: "$_id",
                            value: 1,
                        },
                    },
                ],
                monthlySpending: [
                    {
                        $match: {
                            paymentStatus: "PAID",
                            orderStatus: { $ne: "CANCELLED" },
                        },
                    },
                    {
                        $group: {
                            _id: {
                                $dateToString: {
                                    format: "%Y-%m",
                                    date: "$createdAt",
                                    timezone: "Asia/Dhaka",
                                },
                            },
                            total: { $sum: "$totalPrice" },
                            orders: { $sum: 1 },
                        },
                    },
                    { $sort: { _id: 1 } },
                    {
                        $project: {
                            _id: 0,
                            month: "$_id",
                            total: 1,
                            orders: 1,
                        },
                    },
                ],
                recentOrders: [
                    { $sort: { createdAt: -1, _id: -1 } },
                    { $limit: 5 },
                    {
                        $project: {
                            _id: 1,
                            totalPrice: 1,
                            orderStatus: 1,
                            paymentStatus: 1,
                            createdAt: 1,
                        },
                    },
                ],
            },
        },
    ])
        .toArray();
    const data = result[0];
    return {
        totalOrders: data?.stats[0]?.totalOrders ?? 0,
        pendingOrders: data?.stats[0]?.pendingOrders ?? 0,
        activeOrders: data?.stats[0]?.activeOrders ?? 0,
        cancelledOrders: data?.stats[0]?.cancelledOrders ?? 0,
        totalSpent: data?.stats[0]?.totalSpent ?? 0,
        orderStatus: data?.orderStatus ?? [],
        monthlySpending: data?.monthlySpending ?? [],
        recentOrders: data?.recentOrders ?? [],
    };
}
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
// Get manager orders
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
    return orders.map((order) => {
        // Return only this manager's products
        const items = order.items.filter((item) => item.storeId === storeId);
        return {
            _id: order._id,
            customerName: order.deliveryAddress.customerName,
            deliveryAddress: order.deliveryAddress,
            createdAt: order.createdAt,
            updatedAt: order.updatedAt,
            items,
            totalPrice: Math.round(items.reduce((total, item) => total + item.subtotal, 0) * 100) / 100,
            paymentStatus: order.paymentStatus,
            orderStatus: calculateOrderStatus(items),
            statusCounts: getStatusCounts(items),
        };
    });
};
// Update individual product status
export const updateManagerOrderStatus = async (email, orderId, productId, status) => {
    if (!ObjectId.isValid(orderId)) {
        throw new Error("Invalid order ID.");
    }
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID.");
    }
    if (!Object.hasOwn(allowedTransitions, status)) {
        throw new Error("Invalid product status.");
    }
    const store = await getManagerStore(email);
    const storeId = store._id.toString();
    const session = client.startSession();
    try {
        return await session.withTransaction(async () => {
            const order = await orderCollection().findOne({
                _id: new ObjectId(orderId),
                "items.storeId": storeId,
                paymentStatus: "PAID",
            }, { session });
            if (!order) {
                throw new Error("Order not found or access denied.");
            }
            const product = order.items.find((item) => item.productId === productId && item.storeId === storeId);
            if (!product) {
                throw new Error("Product not found or access denied.");
            }
            // Prevent invalid or duplicate status updates
            if (!allowedTransitions[product.status]?.includes(status)) {
                throw new Error(`Cannot change status from ${product.status} to ${status}.`);
            }
            const now = new Date();
            // Reduce stock only on confirmation
            if (status === "CONFIRMED") {
                if (!Number.isSafeInteger(product.quantity) || product.quantity <= 0) {
                    throw new Error("Invalid product quantity.");
                }
                const products = db.collection("products");
                const result = await products.updateOne({
                    _id: new ObjectId(productId),
                    storeId: store._id,
                    stock: { $gte: product.quantity },
                }, [
                    {
                        $set: {
                            stock: {
                                $subtract: ["$stock", product.quantity],
                            },
                            updatedAt: now,
                        },
                    },
                    {
                        $set: {
                            status: {
                                $cond: [{ $gt: ["$stock", 0] }, "available", "unavailable"],
                            },
                        },
                    },
                ], { session });
                if (!result.matchedCount) {
                    throw new Error(`Insufficient stock for ${product.name}.`);
                }
            }
            // Update selected product status
            const updatedItems = order.items.map((item) => item.productId === productId && item.storeId === storeId
                ? {
                    ...item,
                    status,
                    updatedAt: now,
                }
                : item);
            // Calculate overall order status
            const overallStatus = calculateOrderStatus(updatedItems);
            const result = await orderCollection().updateOne({
                _id: new ObjectId(orderId),
                paymentStatus: "PAID",
                updatedAt: order.updatedAt,
            }, {
                $set: {
                    items: updatedItems,
                    orderStatus: overallStatus,
                    updatedAt: now,
                },
            }, { session });
            if (!result.matchedCount) {
                throw new Error("Order status changed. Please refresh.");
            }
            return {
                orderId,
                productId,
                status,
                orderStatus: overallStatus,
                message: "Product status updated successfully.",
            };
        });
    }
    finally {
        await session.endSession();
    }
};
//# sourceMappingURL=order.service.js.map
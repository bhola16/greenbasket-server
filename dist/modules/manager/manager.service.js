import { db } from "../../config/db.js";
import { orderCollection } from "../order/order.model.js";
import { storeCollection } from "../store/store.model.js";
export const getManagerOverview = async (email) => {
    const store = await storeCollection.findOne({
        managerEmail: email,
        status: "approved",
    });
    if (!store?._id) {
        throw new Error("Approved store not found.");
    }
    const storeId = store._id.toString();
    const products = db.collection("products");
    const orders = orderCollection();
    const [productStats, orderStats] = await Promise.all([
        // Product aggregation
        products
            .aggregate([
            {
                $match: {
                    storeId: store._id,
                },
            },
            {
                $group: {
                    _id: null,
                    totalProducts: { $sum: 1 },
                    availableProducts: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ["$status", "available"] },
                                        { $gt: ["$stock", 0] },
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                    lowStockProducts: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", 10] }],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                    outOfStockProducts: {
                        $sum: {
                            $cond: [{ $eq: ["$stock", 0] }, 1, 0],
                        },
                    },
                },
            },
        ])
            .toArray(),
        // Order aggregation
        orders
            .aggregate([
            {
                $match: {
                    "items.storeId": storeId,
                    paymentStatus: "PAID",
                },
            },
            // Keep only active items belonging to this store
            {
                $project: {
                    activeItems: {
                        $filter: {
                            input: "$items",
                            as: "item",
                            cond: {
                                $and: [
                                    { $eq: ["$$item.storeId", storeId] },
                                    { $ne: ["$$item.status", "CANCELLED"] },
                                ],
                            },
                        },
                    },
                },
            },
            // Calculate statistics for each order
            {
                $project: {
                    isPending: {
                        $in: ["PENDING", "$activeItems.status"],
                    },
                    isCompleted: {
                        $and: [
                            { $gt: [{ $size: "$activeItems" }, 0] },
                            {
                                $allElementsTrue: [
                                    {
                                        $map: {
                                            input: "$activeItems",
                                            as: "item",
                                            in: {
                                                $eq: ["$$item.status", "OUT_FOR_DELIVERY"],
                                            },
                                        },
                                    },
                                ],
                            },
                        ],
                    },
                    subtotal: {
                        $sum: "$activeItems.subtotal",
                    },
                },
            },
            // Calculate overall order statistics
            {
                $group: {
                    _id: null,
                    totalOrders: { $sum: 1 },
                    pendingOrders: {
                        $sum: {
                            $cond: ["$isPending", 1, 0],
                        },
                    },
                    completedOrders: {
                        $sum: {
                            $cond: ["$isCompleted", 1, 0],
                        },
                    },
                    totalSales: {
                        $sum: {
                            $cond: ["$isCompleted", "$subtotal", 0],
                        },
                    },
                },
            },
        ])
            .toArray(),
    ]);
    const product = productStats[0];
    const order = orderStats[0];
    return {
        totalProducts: product?.totalProducts ?? 0,
        availableProducts: product?.availableProducts ?? 0,
        lowStockProducts: product?.lowStockProducts ?? 0,
        outOfStockProducts: product?.outOfStockProducts ?? 0,
        totalOrders: order?.totalOrders ?? 0,
        pendingOrders: order?.pendingOrders ?? 0,
        completedOrders: order?.completedOrders ?? 0,
        totalSales: Math.round((order?.totalSales ?? 0) * 100) / 100,
    };
};
export const getManagerActivationStatus = async (email) => {
    const user = await db.collection("user").findOne({ email, role: "manager" }, {
        projection: {
            status: 1,
            activationRequestStatus: 1,
        },
    });
    if (!user) {
        throw new Error("Manager not found.");
    }
    return {
        status: user.status,
        activationRequestStatus: user.activationRequestStatus ?? "none",
    };
};
//# sourceMappingURL=manager.service.js.map
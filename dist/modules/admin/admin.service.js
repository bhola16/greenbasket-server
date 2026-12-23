import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import { orderCollection } from "../order/order.model.js";
import { productCollection } from "../product/product.model.js";
import { storeCollection } from "../store/store.model.js";
const userCollection = db.collection("user");
export const getAllManagers = async () => {
    return userCollection
        .find({ role: "manager" })
        .project({
        name: 1,
        email: 1,
        image: 1,
        role: 1,
        status: 1,
        createdAt: 1,
        activationRequestStatus: 1,
        activationRequestedAt: 1,
    })
        .sort({ createdAt: -1 })
        .toArray();
};
export const updateManagerStatus = async (id, status) => {
    return userCollection.findOneAndUpdate({
        _id: new ObjectId(id),
        role: "manager",
    }, {
        $set: {
            status,
            updatedAt: new Date(),
            activationRequestStatus: "none",
        },
    }, { returnDocument: "after" });
};
export const reviewActivationRequest = async (id, action) => {
    return userCollection.findOneAndUpdate({
        _id: new ObjectId(id),
        role: "manager",
        status: "inactive",
        activationRequestStatus: "pending",
    }, {
        $set: {
            status: action === "approve" ? "active" : "inactive",
            activationRequestStatus: action === "approve" ? "approved" : "rejected",
            updatedAt: new Date(),
        },
    }, { returnDocument: "after" });
};
export const getAdminOverview = async () => {
    const orders = orderCollection();
    const [totalCustomers, totalStoreManagers, totalStores, totalProducts, orderAnalytics,] = await Promise.all([
        userCollection.countDocuments({ role: "customer" }),
        userCollection.countDocuments({ role: "manager" }),
        storeCollection.countDocuments(),
        productCollection.countDocuments(),
        orders
            .aggregate([
            {
                $facet: {
                    // Overall order statistics
                    summary: [
                        {
                            $group: {
                                _id: null,
                                totalOrders: { $sum: 1 },
                                pendingOrders: {
                                    $sum: {
                                        $cond: [{ $eq: ["$orderStatus", "PENDING"] }, 1, 0],
                                    },
                                },
                                outForDeliveryOrders: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$orderStatus", "OUT_FOR_DELIVERY"] },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                                totalRevenue: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$paymentStatus", "PAID"] },
                                            "$totalPrice",
                                            0,
                                        ],
                                    },
                                },
                            },
                        },
                    ],
                    // Order status distribution
                    orderStatusDistribution: [
                        {
                            $group: {
                                _id: "$orderStatus",
                                count: { $sum: 1 },
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                status: "$_id",
                                count: 1,
                            },
                        },
                        { $sort: { count: -1 } },
                    ],
                    // Monthly orders and revenue
                    monthlyAnalytics: [
                        {
                            $match: {
                                createdAt: { $type: "date" },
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
                                orders: { $sum: 1 },
                                revenue: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$paymentStatus", "PAID"] },
                                            "$totalPrice",
                                            0,
                                        ],
                                    },
                                },
                            },
                        },
                        { $sort: { _id: -1 } },
                        { $limit: 12 },
                        {
                            $project: {
                                _id: 0,
                                month: "$_id",
                                orders: 1,
                                revenue: 1,
                            },
                        },
                        { $sort: { month: 1 } },
                    ],
                },
            },
        ])
            .toArray(),
    ]);
    const analytics = orderAnalytics[0];
    const summary = analytics?.summary?.[0];
    return {
        totalCustomers,
        totalStoreManagers,
        totalStores,
        totalProducts,
        totalOrders: summary?.totalOrders ?? 0,
        pendingOrders: summary?.pendingOrders ?? 0,
        outForDeliveryOrders: summary?.outForDeliveryOrders ?? 0,
        totalRevenue: summary?.totalRevenue ?? 0,
        orderStatusDistribution: analytics?.orderStatusDistribution ?? [],
        monthlyAnalytics: analytics?.monthlyAnalytics ?? [],
    };
};
// Get all customers
export const getAllCustomers = async () => {
    return userCollection
        .find({ role: "customer" })
        .project({
        name: 1,
        email: 1,
        image: 1,
        role: 1,
        status: 1,
        createdAt: 1,
    })
        .sort({ createdAt: -1 })
        .toArray();
};
// Update customer status
export const updateCustomerStatus = async (id, status) => {
    return userCollection.findOneAndUpdate({
        _id: new ObjectId(id),
        role: "customer",
    }, {
        $set: {
            status,
            updatedAt: new Date(),
        },
    }, { returnDocument: "after" });
};
// Get all admins
export const getAllAdmins = async () => {
    return userCollection
        .find({ role: "admin" })
        .project({
        name: 1,
        email: 1,
        image: 1,
        role: 1,
        status: 1,
        createdAt: 1,
    })
        .sort({ createdAt: -1 })
        .toArray();
};
// Update admin status
export const updateAdminStatus = async (id, status) => {
    return userCollection.findOneAndUpdate({
        _id: new ObjectId(id),
        role: "admin",
    }, {
        $set: {
            status,
            updatedAt: new Date(),
        },
    }, { returnDocument: "after" });
};
//# sourceMappingURL=admin.service.js.map
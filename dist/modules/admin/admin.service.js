import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import { orderCollection } from "../order/order.model.js";
import { productCollection } from "../product/product.model.js";
import { storeCollection } from "../store/store.model.js";
const userCollection = db.collection("user");
// ==================== MANAGERS ====================
// Get all managers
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
// Update manager status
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
// Review manager activation request
export const reviewManagerActivationRequest = async (id, action) => {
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
// ==================== CUSTOMERS ====================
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
        activationRequestStatus: 1,
        activationRequestedAt: 1,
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
            activationRequestStatus: "none",
            updatedAt: new Date(),
        },
    }, { returnDocument: "after" });
};
// Review customer activation request
export const reviewCustomerActivationRequest = async (id, action) => {
    return userCollection.findOneAndUpdate({
        _id: new ObjectId(id),
        role: "customer",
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
// ==================== ADMINS ====================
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
        activationRequestStatus: 1,
        activationRequestedAt: 1,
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
            activationRequestStatus: "none",
            updatedAt: new Date(),
        },
    }, { returnDocument: "after" });
};
// Review admin activation request
export const reviewAdminActivationRequest = async (id, action) => {
    return userCollection.findOneAndUpdate({
        _id: new ObjectId(id),
        role: "admin",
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
// ==================== ADMIN OVERVIEW ====================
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
                                            {
                                                $eq: ["$orderStatus", "OUT_FOR_DELIVERY"],
                                            },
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
// ==================== ADMIN ACCOUNT ACTIVATION ====================
export const getAdminActivationStatus = async (email) => {
    const admin = await userCollection.findOne({ email, role: "admin" }, {
        projection: {
            status: 1,
            activationRequestStatus: 1,
        },
    });
    if (!admin) {
        throw new Error("Admin not found.");
    }
    return {
        status: admin.status ?? "active",
        activationRequestStatus: admin.activationRequestStatus ?? "none",
    };
};
export const requestAdminActivation = async (email) => {
    return userCollection.findOneAndUpdate({
        email,
        role: "admin",
        status: "inactive",
        activationRequestStatus: { $ne: "pending" },
    }, {
        $set: {
            activationRequestStatus: "pending",
            activationRequestedAt: new Date(),
            updatedAt: new Date(),
        },
    }, { returnDocument: "after" });
};
//# sourceMappingURL=admin.service.js.map
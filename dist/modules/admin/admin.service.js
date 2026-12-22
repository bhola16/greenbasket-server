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
    const [totalCustomers, totalStoreManagers, totalStores, totalProducts, totalOrders, pendingOrders, outForDeliveryOrders, revenue,] = await Promise.all([
        userCollection.countDocuments({ role: "customer" }),
        userCollection.countDocuments({ role: "manager" }),
        storeCollection.countDocuments(),
        productCollection.countDocuments(),
        orders.countDocuments(),
        orders.countDocuments({ orderStatus: "PENDING" }),
        orders.countDocuments({ orderStatus: "OUT_FOR_DELIVERY" }),
        orders
            .aggregate([
            { $match: { paymentStatus: "PAID" } },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$totalPrice" },
                },
            },
        ])
            .toArray(),
    ]);
    return {
        totalCustomers,
        totalStoreManagers,
        totalStores,
        totalProducts,
        totalOrders,
        pendingOrders,
        outForDeliveryOrders,
        totalRevenue: revenue[0]?.total ?? 0,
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
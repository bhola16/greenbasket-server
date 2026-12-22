import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import { applyForStoreService, getMyStoreService, updateRejectedStoreService, getAllStoresService, updateStoreStatusService, } from "./store.service.js";
const validStatuses = ["pending", "approved", "rejected"];
// Manager applies for a store
export const applyForStore = async (req, res) => {
    try {
        const userId = req.user?.sub;
        if (!userId || !ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const manager = await db.collection("user").findOne({
            _id: new ObjectId(userId),
            role: "manager",
            status: "active",
        });
        if (!manager) {
            return res.status(403).json({
                success: false,
                message: "Access denied.",
            });
        }
        const managerEmail = manager.email;
        const { storeName, description, address, phone } = req.body;
        if (typeof storeName !== "string" ||
            typeof address !== "string" ||
            typeof phone !== "string" ||
            (description !== undefined && typeof description !== "string") ||
            !storeName.trim() ||
            !address.trim() ||
            !phone.trim()) {
            return res.status(400).json({
                success: false,
                message: "Invalid store application data.",
            });
        }
        const store = await applyForStoreService({
            managerEmail,
            storeName: storeName.trim(),
            description: description?.trim() || "",
            address: address.trim(),
            phone: phone.trim(),
        });
        return res.status(201).json({
            success: true,
            message: "Store application submitted successfully.",
            data: store,
        });
    }
    catch (error) {
        if (error.message === "MANAGER_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Manager account not found.",
            });
        }
        if (error.message === "NOT_A_MANAGER") {
            return res.status(403).json({
                success: false,
                message: "Only managers can apply for a store.",
            });
        }
        if (error.message === "STORE_APPLICATION_EXISTS" || error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You already have a store application.",
            });
        }
        console.error("Apply for store error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to submit store application.",
        });
    }
};
// Manager gets their own store
export const getMyStore = async (req, res) => {
    try {
        const userId = req.user?.sub;
        if (!userId || !ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const manager = await db.collection("user").findOne({
            _id: new ObjectId(userId),
            role: "manager",
            status: "active",
        });
        if (!manager) {
            return res.status(403).json({
                success: false,
                message: "Access denied.",
            });
        }
        const managerEmail = manager.email;
        const store = await getMyStoreService(managerEmail);
        if (!store) {
            return res.status(404).json({
                success: false,
                message: "Apply for a store.",
            });
        }
        return res.status(200).json({
            success: true,
            data: store,
        });
    }
    catch (error) {
        console.error("Get my store error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve your store.",
        });
    }
};
// Manager resubmits a rejected application
// Admin gets all store applications
export const resubmitStoreApplication = async (req, res) => {
    try {
        const userId = req.user?.sub;
        if (!userId || !ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const manager = await db.collection("user").findOne({
            _id: new ObjectId(userId),
            role: "manager",
            status: "active",
        });
        if (!manager) {
            return res.status(403).json({
                success: false,
                message: "Access denied.",
            });
        }
        const managerEmail = manager.email;
        const { storeName, description, address, phone } = req.body;
        if (typeof storeName !== "string" ||
            typeof address !== "string" ||
            typeof phone !== "string" ||
            (description !== undefined && typeof description !== "string") ||
            !storeName.trim() ||
            !address.trim() ||
            !phone.trim()) {
            return res.status(400).json({
                success: false,
                message: "Invalid store application data.",
            });
        }
        const store = await updateRejectedStoreService(managerEmail, {
            storeName: storeName.trim(),
            description: description?.trim() || "",
            address: address.trim(),
            phone: phone.trim(),
        });
        if (!store) {
            return res.status(404).json({
                success: false,
                message: "No rejected store application found.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Store application resubmitted successfully.",
            data: store,
        });
    }
    catch (error) {
        console.error("Resubmit store error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to resubmit store application.",
        });
    }
};
// Admin gets all store applications
export const getAllStoreApplications = async (req, res) => {
    try {
        const stores = await getAllStoresService();
        return res.status(200).json({
            success: true,
            message: "Store applications retrieved successfully.",
            data: stores,
        });
    }
    catch (error) {
        console.error("Get all store applications error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve store applications.",
        });
    }
};
// Admin approves, rejects, or sets an application to pending
export const updateStoreStatus = async (req, res) => {
    try {
        const storeId = String(req.params.storeId);
        const { status, rejectionReason } = req.body;
        if (typeof status !== "string" ||
            !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be pending, approved, or rejected.",
            });
        }
        if (status === "rejected" &&
            (typeof rejectionReason !== "string" || !rejectionReason.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a rejection reason.",
            });
        }
        const store = await updateStoreStatusService(storeId, status, status === "rejected" ? rejectionReason : undefined);
        if (!store) {
            return res.status(404).json({
                success: false,
                message: "Store application not found.",
            });
        }
        return res.status(200).json({
            success: true,
            message: `Store application ${status} successfully.`,
            data: store,
        });
    }
    catch (error) {
        if (error.message === "INVALID_STORE_ID") {
            return res.status(400).json({
                success: false,
                message: "Invalid store ID.",
            });
        }
        console.error("Update store status error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update store status.",
        });
    }
};
//# sourceMappingURL=store.controller.js.map
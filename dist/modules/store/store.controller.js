import { applyForStoreService, getMyStoreService, updateRejectedStoreService, getAllStoresService, updateStoreStatusService, } from "./store.service.js";
const validStatuses = ["pending", "approved", "rejected"];
// Manager applies for a store
export const applyForStore = async (req, res) => {
    try {
        const { managerEmail, storeName, description, address, phone } = req.body;
        if (typeof managerEmail !== "string" ||
            typeof storeName !== "string" ||
            typeof address !== "string" ||
            typeof phone !== "string" ||
            (description !== undefined && typeof description !== "string") ||
            !managerEmail.trim() ||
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
            storeName,
            description,
            address,
            phone,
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
                message: "Only manager accounts can apply for a store.",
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
        const managerEmail = String(req.params.managerEmail).trim().toLowerCase();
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
export const resubmitStoreApplication = async (req, res) => {
    try {
        const managerEmail = String(req.params.managerEmail).trim().toLowerCase();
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
            storeName,
            description,
            address,
            phone,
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
        const status = req.query.status;
        if (status !== undefined &&
            (typeof status !== "string" ||
                !validStatuses.includes(status))) {
            return res.status(400).json({
                success: false,
                message: "Invalid store status filter.",
            });
        }
        const stores = await getAllStoresService(status);
        return res.status(200).json({
            success: true,
            results: stores.length,
            data: stores,
        });
    }
    catch (error) {
        console.error("Get store applications error:", error);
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
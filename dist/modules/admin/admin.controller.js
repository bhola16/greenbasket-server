import { ObjectId } from "mongodb";
import { getAdminOverview, getAllAdmins, getAllCustomers, getAllManagers, reviewActivationRequest, updateAdminStatus, updateCustomerStatus, updateManagerStatus, } from "./admin.service.js";
// ==================== MANAGERS ====================
export const getManagers = async (req, res) => {
    try {
        const managers = await getAllManagers();
        return res.status(200).json({
            success: true,
            data: managers.map((manager) => ({
                ...manager,
                status: manager.status ?? "active",
            })),
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve managers.",
        });
    }
};
export const changeManagerStatus = async (req, res) => {
    try {
        const id = req.params.id;
        const { status } = req.body ?? {};
        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid manager ID.",
            });
        }
        if (status !== "active" && status !== "inactive") {
            return res.status(400).json({
                success: false,
                message: "Invalid account status.",
            });
        }
        const manager = await updateManagerStatus(id, status);
        if (!manager) {
            return res.status(404).json({
                success: false,
                message: "Manager not found.",
            });
        }
        return res.status(200).json({
            success: true,
            message: `Manager ${status === "active" ? "activated" : "deactivated"} successfully.`,
            data: manager,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to update manager status.",
        });
    }
};
export const handleActivationRequest = async (req, res) => {
    try {
        const id = req.params.id;
        const { action } = req.body ?? {};
        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid manager ID.",
            });
        }
        if (action !== "approve" && action !== "reject") {
            return res.status(400).json({
                success: false,
                message: "Invalid action.",
            });
        }
        const manager = await reviewActivationRequest(id, action);
        if (!manager) {
            return res.status(404).json({
                success: false,
                message: "Pending activation request not found.",
            });
        }
        return res.status(200).json({
            success: true,
            message: `Activation request ${action === "approve" ? "approved" : "rejected"} successfully.`,
            data: manager,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to review activation request.",
        });
    }
};
// ==================== CUSTOMERS ====================
export const getCustomers = async (req, res) => {
    try {
        const customers = await getAllCustomers();
        return res.status(200).json({
            success: true,
            data: customers.map((customer) => ({
                ...customer,
                status: customer.status ?? "active",
            })),
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve customers.",
        });
    }
};
export const changeCustomerStatus = async (req, res) => {
    try {
        const id = req.params.id;
        const { status } = req.body ?? {};
        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID.",
            });
        }
        if (status !== "active" && status !== "inactive") {
            return res.status(400).json({
                success: false,
                message: "Invalid account status.",
            });
        }
        const customer = await updateCustomerStatus(id, status);
        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found.",
            });
        }
        return res.status(200).json({
            success: true,
            message: `Customer ${status === "active" ? "activated" : "deactivated"} successfully.`,
            data: customer,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to update customer status.",
        });
    }
};
// ==================== ADMINS ====================
export const getAdmins = async (req, res) => {
    try {
        const admins = await getAllAdmins();
        return res.status(200).json({
            success: true,
            data: admins.map((admin) => ({
                ...admin,
                status: admin.status ?? "active",
            })),
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve admins.",
        });
    }
};
export const changeAdminStatus = async (req, res) => {
    try {
        const id = req.params.id;
        const { status } = req.body ?? {};
        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin ID.",
            });
        }
        // Prevent changing own account status
        if (req.user?.id === id) {
            return res.status(403).json({
                success: false,
                message: "You cannot change your own account status.",
            });
        }
        if (status !== "active" && status !== "inactive") {
            return res.status(400).json({
                success: false,
                message: "Invalid account status.",
            });
        }
        const admin = await updateAdminStatus(id, status);
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found.",
            });
        }
        return res.status(200).json({
            success: true,
            message: `Admin ${status === "active" ? "activated" : "deactivated"} successfully.`,
            data: admin,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to update admin status.",
        });
    }
};
// ==================== OVERVIEW ====================
export const getOverview = async (req, res) => {
    try {
        const data = await getAdminOverview();
        return res.status(200).json({
            success: true,
            data,
        });
    }
    catch (error) {
        console.error("Admin overview error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve admin overview.",
        });
    }
};
//# sourceMappingURL=admin.controller.js.map
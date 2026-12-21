import { ObjectId } from "mongodb";
import { getAdminOverview, getAllManagers, reviewActivationRequest, updateManagerStatus, } from "./admin.service.js";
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
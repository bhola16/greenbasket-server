import { ObjectId } from "mongodb";
import { getManagerActivationStatus, getManagerOverview } from "./manager.service.js";
import { db } from "../../config/db.js";
export const getOverview = async (req, res) => {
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
        });
        if (!manager) {
            return res.status(403).json({
                success: false,
                message: "Access denied.",
            });
        }
        const data = await getManagerOverview(manager.email);
        return res.status(200).json({
            success: true,
            message: "Manager overview retrieved successfully.",
            data,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to retrieve overview.",
        });
    }
};
export const requestAccountActivation = async (req, res) => {
    try {
        const userId = req.user?.sub;
        if (!userId || !ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const users = db.collection("user");
        const manager = await users.findOne({
            _id: new ObjectId(userId),
            role: "manager",
        });
        if (!manager) {
            return res.status(403).json({
                success: false,
                message: "Access denied.",
            });
        }
        if (manager.status !== "inactive") {
            return res.status(400).json({
                success: false,
                message: "Account is not inactive.",
            });
        }
        const result = await users.updateOne({
            _id: manager._id,
            status: "inactive",
            activationRequestStatus: { $ne: "pending" },
        }, {
            $set: {
                activationRequestStatus: "pending",
                activationRequestedAt: new Date(),
            },
        });
        if (!result.modifiedCount) {
            return res.status(409).json({
                success: false,
                message: "Activation request already pending or account changed.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Activation request submitted successfully.",
        });
    }
    catch (error) {
        console.error("Activation request error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to submit activation request.",
        });
    }
};
export const getManagerActivationStatusController = async (req, res) => {
    try {
        const email = req.user?.email;
        if (!email) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized.",
            });
        }
        const data = await getManagerActivationStatus(email);
        return res.status(200).json({
            success: true,
            data,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to get activation status.",
        });
    }
};
//# sourceMappingURL=manager.controller.js.map
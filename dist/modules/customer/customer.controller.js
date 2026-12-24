import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
export const getActivationStatus = async (req, res) => {
    try {
        const userId = req.user?.sub;
        if (!userId || !ObjectId.isValid(userId)) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const customer = await db.collection("user").findOne({
            _id: new ObjectId(userId),
            role: "customer",
        });
        if (!customer) {
            return res.status(404).json({ message: "Customer not found." });
        }
        return res.status(200).json({
            success: true,
            activationRequestStatus: customer.activationRequestStatus ?? null,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to fetch activation status.",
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
        const customer = await users.findOne({
            _id: new ObjectId(userId),
            role: "customer",
        });
        if (!customer) {
            return res.status(403).json({
                success: false,
                message: "Access denied.",
            });
        }
        if (customer.status !== "inactive") {
            return res.status(400).json({
                success: false,
                message: "Account is not inactive.",
            });
        }
        const result = await users.updateOne({
            _id: customer._id,
            status: "inactive",
            activationRequestStatus: { $ne: "pending" },
        }, {
            $set: {
                activationRequestStatus: "pending",
                activationRequestedAt: new Date(),
            },
        });
        if (!result.modifiedCount) {
            const updatedCustomer = await users.findOne({
                _id: customer._id,
            });
            if (updatedCustomer?.activationRequestStatus === "pending") {
                return res.status(200).json({
                    success: true,
                    message: "Your activation request is already pending.",
                });
            }
            return res.status(409).json({
                success: false,
                message: "Account status has changed.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Activation request submitted successfully.",
        });
    }
    catch (error) {
        console.error("Customer activation request error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to submit activation request.",
        });
    }
};
//# sourceMappingURL=customer.controller.js.map
import { ObjectId } from "mongodb";
import { db } from "../config/db.js";
export const verifyManager = async (req, res, next) => {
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
                message: "Access denied. Managers only.",
            });
        }
        if (manager.status !== "active") {
            return res.status(403).json({
                success: false,
                code: "MANAGER_INACTIVE",
                message: "Your account is inactive. Please request reactivation.",
            });
        }
        next();
    }
    catch (error) {
        console.error("Verify manager error:", error);
        return res.status(500).json({
            success: false,
            message: "Authentication failed.",
        });
    }
};
//# sourceMappingURL=verifyManager.js.map
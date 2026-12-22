import { ObjectId } from "mongodb";
import { db } from "../config/db.js";
export const verifyAdmin = async (req, res, next) => {
    try {
        const userId = req.user?.sub;
        if (!userId || !ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const admin = await db.collection("user").findOne({
            _id: new ObjectId(userId),
            role: "admin",
        });
        if (!admin) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admins only.",
            });
        }
        if (admin.status !== "active") {
            return res.status(403).json({
                success: false,
                code: "ADMIN_INACTIVE",
                message: "Your account is inactive.",
            });
        }
        next();
    }
    catch (error) {
        console.error("Verify admin error:", error);
        return res.status(500).json({
            success: false,
            message: "Authentication failed.",
        });
    }
};
//# sourceMappingURL=verifyAdmin.js.map
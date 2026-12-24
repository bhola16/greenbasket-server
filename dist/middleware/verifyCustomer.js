import { ObjectId } from "mongodb";
import { db } from "../config/db.js";
export const verifyCustomer = async (req, res, next) => {
    try {
        const userId = req.user?.sub;
        if (!userId || !ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const customer = await db.collection("user").findOne({
            _id: new ObjectId(userId),
            role: "customer",
        });
        if (!customer) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Customers only.",
            });
        }
        if (customer.status !== "active") {
            return res.status(403).json({
                success: false,
                code: "CUSTOMER_INACTIVE",
                message: "Your account is inactive. Please request reactivation.",
            });
        }
        next();
    }
    catch (error) {
        console.error("Verify customer error:", error);
        return res.status(500).json({
            success: false,
            message: "Authentication failed.",
        });
    }
};
//# sourceMappingURL=verifyCustomer.js.map
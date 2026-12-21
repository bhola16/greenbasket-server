import { db } from "../config/db.js";
export const verifyManager = async (req, res, next) => {
    try {
        const response = await fetch(`${process.env.FRONTEND_URL}/api/auth/get-session`, {
            headers: {
                cookie: req.headers.cookie || "",
            },
        });
        if (!response.ok) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const session = await response.json();
        if (!session?.user?.email) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const manager = await db.collection("user").findOne({
            email: session.user.email,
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
        req.user = {
            id: manager._id.toString(),
            name: manager.name,
            email: manager.email,
            role: manager.role,
        };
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
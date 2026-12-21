import { db } from "../config/db.js";
export const verifyAdmin = async (req, res, next) => {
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
        const admin = await db.collection("user").findOne({
            email: session.user.email,
        });
        if (!admin || admin.role !== "admin") {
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
        req.user = {
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: admin.role,
        };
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
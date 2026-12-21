export const verifyManager = async (req, res, next) => {
    try {
        const response = await fetch(`${process.env.FRONTEND_URL}/api/auth/get-session`, {
            headers: {
                cookie: req.headers.cookie || "",
            },
        });
        const session = await response.json();
        if (!response.ok || !session?.user) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        if (session.user.role !== "manager") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Managers only.",
            });
        }
        req.user = {
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
            role: session.user.role,
        };
        next();
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Authentication failed.",
        });
    }
};
//# sourceMappingURL=verifyManager.js.map
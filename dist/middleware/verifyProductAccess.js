export const verifyProductAccess = (req, res, next) => {
    const role = req.user?.role;
    if (!role || !["admin", "customer", "manager"].includes(role)) {
        return res.status(403).json({
            success: false,
            message: "Access denied.",
        });
    }
    next();
};
//# sourceMappingURL=verifyProductAccess.js.map
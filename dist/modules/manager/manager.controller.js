import { getManagerOverview } from "./manager.service.js";
export const getOverview = async (req, res) => {
    try {
        const email = req.query.email;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Manager email is required.",
            });
        }
        const data = await getManagerOverview(email);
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
//# sourceMappingURL=manager.controller.js.map
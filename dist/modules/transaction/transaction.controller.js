import { getAdminTransactions, } from "./transaction.service.js";
export const getTransactions = async (req, res) => {
    try {
        const { status } = req.query;
        const validStatuses = ["UNPAID", "PAID", "FAILED"];
        if (status !== undefined &&
            (typeof status !== "string" || !validStatuses.includes(status))) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status.",
            });
        }
        const transactions = await getAdminTransactions(status);
        return res.status(200).json({
            success: true,
            data: transactions,
        });
    }
    catch (error) {
        console.error("Get transactions error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve transactions.",
        });
    }
};
//# sourceMappingURL=transaction.controller.js.map
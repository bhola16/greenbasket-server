import { getManagerOrders, updateManagerOrderStatus } from "./order.service.js";
// Get manager orders
export const getManagerOrdersController = async (req, res) => {
    try {
        const email = req.user?.email;
        if (!email) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const orders = await getManagerOrders(email);
        return res.status(200).json({
            success: true,
            data: orders,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to fetch orders.",
        });
    }
};
// Update individual product status
export const updateManagerOrderStatusController = async (req, res) => {
    try {
        const email = req.user?.email;
        const { orderId } = req.params;
        const { productId, status } = req.body;
        if (!email) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        if (typeof orderId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID.",
            });
        }
        if (typeof productId !== "string" || !productId.trim()) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }
        const validStatuses = [
            "PENDING",
            "CONFIRMED",
            "PROCESSING",
            "READY_FOR_DELIVERY",
            "OUT_FOR_DELIVERY",
            "CANCELLED",
        ];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product status.",
            });
        }
        const result = await updateManagerOrderStatus(email, orderId, productId, status);
        return res.status(200).json({
            success: true,
            message: "Product status updated successfully.",
            data: result,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to update product status.",
        });
    }
};
//# sourceMappingURL=managerOrder.controller.js.map
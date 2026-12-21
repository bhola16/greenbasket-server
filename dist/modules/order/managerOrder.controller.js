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
        console.error("Get manager orders error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch manager orders.",
        });
    }
};
// Update individual product order status
export const updateManagerOrderStatusController = async (req, res) => {
    try {
        const email = req.user?.email;
        const { orderId, productId } = req.params;
        const { status } = req.body;
        if (!email) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        if (typeof orderId !== "string" ||
            typeof productId !== "string" ||
            typeof status !== "string") {
            return res.status(400).json({
                success: false,
                message: "Order ID, product ID and status are required.",
            });
        }
        if (status !== "ACCEPTED" && status !== "REJECTED") {
            return res.status(400).json({
                success: false,
                message: "Invalid product order status.",
            });
        }
        await updateManagerOrderStatus(email, orderId, productId, status);
        return res.status(200).json({
            success: true,
            message: `Product order ${status.toLowerCase()} successfully.`,
        });
    }
    catch (error) {
        console.error("Update manager order error:", error);
        return res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to update product order.",
        });
    }
};
//# sourceMappingURL=managerOrder.controller.js.map
import { ObjectId } from "mongodb";
import { cancelCustomerOrder, getCustomerOrders } from "./order.service.js";
// Get customer orders with product status counts
export const getCustomerOrdersController = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        const orders = await getCustomerOrders(userId);
        return res.status(200).json({
            success: true,
            data: orders,
        });
    }
    catch (error) {
        console.error("Get customer orders error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders.",
        });
    }
};
// Cancel customer order
export const cancelCustomerOrderController = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { orderId } = req.params;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        if (typeof orderId !== "string" || !ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID.",
            });
        }
        await cancelCustomerOrder(userId, orderId);
        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully.",
        });
    }
    catch (error) {
        console.error("Cancel customer order error:", error);
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to cancel order.",
        });
    }
};
//# sourceMappingURL=order.controller.js.map
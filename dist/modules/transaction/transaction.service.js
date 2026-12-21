import { orderCollection } from "../order/order.model.js";
export const getAdminTransactions = async (status) => {
    const filter = status ? { paymentStatus: status } : {};
    const orders = await orderCollection()
        .find(filter)
        .sort({ createdAt: -1 })
        .toArray();
    return orders.map((order) => ({
        transactionId: order.stripePaymentIntentId ?? order.stripeSessionId ?? null,
        orderId: order._id.toString(),
        orderNumber: order._id.toString().slice(-8).toUpperCase(),
        customerName: order.userName,
        amount: order.totalPrice,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt,
        paidAt: order.paidAt ?? null,
    }));
};
//# sourceMappingURL=transaction.service.js.map
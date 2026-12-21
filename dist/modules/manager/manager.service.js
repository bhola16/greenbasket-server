import { db } from "../../config/db.js";
import { orderCollection } from "../order/order.model.js";
import { storeCollection } from "../store/store.model.js";
export const getManagerOverview = async (email) => {
    const store = await storeCollection.findOne({
        managerEmail: email,
        status: "approved",
    });
    if (!store?._id) {
        throw new Error("Approved store not found.");
    }
    const storeId = store._id.toString();
    const products = db.collection("products");
    const orders = orderCollection();
    const [totalProducts, availableProducts, lowStockProducts, outOfStockProducts, storeOrders,] = await Promise.all([
        products.countDocuments({
            storeId: store._id,
        }),
        products.countDocuments({
            storeId: store._id,
            status: "available",
            stock: { $gt: 0 },
        }),
        products.countDocuments({
            storeId: store._id,
            stock: { $gt: 0, $lte: 10 },
        }),
        products.countDocuments({
            storeId: store._id,
            stock: 0,
        }),
        orders
            .find({
            "items.storeId": storeId,
            paymentStatus: "PAID",
        })
            .toArray(),
    ]);
    let pendingOrders = 0;
    let completedOrders = 0;
    let totalSales = 0;
    for (const order of storeOrders) {
        const items = order.items.filter((item) => item.storeId === storeId);
        const activeItems = items.filter((item) => item.status !== "CANCELLED");
        if (activeItems.some((item) => item.status === "PENDING")) {
            pendingOrders++;
        }
        const completed = activeItems.length > 0 &&
            activeItems.every((item) => item.status === "OUT_FOR_DELIVERY");
        if (completed) {
            completedOrders++;
            totalSales += activeItems.reduce((sum, item) => sum + item.subtotal, 0);
        }
    }
    return {
        totalProducts,
        availableProducts,
        lowStockProducts,
        outOfStockProducts,
        totalOrders: storeOrders.length,
        pendingOrders,
        completedOrders,
        totalSales: Math.round(totalSales * 100) / 100,
    };
};
//# sourceMappingURL=manager.service.js.map
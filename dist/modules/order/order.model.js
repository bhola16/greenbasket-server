import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
// Order collection
export const orderCollection = () => db.collection("orders");
// Create indexes
export const ensureOrderIndexes = async () => {
    const orders = orderCollection();
    // Customer orders
    await orders.createIndex({
        userId: 1,
        createdAt: -1,
    });
    // Prevent duplicate Stripe sessions
    await orders.createIndex({ stripeSessionId: 1 }, { unique: true, sparse: true });
    // Store manager orders
    await orders.createIndex({
        "items.storeId": 1,
        createdAt: -1,
    });
    // Individual product status
    await orders.createIndex({
        "items.storeId": 1,
        "items.status": 1,
    });
};
//# sourceMappingURL=order.model.js.map
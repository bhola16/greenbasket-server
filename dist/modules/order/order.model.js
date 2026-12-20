import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
export const orderCollection = () => db.collection("orders");
export const ensureOrderIndexes = async () => {
    const orders = orderCollection();
    await orders.createIndex({
        userId: 1,
        createdAt: -1,
    });
    await orders.createIndex({ stripeSessionId: 1 }, { unique: true, sparse: true });
};
//# sourceMappingURL=order.model.js.map
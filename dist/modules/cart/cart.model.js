import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
export const cartCollection = () => db.collection("carts");
export const ensureCartIndexes = async () => {
    await cartCollection().createIndex({ userId: 1 }, { unique: true });
};
//# sourceMappingURL=cart.model.js.map
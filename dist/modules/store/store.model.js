import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
export const storeCollection = db.collection("stores");
// Better Auth user collection
export const userCollection = db.collection("user");
export const ensureStoreIndexes = async () => {
    const indexes = await storeCollection.indexes();
    if (indexes.some((index) => index.name === "managerId_1")) {
        await storeCollection.dropIndex("managerId_1");
        console.log("Old managerId index removed successfully.");
    }
    await storeCollection.createIndex({ managerEmail: 1 }, {
        unique: true,
        partialFilterExpression: {
            managerEmail: { $type: "string" },
        },
    });
    await storeCollection.createIndex({ status: 1 });
};
//# sourceMappingURL=store.model.js.map
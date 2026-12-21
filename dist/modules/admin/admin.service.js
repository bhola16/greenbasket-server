import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
const userCollection = db.collection("user");
export const getAllManagers = async () => {
    return userCollection
        .find({ role: "manager" })
        .project({
        name: 1,
        email: 1,
        image: 1,
        role: 1,
        status: 1,
        createdAt: 1,
        activationRequestStatus: 1,
        activationRequestedAt: 1,
    })
        .sort({ createdAt: -1 })
        .toArray();
};
export const updateManagerStatus = async (id, status) => {
    return userCollection.findOneAndUpdate({
        _id: new ObjectId(id),
        role: "manager",
    }, {
        $set: {
            status,
            updatedAt: new Date(),
            activationRequestStatus: "none",
        },
    }, { returnDocument: "after" });
};
export const reviewActivationRequest = async (id, action) => {
    return userCollection.findOneAndUpdate({
        _id: new ObjectId(id),
        role: "manager",
        status: "inactive",
        activationRequestStatus: "pending",
    }, {
        $set: {
            status: action === "approve" ? "active" : "inactive",
            activationRequestStatus: action === "approve" ? "approved" : "rejected",
            updatedAt: new Date(),
        },
    }, { returnDocument: "after" });
};
//# sourceMappingURL=admin.service.js.map
import { ObjectId } from "mongodb";
import type { Store, StoreStatus } from "./store.model.js";
import { storeCollection, userCollection } from "./store.model.js";

export interface ApplyStoreData {
  managerEmail: string;
  storeName: string;
  description?: string;
  address: string;
  phone: string;
}

export interface UpdateStoreData {
  storeName: string;
  description?: string;
  address: string;
  phone: string;
}

// Manager applies for a store
export const applyForStoreService = async (data: ApplyStoreData) => {
  const managerEmail = data.managerEmail.trim().toLowerCase();

  // Check manager account
  const manager = await userCollection.findOne({
    email: managerEmail,
  });

  if (!manager) {
    throw new Error("MANAGER_NOT_FOUND");
  }

  if (manager.role !== "manager") {
    throw new Error("NOT_A_MANAGER");
  }

  // Check existing application
  const existingStore = await storeCollection.findOne({
    managerEmail,
  });

  if (existingStore) {
    throw new Error("STORE_APPLICATION_EXISTS");
  }

  const store: Store = {
    managerEmail,
    storeName: data.storeName.trim(),
    description:
      typeof data.description === "string" ? data.description.trim() : "",
    address: data.address.trim(),
    phone: data.phone.trim(),
    status: "pending",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await storeCollection.insertOne(store);

  return {
    ...store,
    _id: result.insertedId,
  };
};

// Manager gets their own store
export const getMyStoreService = async (managerEmail: string) => {
  return storeCollection.findOne({
    managerEmail: managerEmail.trim().toLowerCase(),
  });
};

// Manager updates and resubmits a rejected application
export const updateRejectedStoreService = async (
  managerEmail: string,
  data: UpdateStoreData,
) => {
  return storeCollection.findOneAndUpdate(
    {
      managerEmail: managerEmail.trim().toLowerCase(),
      status: "rejected",
    },
    {
      $set: {
        storeName: data.storeName.trim(),
        description:
          typeof data.description === "string" ? data.description.trim() : "",
        address: data.address.trim(),
        phone: data.phone.trim(),
        status: "pending",
        rejectionReason: "",
        updatedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
    },
  );
};

// Admin gets all store applications
export const getAllStoresService = async (status?: StoreStatus) => {
  return storeCollection
    .find(status ? { status } : {})
    .sort({ createdAt: -1 })
    .toArray();
};

// Admin updates store application status
export const updateStoreStatusService = async (
  storeId: string,
  status: StoreStatus,
  rejectionReason?: string,
) => {
  if (!ObjectId.isValid(storeId)) {
    throw new Error("INVALID_STORE_ID");
  }

  return storeCollection.findOneAndUpdate(
    {
      _id: new ObjectId(storeId),
    },
    {
      $set: {
        status,
        updatedAt: new Date(),
        ...(status === "rejected"
          ? { rejectionReason: rejectionReason?.trim() || "" }
          : {}),
      },
      ...(status !== "rejected" ? { $unset: { rejectionReason: "" } } : {}),
    },
    {
      returnDocument: "after",
    },
  );
};

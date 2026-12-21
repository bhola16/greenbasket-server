import { ObjectId } from "mongodb";
import { productCollection, } from "./product.model.js";
import { storeCollection } from "../store/store.model.js";
const getProductStatus = (stock) => stock > 0 ? "available" : "unavailable";
// Get manager's approved store
const getApprovedStore = async (managerEmail) => {
    const store = await storeCollection.findOne({
        managerEmail: managerEmail.trim().toLowerCase(),
        status: "approved",
    });
    if (!store?._id) {
        throw new Error("APPROVED_STORE_NOT_FOUND");
    }
    return store;
};
// Create product
export const createProduct = async (data, managerEmail) => {
    const store = await getApprovedStore(managerEmail);
    const now = new Date();
    const product = {
        storeId: store._id,
        storeName: store.storeName,
        managerEmail: store.managerEmail,
        name: data.name.trim(),
        description: data.description.trim(),
        imageUrl: data.imageUrl.trim(),
        category: data.category.trim(),
        price: data.price,
        unit: data.unit.trim(),
        discount: data.discount,
        stock: data.stock,
        status: getProductStatus(data.stock),
        createdAt: now,
        updatedAt: now,
    };
    const result = await productCollection.insertOne(product);
    return {
        ...product,
        _id: result.insertedId,
    };
};
// Get products by store
export const getProductsByStore = async (storeId) => {
    if (!ObjectId.isValid(storeId)) {
        throw new Error("Invalid store ID.");
    }
    return productCollection
        .find({ storeId: new ObjectId(storeId) })
        .sort({ createdAt: -1 })
        .toArray();
};
// Update own product
export const updateProduct = async (productId, data, managerEmail) => {
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID.");
    }
    const store = await getApprovedStore(managerEmail);
    return productCollection.findOneAndUpdate({
        _id: new ObjectId(productId),
        storeId: store._id,
        managerEmail: store.managerEmail,
    }, {
        $set: {
            name: data.name.trim(),
            description: data.description.trim(),
            imageUrl: data.imageUrl.trim(),
            category: data.category.trim(),
            price: data.price,
            unit: data.unit.trim(),
            discount: data.discount,
            stock: data.stock,
            status: getProductStatus(data.stock),
            updatedAt: new Date(),
        },
    }, { returnDocument: "after" });
};
// Get product by ID
export const getProductById = async (productId) => {
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID.");
    }
    return productCollection.findOne({
        _id: new ObjectId(productId),
    });
};
// Delete own product
export const deleteProduct = async (productId, managerEmail) => {
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID.");
    }
    const store = await getApprovedStore(managerEmail);
    const result = await productCollection.deleteOne({
        _id: new ObjectId(productId),
        storeId: store._id,
        managerEmail: store.managerEmail,
    });
    return result.deletedCount > 0;
};
// Get all available products
export const getAllProducts = async (category, search) => {
    const filter = {
        status: "available",
        stock: { $gt: 0 },
    };
    if (category && category !== "All") {
        filter.category = category;
    }
    if (search?.trim()) {
        const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.name = {
            $regex: escaped,
            $options: "i",
        };
    }
    return productCollection.find(filter).sort({ createdAt: -1 }).toArray();
};
// Get product categories
export const getProductCategories = async () => {
    const categories = await productCollection.distinct("category", {
        status: "available",
        stock: { $gt: 0 },
    });
    return categories.sort();
};
//# sourceMappingURL=product.service.js.map
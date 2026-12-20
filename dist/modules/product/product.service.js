import { ObjectId } from "mongodb";
import { productCollection, } from "./product.model.js";
const getProductStatus = (stock) => stock > 0 ? "available" : "unavailable";
export const createProduct = async (data) => {
    if (!ObjectId.isValid(data.storeId)) {
        throw new Error("Invalid store ID.");
    }
    const now = new Date();
    const product = {
        storeId: new ObjectId(data.storeId),
        storeName: data.storeName.trim(),
        managerEmail: data.managerEmail.trim().toLowerCase(),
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
export const getProductsByStore = async (storeId) => {
    if (!ObjectId.isValid(storeId)) {
        throw new Error("Invalid store ID.");
    }
    return productCollection
        .find({ storeId: new ObjectId(storeId) })
        .sort({ createdAt: -1 })
        .toArray();
};
export const updateProduct = async (productId, data) => {
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID.");
    }
    const result = await productCollection.findOneAndUpdate({ _id: new ObjectId(productId) }, {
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
    return result;
};
export const getProductById = async (productId) => {
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID.");
    }
    return productCollection.findOne({
        _id: new ObjectId(productId),
    });
};
export const deleteProduct = async (productId) => {
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID.");
    }
    const result = await productCollection.deleteOne({
        _id: new ObjectId(productId),
    });
    return result.deletedCount > 0;
};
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
export const getProductCategories = async () => {
    const categories = await productCollection.distinct("category", {
        status: "available",
        stock: { $gt: 0 },
    });
    return categories.sort();
};
//# sourceMappingURL=product.service.js.map
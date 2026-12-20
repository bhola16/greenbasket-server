import { ObjectId } from "mongodb";
import {
  productCollection,
  type Product,
  type ProductStatus,
} from "./product.model.js";

export interface CreateProductInput {
  storeId: string;
  storeName: string;
  managerEmail: string;
  name: string;
  description: string;
  imageUrl: string;
  category: string;
  price: number;
  unit: string;
  discount: number;
  stock: number;
}

export interface UpdateProductInput {
  name: string;
  description: string;
  imageUrl: string;
  category: string;
  price: number;
  unit: string;
  discount: number;
  stock: number;
}

const getProductStatus = (stock: number): ProductStatus =>
  stock > 0 ? "available" : "unavailable";

export const createProduct = async (
  data: CreateProductInput,
): Promise<Product> => {
  if (!ObjectId.isValid(data.storeId)) {
    throw new Error("Invalid store ID.");
  }

  const now = new Date();

  const product: Product = {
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

export const getProductsByStore = async (
  storeId: string,
): Promise<Product[]> => {
  if (!ObjectId.isValid(storeId)) {
    throw new Error("Invalid store ID.");
  }

  return productCollection
    .find({ storeId: new ObjectId(storeId) })
    .sort({ createdAt: -1 })
    .toArray();
};

export const updateProduct = async (
  productId: string,
  data: UpdateProductInput,
): Promise<Product | null> => {
  if (!ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID.");
  }

  const result = await productCollection.findOneAndUpdate(
    { _id: new ObjectId(productId) },
    {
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
    },
    { returnDocument: "after" },
  );

  return result;
};



export const getProductById = async (
  productId: string,
): Promise<Product | null> => {
  if (!ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID.");
  }

  return productCollection.findOne({
    _id: new ObjectId(productId),
  });
};

export const deleteProduct = async (productId: string): Promise<boolean> => {
  if (!ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID.");
  }

  const result = await productCollection.deleteOne({
    _id: new ObjectId(productId),
  });

  return result.deletedCount > 0;
};

export const getAllProducts = async (
  category?: string,
  search?: string,
): Promise<Product[]> => {
  const filter: {
    status: ProductStatus;
    stock: { $gt: number };
    category?: string;
    name?: { $regex: string; $options: string };
  } = {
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

export const getProductCategories = async (): Promise<string[]> => {
  const categories = await productCollection.distinct("category", {
    status: "available",
    stock: { $gt: 0 },
  });

  return categories.sort();
};
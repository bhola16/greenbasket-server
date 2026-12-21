import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";

export interface CartItem {
  productId: string;
  storeId: string;
  name: string;
  image: string;
  category: string;
  unit: string;
  price: number;
  regularPrice: number;
  discountedPrice: number | null;
  storeName: string;
  stockQuantity: number;
  quantity: number;
  subtotal: number;
}

export interface Cart {
  _id?: ObjectId;
  userId: string;
  userName: string;
  items: CartItem[];
  createdAt: Date;
  updatedAt: Date;
}

export const cartCollection = () => db.collection<Cart>("carts");

export const ensureCartIndexes = async () => {
  await cartCollection().createIndex({ userId: 1 }, { unique: true });
};

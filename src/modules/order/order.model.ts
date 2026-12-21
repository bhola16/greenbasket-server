import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import type { CartItem } from "../cart/cart.model.js";

export interface DeliveryAddress {
  customerName: string;
  contactNumber: string;
  address: string;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED";

export interface OrderItem extends CartItem {
  status: "CONFIRMED" | "ACCEPTED" | "REJECTED";
  updatedAt?: Date;
}

export interface Order {
  _id?: ObjectId;

  userId: string;
  userName: string;

  deliveryAddress: DeliveryAddress;
  items: OrderItem[];

  totalPrice: number;

  orderStatus: OrderStatus;

  paymentStatus: "UNPAID" | "PAID" | "FAILED";
  paymentMethod: "STRIPE";

  checkoutType?: "CART" | "BUY_NOW";
  stripeSessionId?: string;
  stripePaymentIntentId?: string;

  createdAt: Date;
  updatedAt: Date;
  paidAt?: Date;
}

export const orderCollection = () => db.collection<Order>("orders");

export const ensureOrderIndexes = async () => {
  const orders = orderCollection();

  await orders.createIndex({
    userId: 1,
    createdAt: -1,
  });

  await orders.createIndex(
    { stripeSessionId: 1 },
    { unique: true, sparse: true },
  );

  await orders.createIndex({
    "items.storeId": 1,
    createdAt: -1,
  });
};

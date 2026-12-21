import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import type { CartItem } from "../cart/cart.model.js";

// Delivery address
export interface DeliveryAddress {
  customerName: string;
  contactNumber: string;
  address: string;
}

// Overall order status
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_DELIVERY"
  | "OUT_FOR_DELIVERY"
  | "CANCELLED";

// Individual product status
export type ProductStatus = OrderStatus;

// Individual order product
export interface OrderItem extends CartItem {
  status: ProductStatus;
  updatedAt?: Date;
}

// Order model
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

// Order collection
export const orderCollection = () => db.collection<Order>("orders");

// Create indexes
export const ensureOrderIndexes = async () => {
  const orders = orderCollection();

  // Customer orders
  await orders.createIndex({
    userId: 1,
    createdAt: -1,
  });

  // Prevent duplicate Stripe sessions
  await orders.createIndex(
    { stripeSessionId: 1 },
    { unique: true, sparse: true },
  );

  // Store manager orders
  await orders.createIndex({
    "items.storeId": 1,
    createdAt: -1,
  });

  // Individual product status
  await orders.createIndex({
    "items.storeId": 1,
    "items.status": 1,
  });
};

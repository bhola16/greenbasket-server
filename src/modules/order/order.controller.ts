import type { Request, Response } from "express";
import { createOrder } from "./order.service.js";

export const createOrderController = async (req: Request, res: Response) => {
  try {
    const { userId, deliveryAddress } = req.body;

    if (!userId || !deliveryAddress) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const order = await createOrder(userId, deliveryAddress);

    return res.status(201).json({
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    return res.status(400).json({
      message:
        error instanceof Error ? error.message : "Failed to create order",
    });
  }
};

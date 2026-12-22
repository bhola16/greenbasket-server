import type { Request, Response, NextFunction } from "express";
import { ObjectId } from "mongodb";
import { db } from "../config/db.js";

export const verifyCustomer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user?.sub;

    console.log("Customer user ID:", userId);
    console.log("Valid ObjectId:", userId && ObjectId.isValid(userId));


    
    if (!userId || !ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const customer = await db.collection("user").findOne({
      _id: new ObjectId(userId),
      role: "customer",
    });

    if (!customer) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Customers only.",
      });
    }

    if (customer.status !== "active") {
      return res.status(403).json({
        success: false,
        code: "CUSTOMER_INACTIVE",
        message: "Your account is inactive.",
      });
    }

    next();
  } catch (error) {
    console.error("Verify customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed.",
    });
  }
};

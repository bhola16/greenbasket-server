import type { Response } from "express";
import type { CustomerRequest } from "../../middleware/verifyCustomer.js";
import * as cartService from "./cart.service.js";

export const getCart = async (req: CustomerRequest, res: Response) => {
  try {
    const cart = await cartService.getCart(req.user!.id);

    res.status(200).json({
      success: true,
      data: cart ?? { items: [] },
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to load cart",
    });
  }
};

export const addToCart = async (req: CustomerRequest, res: Response) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const cart = await cartService.addToCart(
      req.user!.id,
      req.user!.name,
      productId,
      quantity,
    );

    res.status(200).json({
      success: true,
      message: "Added to cart successfully",
      data: cart,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to add product",
    });
  }
};

export const removeFromCart = async (req: CustomerRequest, res: Response) => {
  try {
    const cart = await cartService.removeFromCart(
      req.user!.id,
      req.params.productId as string,
    );

    res.status(200).json({
      success: true,
      message: "Product removed",
      data: cart,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to remove product",
    });
  }
};

export const clearCart = async (req: CustomerRequest, res: Response) => {
  try {
    const cart = await cartService.clearCart(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Cart cleared",
      data: cart,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to clear cart",
    });
  }
};

export const updateCartItem = async (req: CustomerRequest, res: Response) => {
  try {
    const { quantity } = req.body;

    const cart = await cartService.updateCartItem(
      req.user!.id,
      req.params.productId as string,
      quantity,
    );

    res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      data: cart,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to update cart",
    });
  }
};

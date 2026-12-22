import * as cartService from "./cart.service.js";
// Get cart
export const getCart = async (req, res) => {
    try {
        const cart = await cartService.getCart(req.user.sub);
        res.status(200).json({
            success: true,
            data: cart ?? { items: [] },
        });
    }
    catch {
        res.status(500).json({
            success: false,
            message: "Failed to load cart",
        });
    }
};
// Add to cart
export const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;
        const cart = await cartService.addToCart(req.user.sub, req.user.name, productId, quantity);
        res.status(200).json({
            success: true,
            message: "Added to cart successfully",
            data: cart,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to add product",
        });
    }
};
// Remove from cart
export const removeFromCart = async (req, res) => {
    try {
        const cart = await cartService.removeFromCart(req.user.sub, req.params.productId);
        res.status(200).json({
            success: true,
            message: "Product removed",
            data: cart,
        });
    }
    catch {
        res.status(500).json({
            success: false,
            message: "Failed to remove product",
        });
    }
};
// Clear cart
export const clearCart = async (req, res) => {
    try {
        const cart = await cartService.clearCart(req.user.sub);
        res.status(200).json({
            success: true,
            message: "Cart cleared",
            data: cart,
        });
    }
    catch {
        res.status(500).json({
            success: false,
            message: "Failed to clear cart",
        });
    }
};
// Update cart item
export const updateCartItem = async (req, res) => {
    try {
        const { quantity } = req.body;
        const cart = await cartService.updateCartItem(req.user.sub, req.params.productId, quantity);
        res.status(200).json({
            success: true,
            message: "Cart updated successfully",
            data: cart,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to update cart",
        });
    }
};
//# sourceMappingURL=cart.controller.js.map
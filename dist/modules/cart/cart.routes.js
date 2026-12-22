import { Router } from "express";
import { verifyCustomer } from "../../middleware/verifyCustomer.js";
import { addToCart, clearCart, getCart, removeFromCart, updateCartItem } from "./cart.controller.js";
import { verifyJWT } from "../../middleware/verifyToken.js";
const router = Router();
router.use(verifyJWT, verifyCustomer);
router.get("/", getCart);
router.post("/", addToCart);
router.patch("/:productId", updateCartItem);
router.delete("/:productId", removeFromCart);
router.delete("/", clearCart);
export default router;
//# sourceMappingURL=cart.routes.js.map
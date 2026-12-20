import { Router } from "express";
import * as cartController from "./cart.controller.js";
import { verifyCustomer } from "../../middleware/verifyCustomer.js";
const router = Router();
router.use(verifyCustomer);
router.get("/", cartController.getCart);
router.post("/", cartController.addToCart);
router.patch("/:productId", cartController.updateCartItem);
router.delete("/:productId", cartController.removeFromCart);
router.delete("/", cartController.clearCart);
export default router;
//# sourceMappingURL=cart.routes.js.map
import { Router } from "express";
import * as cartController from "./cart.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
const router = Router();
router.use(requireAuth);
router.use(requireRole("customer"));
router.get("/", cartController.getCart);
router.post("/", cartController.addToCart);
router.patch("/:productId", cartController.updateCartItem);
router.delete("/:productId", cartController.removeFromCart);
router.delete("/", cartController.clearCart);
export default router;
//# sourceMappingURL=cart.routes.js.map
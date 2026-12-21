import { Router } from "express";
import { verifyCustomer } from "../../middleware/verifyCustomer.js";
import { verifyManager } from "../../middleware/verifyManager.js";
import { getManagerOrdersController, updateManagerOrderStatusController, } from "./managerOrder.controller.js";
import { cancelCustomerOrderController, getCustomerOrdersController, } from "./order.controller.js";
const router = Router();
// Get customer orders
router.get("/", verifyCustomer, getCustomerOrdersController);
// Cancel customer order
router.patch("/:orderId/cancel", verifyCustomer, cancelCustomerOrderController);
// Manager routes
router.get("/manager", verifyManager, getManagerOrdersController);
// Update individual product order status
router.patch("/manager/:orderId/items/:productId/status", verifyManager, updateManagerOrderStatusController);
export default router;
//# sourceMappingURL=order.routes.js.map
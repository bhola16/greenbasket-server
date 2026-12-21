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
// Get manager orders
router.get("/manager", verifyManager, getManagerOrdersController);
// Update individual product status
router.patch("/manager/:orderId/status", verifyManager, updateManagerOrderStatusController);
export default router;
//# sourceMappingURL=order.routes.js.map
import { Router } from "express";
import { verifyCustomer } from "../../middleware/verifyCustomer.js";
import { cancelCustomerOrderController, getCustomerOrdersController, } from "./order.controller.js";
const router = Router();
// Get customer orders
router.get("/", verifyCustomer, getCustomerOrdersController);
// Cancel customer order
router.patch("/:orderId/cancel", verifyCustomer, cancelCustomerOrderController);
export default router;
//# sourceMappingURL=order.routes.js.map
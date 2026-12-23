import { Router } from "express";
import { verifyCustomer } from "../../middleware/verifyCustomer.js";
import { verifyManager } from "../../middleware/verifyManager.js";

import {
  getManagerOrdersController,
  updateManagerOrderStatusController,
} from "./managerOrder.controller.js";

import { verifyJWT } from "../../middleware/verifyToken.js";
import {
  cancelCustomerOrderController,
  getCustomerOrdersController,
  getCustomerOverviewController,
} from "./order.controller.js";

const router = Router();

// Get customer orders
router.get("/", verifyJWT, verifyCustomer, getCustomerOrdersController);

router.get(
  "/overview",
  verifyJWT,
  verifyCustomer,
  getCustomerOverviewController,
);


// Cancel customer order
router.patch(
  "/:orderId/cancel",
  verifyJWT,
  verifyCustomer,
  cancelCustomerOrderController,
);

// Get manager orders
router.get("/manager", verifyJWT, verifyManager, getManagerOrdersController);

// Update individual product status
router.patch(
  "/manager/:orderId/status",
  verifyJWT,
  verifyManager,
  updateManagerOrderStatusController,
);

export default router;

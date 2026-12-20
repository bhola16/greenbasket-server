import { Router } from "express";
import { verifyCustomer } from "../../middleware/verifyCustomer.js";
import { createPaymentController } from "./payment.controller.js";
const router = Router();
router.post("/checkout", verifyCustomer, createPaymentController);
export default router;
//# sourceMappingURL=payment.routes.js.map
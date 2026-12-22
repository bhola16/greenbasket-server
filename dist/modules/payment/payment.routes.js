import { Router } from "express";
import { verifyJWT } from "../../middleware/verifyToken.js";
import { verifyCustomer } from "../../middleware/verifyCustomer.js";
import { createPaymentController } from "./payment.controller.js";
const router = Router();
router.post("/checkout", verifyJWT, verifyCustomer, createPaymentController);
export default router;
//# sourceMappingURL=payment.routes.js.map
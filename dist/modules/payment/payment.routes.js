import { Router } from "express";
import { verifyCustomer } from "../../middleware/verifyCustomer.js";
import { verifyJWT } from "../../middleware/verifyToken.js";
import { createPaymentController, verifyPaymentController, } from "./payment.controller.js";
const router = Router();
router.post("/checkout", verifyJWT, verifyCustomer, createPaymentController);
router.get("/verify/:sessionId", verifyJWT, verifyCustomer, verifyPaymentController);
export default router;
//# sourceMappingURL=payment.routes.js.map
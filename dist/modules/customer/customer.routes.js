import { Router } from "express";
import { getActivationStatus, requestAccountActivation } from "./customer.controller.js";
import { verifyJWT } from "../../middleware/verifyToken.js";
const router = Router();
router.use(verifyJWT);
// Allow inactive customers to request activation
router.post("/request-activation", requestAccountActivation);
router.get("/activation-status", getActivationStatus);
export default router;
//# sourceMappingURL=customer.routes.js.map
import { Router } from "express";
import { getOverview, requestAccountActivation } from "./manager.controller.js";
import { verifyManager } from "../../middleware/verifyManager.js";
import { verifyJWT } from "../../middleware/verifyToken.js";
const router = Router();
// Verify JWT for all manager routes
router.use(verifyJWT);
// Allow inactive managers to request activation
router.post("/request-activation", requestAccountActivation);
// Verify active manager
router.use(verifyManager);
// Protected manager routes
router.get("/overview", getOverview);
export default router;
//# sourceMappingURL=manager.routes.js.map
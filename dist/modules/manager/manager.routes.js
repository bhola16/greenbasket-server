import { Router } from "express";
import { getOverview, requestAccountActivation } from "./manager.controller.js";
import { verifyManager } from "../../middleware/verifyManager.js";
const router = Router();
// Inactive managers can request activation
router.post("/request-activation", requestAccountActivation);
// Block inactive managers from normal operations
router.use(verifyManager);
router.get("/overview", getOverview);
export default router;
//# sourceMappingURL=manager.routes.js.map
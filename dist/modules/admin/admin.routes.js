import { Router } from "express";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
import { changeManagerStatus, getManagers, getOverview, handleActivationRequest, } from "./admin.controller.js";
const router = Router();
router.get("/overview", verifyAdmin, getOverview);
router.get("/managers", verifyAdmin, getManagers);
router.patch("/managers/:id/status", verifyAdmin, changeManagerStatus);
router.patch("/managers/:id/activation-request", verifyAdmin, handleActivationRequest);
export default router;
//# sourceMappingURL=admin.routes.js.map
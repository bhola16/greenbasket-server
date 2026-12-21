import { Router } from "express";
import { getOverview } from "./manager.controller.js";
const router = Router();
router.get("/overview", getOverview);
export default router;
//# sourceMappingURL=manager.routes.js.map
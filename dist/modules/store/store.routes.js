import { Router } from "express";
import { applyForStore, getAllStoreApplications, getMyStore, resubmitStoreApplication, updateStoreStatus, } from "./store.controller.js";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
import { verifyManager } from "../../middleware/verifyManager.js";
import { verifyJWT } from "../../middleware/verifyToken.js";
const router = Router();
// Manager routes
router.post("/apply", verifyJWT, verifyManager, applyForStore);
router.get("/my", verifyJWT, verifyManager, getMyStore);
router.patch("/my/resubmit", verifyJWT, verifyManager, resubmitStoreApplication);
// Admin routes
router.get("/applications", verifyJWT, verifyAdmin, getAllStoreApplications);
router.patch("/:storeId/status", verifyJWT, verifyAdmin, updateStoreStatus);
export default router;
//# sourceMappingURL=store.routes.js.map
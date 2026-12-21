import { Router } from "express";
import { applyForStore, getMyStore, resubmitStoreApplication, getAllStoreApplications, updateStoreStatus, } from "./store.controller.js";
import { verifyManager } from "../../middleware/verifyManager.js";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
const router = Router();
// Manager routes
router.post("/apply", verifyManager, applyForStore);
router.get("/my/:managerEmail", verifyManager, getMyStore);
router.patch("/my/:managerEmail/resubmit", verifyManager, resubmitStoreApplication);
// Admin routes
router.get("/applications", verifyAdmin, getAllStoreApplications);
router.patch("/:storeId/status", verifyAdmin, updateStoreStatus);
export default router;
//# sourceMappingURL=store.routes.js.map
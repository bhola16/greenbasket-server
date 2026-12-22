import { Router } from "express";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
import { verifyJWT } from "../../middleware/verifyToken.js";
import { changeManagerStatus, getManagers, getOverview, handleActivationRequest, getCustomers, changeCustomerStatus, getAdmins, changeAdminStatus, } from "./admin.controller.js";
const router = Router();
// Protect all admin routes
router.use(verifyJWT, verifyAdmin);
// Overview
router.get("/overview", getOverview);
// Managers
router.get("/managers", getManagers);
router.patch("/managers/:id/status", changeManagerStatus);
router.patch("/managers/:id/activation-request", handleActivationRequest);
// Customers
router.get("/customers", getCustomers);
router.patch("/customers/:id/status", changeCustomerStatus);
// Admins
router.get("/admins", getAdmins);
router.patch("/admins/:id/status", changeAdminStatus);
export default router;
//# sourceMappingURL=admin.routes.js.map
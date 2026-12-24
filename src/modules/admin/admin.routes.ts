import { Router } from "express";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
import { verifyJWT } from "../../middleware/verifyToken.js";

import {
  changeManagerStatus,
  getManagers,
  getOverview,
  handleActivationRequest,
  getCustomers,
  changeCustomerStatus,
  handleCustomerActivationRequest,
  getAdmins,
  changeAdminStatus,
  handleAdminActivationRequest,
  getAdminActivationStatusController,
  requestAdminActivationController,
} from "./admin.controller.js";

const router = Router();

// ==================== ACCOUNT ACTIVATION ====================
// Allow inactive admins to access these routes

router.get("/activation-status", verifyJWT, getAdminActivationStatusController);

router.post("/request-activation", verifyJWT, requestAdminActivationController);

// ==================== PROTECTED ADMIN ROUTES ====================

router.use(verifyJWT, verifyAdmin);

// ==================== OVERVIEW ====================

router.get("/overview", getOverview);

// ==================== MANAGERS ====================

router.get("/managers", getManagers);

router.patch("/managers/:id/status", changeManagerStatus);

router.patch("/managers/:id/activation-request", handleActivationRequest);

// ==================== CUSTOMERS ====================

router.get("/customers", getCustomers);

router.patch("/customers/:id/status", changeCustomerStatus);

router.patch(
  "/customers/:id/activation-request",
  handleCustomerActivationRequest,
);

// ==================== ADMINS ====================

router.get("/admins", getAdmins);

router.patch("/admins/:id/status", changeAdminStatus);

router.patch("/admins/:id/activation-request", handleAdminActivationRequest);

export default router;

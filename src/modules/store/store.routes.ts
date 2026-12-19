import { Router } from "express";

import {
  applyForStore,
  getMyStore,
  resubmitStoreApplication,
  getAllStoreApplications,
  updateStoreStatus,
} from "./store.controller.js";

const router = Router();

// Manager routes
router.post("/apply", applyForStore);
router.get("/my/:managerEmail", getMyStore);
router.patch("/my/:managerEmail/resubmit", resubmitStoreApplication);

// Admin routes
router.get("/applications", getAllStoreApplications);
router.patch("/:storeId/status", updateStoreStatus);

export default router;

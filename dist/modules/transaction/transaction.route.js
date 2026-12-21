import { Router } from "express";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
import { getTransactions } from "./transaction.controller.js";
const router = Router();
router.get("/admin", verifyAdmin, getTransactions);
export default router;
//# sourceMappingURL=transaction.route.js.map
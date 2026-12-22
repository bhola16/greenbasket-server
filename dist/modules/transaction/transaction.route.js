import { Router } from "express";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
import { getTransactions } from "./transaction.controller.js";
import { verifyJWT } from "../../middleware/verifyToken.js";
const router = Router();
router.get("/admin", verifyJWT, verifyAdmin, getTransactions);
export default router;
//# sourceMappingURL=transaction.route.js.map
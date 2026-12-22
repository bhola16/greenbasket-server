import { Router } from "express";
import { chatWithAI } from "./ai.controller.js";
import { verifyJWT } from "../../middleware/verifyToken.js";
import { verifyCustomer } from "../../middleware/verifyCustomer.js";
const router = Router();
router.post("/chat", verifyJWT, verifyCustomer, chatWithAI);
export default router;
//# sourceMappingURL=ai.routes.js.map
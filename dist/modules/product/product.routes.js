import { Router } from "express";
import { createProduct, deleteProduct, getAllProducts, getProductById, getProductCategories, getProductsByStore, updateProduct, } from "./product.controller.js";
import { verifyManager } from "../../middleware/verifyManager.js";
import { verifyProductAccess } from "../../middleware/verifyProductAccess.js";
import { verifyJWT } from "../../middleware/verifyToken.js";
const router = Router();
// Public routes
router.get("/", getAllProducts);
router.get("/categories", getProductCategories);
router.get("/store/:storeId", getProductsByStore);
// Authenticated users
router.get("/:productId", verifyJWT, verifyProductAccess, getProductById);
// Protected manager routes
router.post("/", verifyJWT, verifyManager, createProduct);
router.patch("/:productId", verifyJWT, verifyManager, updateProduct);
router.delete("/:productId", verifyJWT, verifyManager, deleteProduct);
export default router;
//# sourceMappingURL=product.routes.js.map
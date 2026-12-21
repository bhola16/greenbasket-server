import { Router } from "express";
import { createProduct, deleteProduct, getProductsByStore, updateProduct, getAllProducts, getProductCategories, getProductById, } from "./product.controller.js";
import { verifyManager } from "../../middleware/verifyManager.js";
const router = Router();
// Public routes
router.get("/", getAllProducts);
router.get("/categories", getProductCategories);
router.get("/store/:storeId", getProductsByStore);
router.get("/:productId", getProductById);
// Protected manager routes
router.post("/", verifyManager, createProduct);
router.patch("/:productId", verifyManager, updateProduct);
router.delete("/:productId", verifyManager, deleteProduct);
export default router;
//# sourceMappingURL=product.routes.js.map
import { Router } from "express";
import { createProduct, deleteProduct, getProductsByStore, updateProduct, getAllProducts, getProductCategories, getProductById, } from "./product.controller.js";
const router = Router();
router.get("/", getAllProducts);
router.get("/categories", getProductCategories);
router.get("/store/:storeId", getProductsByStore);
router.get("/:productId", getProductById);
router.post("/", createProduct);
router.patch("/:productId", updateProduct);
router.delete("/:productId", deleteProduct);
export default router;
//# sourceMappingURL=product.routes.js.map
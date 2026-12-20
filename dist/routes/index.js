import { Router } from "express";
import productRoutes from "../modules/product/product.routes.js";
import storeRoutes from "../modules/store/store.routes.js";
import cartRoutes from "../modules/cart/cart.routes.js";
const router = Router();
router.use("/stores", storeRoutes);
router.use("/products", productRoutes);
router.use("/cart", cartRoutes);
export default router;
//# sourceMappingURL=index.js.map
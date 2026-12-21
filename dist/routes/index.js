import { Router } from "express";
import productRoutes from "../modules/product/product.routes.js";
import storeRoutes from "../modules/store/store.routes.js";
import cartRoutes from "../modules/cart/cart.routes.js";
import orderRoutes from "../modules/order/order.routes.js";
import paymentRoutes from "../modules/payment/payment.routes.js";
import managerRoutes from "../modules/manager/manager.routes.js";
import adminRoutes from "../modules/admin/admin.routes.js";
const router = Router();
router.use("/admin", adminRoutes);
router.use("/stores", storeRoutes);
router.use("/products", productRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/payment", paymentRoutes);
router.use("/manager", managerRoutes);
export default router;
//# sourceMappingURL=index.js.map
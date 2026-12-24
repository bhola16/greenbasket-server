import { Router } from "express";
import adminRoutes from "../modules/admin/admin.routes.js";
import aiRoutes from "../modules/ai/ai.routes.js";
import cartRoutes from "../modules/cart/cart.routes.js";
import managerRoutes from "../modules/manager/manager.routes.js";
import orderRoutes from "../modules/order/order.routes.js";
import paymentRoutes from "../modules/payment/payment.routes.js";
import productRoutes from "../modules/product/product.routes.js";
import storeRoutes from "../modules/store/store.routes.js";
import transactionRoutes from "../modules/transaction/transaction.route.js";
import customerRoutes from "../modules/customer/customer.routes.js";

const router = Router();

router.use("/admin", adminRoutes);

router.use("/stores", storeRoutes);
router.use("/products", productRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/payment", paymentRoutes);
router.use("/manager", managerRoutes);
router.use("/customer", customerRoutes);
router.use("/transactions", transactionRoutes);
router.use("/ai", aiRoutes);


export default router;

import "dotenv/config";
import cors from "cors";
import express from "express";
import routes from "./routes/index.js";
import { stripeWebhookController } from "./modules/payment/payment.controller.js";
const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
}));
// Stripe webhook: before express.json()
app.post("/api/payment/webhook", express.raw({ type: "application/json" }), stripeWebhookController);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", routes);
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "GreenBasket API is running",
    });
});
export default app;
//# sourceMappingURL=app.js.map
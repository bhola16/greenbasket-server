import "dotenv/config";
import app from "./app.js";
import { client } from "./config/db.js";
import { ensureStoreIndexes } from "./modules/store/store.model.js";
import { ensureCartIndexes } from "./modules/cart/cart.model.js";
const PORT = process.env.PORT || 5000;
async function startServer() {
    try {
        await client.connect();
        console.log("MongoDB connected successfully");
        await ensureStoreIndexes();
        await ensureCartIndexes();
        console.log("Store indexes created successfully");
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    }
    catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}
startServer();
//# sourceMappingURL=index.js.map
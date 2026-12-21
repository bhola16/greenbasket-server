import * as productService from "./product.service.js";
const isValidProductData = (data) => {
    if (!data || typeof data !== "object")
        return false;
    return (typeof data.name === "string" &&
        data.name.trim().length > 0 &&
        typeof data.description === "string" &&
        typeof data.imageUrl === "string" &&
        data.imageUrl.trim().length > 0 &&
        typeof data.category === "string" &&
        data.category.trim().length > 0 &&
        typeof data.unit === "string" &&
        data.unit.trim().length > 0 &&
        typeof data.price === "number" &&
        Number.isFinite(data.price) &&
        data.price >= 0 &&
        typeof data.discount === "number" &&
        Number.isFinite(data.discount) &&
        data.discount >= 0 &&
        data.discount <= data.price &&
        typeof data.stock === "number" &&
        Number.isInteger(data.stock) &&
        data.stock >= 0);
};
// POST /api/products
export const createProduct = async (req, res) => {
    try {
        const managerEmail = req.user?.email;
        if (!managerEmail) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        if (!isValidProductData(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid product information.",
            });
        }
        const product = await productService.createProduct(req.body, managerEmail);
        return res.status(201).json({
            success: true,
            message: "Product added successfully.",
            data: product,
        });
    }
    catch (error) {
        if (error instanceof Error &&
            error.message === "APPROVED_STORE_NOT_FOUND") {
            return res.status(403).json({
                success: false,
                message: "Your store must be approved first.",
            });
        }
        console.error("Create product error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to add product.",
        });
    }
};
// GET /api/products/store/:storeId
export const getProductsByStore = async (req, res) => {
    try {
        const storeId = req.params.storeId;
        if (typeof storeId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid store ID.",
            });
        }
        const products = await productService.getProductsByStore(storeId);
        return res.status(200).json({
            success: true,
            message: "Products retrieved successfully.",
            data: products,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to retrieve products.",
        });
    }
};
// GET /api/products/:productId
export const getProductById = async (req, res) => {
    try {
        const { productId } = req.params;
        if (typeof productId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }
        const product = await productService.getProductById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Product fetched successfully.",
            data: product,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to retrieve product.",
        });
    }
};
// PATCH /api/products/:productId
export const updateProduct = async (req, res) => {
    try {
        const managerEmail = req.user?.email;
        const productId = req.params.productId;
        if (!managerEmail) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        if (typeof productId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }
        if (!isValidProductData(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid product information.",
            });
        }
        const product = await productService.updateProduct(productId, req.body, managerEmail);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found in your store.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            data: product,
        });
    }
    catch (error) {
        if (error instanceof Error &&
            error.message === "APPROVED_STORE_NOT_FOUND") {
            return res.status(403).json({
                success: false,
                message: "Your store must be approved first.",
            });
        }
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to update product.",
        });
    }
};
// DELETE /api/products/:productId
export const deleteProduct = async (req, res) => {
    try {
        const managerEmail = req.user?.email;
        const productId = req.params.productId;
        if (!managerEmail) {
            return res.status(401).json({
                success: false,
                message: "Please login first.",
            });
        }
        if (typeof productId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }
        const deleted = await productService.deleteProduct(productId, managerEmail);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Product not found in your store.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Product deleted successfully.",
            data: null,
        });
    }
    catch (error) {
        if (error instanceof Error &&
            error.message === "APPROVED_STORE_NOT_FOUND") {
            return res.status(403).json({
                success: false,
                message: "Your store must be approved first.",
            });
        }
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to delete product.",
        });
    }
};
// GET /api/products
export const getAllProducts = async (req, res) => {
    try {
        const category = typeof req.query.category === "string" ? req.query.category : undefined;
        const search = typeof req.query.search === "string" ? req.query.search : undefined;
        const products = await productService.getAllProducts(category, search);
        return res.status(200).json({
            success: true,
            message: "Products retrieved successfully.",
            data: products,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to retrieve products.",
        });
    }
};
// GET /api/products/categories
export const getProductCategories = async (req, res) => {
    try {
        const categories = await productService.getProductCategories();
        return res.status(200).json({
            success: true,
            message: "Categories retrieved successfully.",
            data: categories,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to retrieve categories.",
        });
    }
};
//# sourceMappingURL=product.controller.js.map
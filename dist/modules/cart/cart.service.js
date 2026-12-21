import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import { cartCollection } from "./cart.model.js";
export const getCart = async (userId) => {
    return cartCollection().findOne({ userId });
};
export const addToCart = async (userId, userName, productId, quantity = 1) => {
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID");
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Invalid quantity");
    }
    const product = await db.collection("products").findOne({
        _id: new ObjectId(productId),
    });
    if (!product || product.status !== "available") {
        throw new Error("Product is unavailable");
    }
    const regularPrice = Number(product.price);
    const discount = Number(product.discount || 0);
    const price = Math.max(0, regularPrice - discount);
    const stock = Number(product.stock);
    const cartItem = {
        productId,
        name: product.name,
        image: product.imageUrl,
        category: product.category,
        unit: product.unit,
        price,
        regularPrice,
        discountedPrice: discount > 0 ? price : null,
        storeName: product.storeName,
        stockQuantity: stock,
        quantity,
        subtotal: price * quantity,
        storeId: product.storeId.toString(),
    };
    const carts = cartCollection();
    // Create the cart if it does not exist.
    await carts.updateOne({ userId }, {
        $setOnInsert: {
            userId,
            userName,
            items: [],
            createdAt: new Date(),
            updatedAt: new Date(),
        },
    }, { upsert: true });
    // Atomically update an existing item or insert a new one.
    const result = await carts.updateOne({
        userId,
        $expr: {
            $lte: [
                {
                    $add: [
                        {
                            $ifNull: [
                                {
                                    $sum: {
                                        $map: {
                                            input: {
                                                $filter: {
                                                    input: "$items",
                                                    as: "item",
                                                    cond: {
                                                        $eq: ["$$item.productId", productId],
                                                    },
                                                },
                                            },
                                            as: "item",
                                            in: "$$item.quantity",
                                        },
                                    },
                                },
                                0,
                            ],
                        },
                        quantity,
                    ],
                },
                stock,
            ],
        },
    }, [
        {
            $set: {
                items: {
                    $cond: [
                        { $in: [productId, "$items.productId"] },
                        {
                            $map: {
                                input: "$items",
                                as: "item",
                                in: {
                                    $cond: [
                                        { $eq: ["$$item.productId", productId] },
                                        {
                                            $mergeObjects: [
                                                { $literal: cartItem },
                                                {
                                                    quantity: {
                                                        $add: ["$$item.quantity", quantity],
                                                    },
                                                    subtotal: {
                                                        $multiply: [
                                                            { $add: ["$$item.quantity", quantity] },
                                                            price,
                                                        ],
                                                    },
                                                },
                                            ],
                                        },
                                        "$$item",
                                    ],
                                },
                            },
                        },
                        {
                            $concatArrays: [
                                "$items",
                                { $literal: [cartItem] },
                            ],
                        },
                    ],
                },
                userName: { $literal: userName },
                updatedAt: "$$NOW",
            },
        },
    ]);
    if (!result.matchedCount) {
        throw new Error("Insufficient stock");
    }
    return getCart(userId);
};
export const removeFromCart = async (userId, productId) => {
    await cartCollection().updateOne({ userId }, {
        $pull: { items: { productId } },
        $set: { updatedAt: new Date() },
    });
    return getCart(userId);
};
export const clearCart = async (userId) => {
    await cartCollection().updateOne({ userId }, {
        $set: {
            items: [],
            updatedAt: new Date(),
        },
    });
    return getCart(userId);
};
export const updateCartItem = async (userId, productId, quantity) => {
    if (!ObjectId.isValid(productId)) {
        throw new Error("Invalid product ID");
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Invalid quantity");
    }
    const cart = await getCart(userId);
    const existingItem = cart?.items.find((item) => item.productId === productId);
    if (!existingItem) {
        throw new Error("Product not found in cart");
    }
    const product = await db.collection("products").findOne({
        _id: new ObjectId(productId),
    });
    if (!product || product.status !== "available") {
        throw new Error("Product is unavailable");
    }
    if (quantity > product.stock) {
        throw new Error("Insufficient stock");
    }
    const regularPrice = Number(product.price);
    const discount = Number(product.discount || 0);
    const price = Math.max(0, regularPrice - discount);
    const updatedItem = {
        ...existingItem,
        storeId: product.storeId.toString(),
        quantity,
        price,
        regularPrice,
        discountedPrice: discount > 0 ? price : null,
        stockQuantity: product.stock,
        subtotal: price * quantity,
    };
    await cartCollection().updateOne({
        userId,
        "items.productId": productId,
    }, {
        $set: {
            "items.$": updatedItem,
            updatedAt: new Date(),
        },
    });
    return getCart(userId);
};
//# sourceMappingURL=cart.service.js.map
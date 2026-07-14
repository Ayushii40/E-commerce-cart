const cartService = require("../services/cart.service");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const addToCart = asyncHandler(async (req, res) => {
    const { productId, quantity } = req.body;

    const cart = await cartService.addToCart(
        req.user._id,
        productId,
        quantity
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            cart,
            "Product added to cart successfully"
        )
    );
});

const getCart = asyncHandler(async (req, res) => {
    const cart = await cartService.getCart(req.user._id);

    return res.status(200).json(
        new ApiResponse(
            200,
            cart,
            "Cart fetched successfully"
        )
    );
});

const updateCartQuantity = asyncHandler(async (req, res) => {
    const { quantity } = req.body;
    const { productId } = req.params;

    const cart = await cartService.updateCartQuantity(
        req.user._id,
        productId,
        quantity
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            cart,
            "Cart updated successfully"
        )
    );
});

const removeCartItem = asyncHandler(async (req, res) => {
    const { productId } = req.params;

    const cart = await cartService.removeCartItem(
        req.user._id,
        productId
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            cart,
            "Item removed successfully"
        )
    );
});

const clearCart = asyncHandler(async (req, res) => {
    const result = await cartService.clearCart(req.user._id);

    return res.status(200).json(
        new ApiResponse(
            200,
            result,
            result.message
        )
    );
});

module.exports = {
    addToCart,
    getCart,
    updateCartQuantity,
    removeCartItem,
    clearCart
};
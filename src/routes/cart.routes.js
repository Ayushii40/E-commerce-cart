const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");

const {
    addToCartValidator,
    updateCartValidator,
    removeCartItemValidator,
} = require("../validators/cart.validator");

const {
    addToCart,
    getCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
} = require("../controllers/cart.controller");

router.use(protect);

router.post(
    "/",
    addToCartValidator,
    validate,
    addToCart
);

router.get(
    "/",
    getCart
);

router.put(
    "/:productId",
    updateCartValidator,
    validate,
    updateCartQuantity
);

router.delete(
    "/:productId",
    removeCartItemValidator,
    validate,
    removeCartItem
);

router.delete(
    "/",
    clearCart
);

module.exports = router;
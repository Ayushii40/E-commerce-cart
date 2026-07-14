const { body, param } = require("express-validator");

const addToCartValidator = [
    body("productId")
        .notEmpty()
        .withMessage("Product id is required")
        .isMongoId()
        .withMessage("Invalid product id"),

    body("quantity")
        .notEmpty()
        .withMessage("Quantity is required")
        .isInt({ min: 1 })
        .withMessage("Quantity must be greater than 0"),
];

const updateCartValidator = [
    param("productId")
        .isMongoId()
        .withMessage("Invalid product id"),

    body("quantity")
        .notEmpty()
        .withMessage("Quantity is required")
        .isInt({ min: 1 })
        .withMessage("Quantity must be greater than 0"),
];

const removeCartItemValidator = [
    param("productId")
        .isMongoId()
        .withMessage("Invalid product id"),
];

module.exports = {
    addToCartValidator,
    updateCartValidator,
    removeCartItemValidator,
};
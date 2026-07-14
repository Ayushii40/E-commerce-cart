const checkoutService = require("../services/checkout.service");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const checkout = asyncHandler(async (req, res) => {
    const order = await checkoutService.checkout(req.user._id);

    return res.status(201).json(
        new ApiResponse(
            201,
            order,
            "Order placed successfully"
        )
    );
});

module.exports = {
    checkout
};
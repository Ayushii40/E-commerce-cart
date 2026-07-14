const Order = require("../models/Order");
const ApiError = require("../utils/ApiError");

const getMyOrders = async (userId) => {
    const orders = await Order.find({ user: userId })
        .populate("items.product", "name description")
        .sort({ createdAt: -1 });

    if (orders.length === 0) {
        throw new ApiError(404, "No orders found");
    }

    return orders;
};

module.exports = {
    getMyOrders
};
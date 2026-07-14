const mongoose = require("mongoose");

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");

const ApiError = require("../utils/ApiError");

const checkout = async (userId) => {

    const session = await mongoose.startSession();

    try {

        session.startTransaction();

        const cart = await Cart.findOne({
            user: userId
        }).session(session);

        if (!cart) {
            throw new ApiError(404, "Cart not found");
        }

        if (cart.items.length === 0) {
            throw new ApiError(400, "Cart is empty");
        }

        const orderItems = [];
        let totalAmount = 0;

        for (const item of cart.items) {

            const product = await Product.findById(item.product).session(session);

            if (!product) {
                throw new ApiError(
                    404,
                    "One or more products no longer exist"
                );
            }

            if (!product.isActive) {
                throw new ApiError(
                    400,
                    `${product.name} is currently unavailable`
                );
            }

            if (product.stock < item.quantity) {
                throw new ApiError(
                    400,
                    `${product.name} has only ${product.stock} item(s) available`
                );
            }


            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: product._id,
                    isActive: true,
                    stock: { $gte: item.quantity }
                },
                {
                    $inc: {
                        stock: -item.quantity
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedProduct) {
                throw new ApiError(
                    400,
                    `${product.name} is out of stock or quantity has changed`
                );
            }

            const subtotal = product.price * item.quantity;

            orderItems.push({
                product: product._id,
                quantity: item.quantity,
                price: product.price,
                subtotal
            });

            totalAmount += subtotal;

        }

                const [order] = await Order.create(
            [
                {
                    user: userId,
                    items: orderItems,
                    totalAmount,
                    status: "PLACED"
                }
            ],
            { session }
        );

        cart.items = [];

        await cart.save({ session });

        await session.commitTransaction();

        return order;

    } catch (error) {

        await session.abortTransaction();

        throw error;

    } finally {

        await session.endSession();

    }
};

module.exports = {
    checkout
};


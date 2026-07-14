const Cart = require("../models/Cart");
const Product = require("../models/Product");

const ApiError = require("../utils/ApiError");

const calculateCartTotals = (cart) => {

    let totalItems = 0;

    let totalAmount = 0;

    const items = cart.items.map((item) => {

        const subtotal =
            item.product.price * item.quantity;

        totalItems += item.quantity;

        totalAmount += subtotal;

        return {

            productId: item.product._id,

            name: item.product.name,

            description: item.product.description,

            price: item.product.price,

            quantity: item.quantity,

            stock: item.product.stock,

            subtotal

        };

    });

    return {

        items,

        totalItems,

        totalAmount

    };

};

const validateProductForCart = (product, quantity) => {
    if (!product) {
        throw new ApiError(404, "Product not found");
    }

    if (!product.isActive) {
        throw new ApiError(400, "Product is currently unavailable");
    }

    if (product.stock === 0) {
        throw new ApiError(400, "Product is out of stock");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new ApiError(400, "Quantity must be greater than 0");
    }

    if (quantity > product.stock) {
        throw new ApiError(
            400,
            `Only ${product.stock} items available`
        );
    }
};


const populateAndCalculate = async (cart) => {
    await cart.populate("items.product");
    return calculateCartTotals(cart);
};


const addToCart = async (

    userId,

    productId,

    quantity

) => {

    const product =
        await Product.findById(productId);

       validateProductForCart(product, quantity);

    let cart =
        await Cart.findOne({

            user: userId

        });

    if (!cart) {

        cart = new Cart({

            user: userId,

            items: []

        });

    }

    const existingItem = cart.items.find(
       (item) => (item) => item.product.equals(productId)
    );

    if (existingItem) {

        const finalQuantity =

            existingItem.quantity +

            quantity;

        if (

            finalQuantity >

            product.stock

        ) {

            throw new ApiError(

                400,

                `Only ${product.stock} items available`

            );

        }

        existingItem.quantity =

            finalQuantity;

    }

    else {

        cart.items.push({

            product: productId,

            quantity

        });

    }

    await cart.save();

    return await populateAndCalculate(cart);

};


const getCart = async (userId) => {
    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!cart || cart.items.length === 0) {
        return {
            items: [],
            totalItems: 0,
            totalAmount: 0
        };
    }

    // Remove products that were deleted from database
    cart.items = cart.items.filter(item => item.product);

    const validItems = cart.items.filter(item => item.product);

    if (validItems.length !== cart.items.length) {
        cart.items = validItems;
        await cart.save();
    }

    if (cart.items.length === 0) {
        return {
            items: [],
            totalItems: 0,
            totalAmount: 0
        };
    }
    return calculateCartTotals(cart);
};


const updateCartQuantity = async (userId, productId, quantity) => {

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
        throw new ApiError(404, "Cart not found");
    }

    const cartItem = cart.items.find(
        (item) => (item) => item.product.equals(productId)
    );

    if (!cartItem) {
        throw new ApiError(404, "Product not found in cart");
    }

    const product = await Product.findById(productId);

    validateProductForCart(product, quantity);

    cartItem.quantity = quantity;

    await cart.save();

    return await populateAndCalculate(cart);
};


const removeCartItem = async (userId, productId) => {
    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
        throw new ApiError(404, "Cart not found");
    }

    const itemIndex = cart.items.findIndex(
        (item) => (item) => item.product.equals(productId)
    );

    if (itemIndex === -1) {
        throw new ApiError(404, "Product not found in cart");
    }

    cart.items.splice(itemIndex, 1);

    await cart.save();

    return await populateAndCalculate(cart);
};


const clearCart = async (userId) => {

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
        throw new ApiError(404, "Cart not found");
    }

    if (cart.items.length === 0) {
        throw new ApiError(400, "Cart is already empty");
    }

    cart.items = [];

    await cart.save();

    return {
        message: "Cart cleared successfully"
    };
};


module.exports = {
    addToCart,
    getCart,
    updateCartQuantity,
    removeCartItem,
    clearCart
};
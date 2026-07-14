const mongoose = require("mongoose");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const createProduct = asyncHandler(async (req, res) => {
    const { name, description, price, stock, isActive } = req.body;

    const existingProduct = await Product.findOne({
        name: {
            $regex: `^${name.trim()}$`,
            $options: "i",
        },
    });

    if (existingProduct) {
        throw new ApiError(409, "Product already exists");
    }

    const product = await Product.create({
        name: name.trim(),
        description,
        price,
        stock,
        isActive,
    });

    return res.status(201).json(
        new ApiResponse(201, product, "Product created successfully")
    );
});

const getAllProducts = asyncHandler(async (req, res) => {
    const products = await Product.find({
        isActive: true,
    });

    return res.status(200).json(
        new ApiResponse(200, products, "Products fetched successfully")
    );
});

const getProductById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid product id");
    }

    const product = await Product.findById(id);

    if (!product) {
        throw new ApiError(404, "Product not found");
    }

    if (!product.isActive) {
        throw new ApiError(400, "Product is currently unavailable");
    }

    return res.status(200).json(
        new ApiResponse(200, product, "Product fetched successfully")
    );
});

module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
};
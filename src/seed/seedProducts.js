const mongoose = require("mongoose");
const dotenv = require("dotenv");

const connectDB = require("../config/db");
const Product = require("../models/Product");

dotenv.config();

const products = [
    {
        name: "iPhone 15",
        description: "Apple iPhone 15 128GB",
        price: 79999,
        stock: 10,
        isActive: true
    },
    {
        name: "Samsung Galaxy S24",
        description: "Samsung flagship smartphone",
        price: 72999,
        stock: 8,
        isActive: true
    },
    {
        name: "OnePlus 12",
        description: "OnePlus flagship phone",
        price: 64999,
        stock: 15,
        isActive: true
    },
    {
        name: "MacBook Air M3",
        description: "Apple Laptop",
        price: 119999,
        stock: 5,
        isActive: true
    },
    {
        name: "Sony WH-1000XM5",
        description: "Noise Cancelling Headphones",
        price: 29999,
        stock: 12,
        isActive: true
    },
    {
        name: "Apple Watch Series 9",
        description: "Smart Watch",
        price: 42999,
        stock: 7,
        isActive: true
    },
    {
        name: "Dell XPS 15",
        description: "High Performance Laptop",
        price: 149999,
        stock: 4,
        isActive: true
    },
    {
        name: "Logitech MX Master 3S",
        description: "Wireless Mouse",
        price: 8999,
        stock: 20,
        isActive: true
    }
];

const seedProducts = async () => {
    try {

        await connectDB();

        await Product.deleteMany();

        await Product.insertMany(products);

        console.log("Products seeded successfully.");

        process.exit();

    } catch (error) {

        console.error(error);

        process.exit(1);

    }
};

seedProducts();
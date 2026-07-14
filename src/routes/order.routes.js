const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");

const {
    getMyOrders
} = require("../controllers/order.controller");

router.get(
    "/",
    protect,
    getMyOrders
);

module.exports = router;
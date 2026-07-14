const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");

const { checkout } = require("../controllers/checkout.controller");

router.post(
    "/",
    protect,
    checkout
);

module.exports = router;
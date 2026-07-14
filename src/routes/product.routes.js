const express = require("express");

const router = express.Router();

const {
  createProduct,
  getAllProducts,
  getProductById,
} = require("../controllers/product.controller");

const {
  createProductValidator,
} = require("../validators/product.validator");

const validate = require("../middleware/validate.middleware");

const protect = require("../middleware/auth.middleware");

router.post(
    "/",
    protect,
    createProductValidator,
    validate,
    createProduct
);

router.get("/", getAllProducts);

router.get("/:id", getProductById);

module.exports = router;
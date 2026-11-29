const express = require("express");
const {protect} = require("../middleware/authMiddleware");
const {admin} = require("../middleware/adminMiddleware");
const {getProducts, getProductById, createProduct, updateProduct, deleteProduct} = require("../controller/productController");
const multer = require("multer");
const upload = multer({ dest: "uploads/" });
const productImageUpload = upload.fields([
    { name: "images", maxCount: 8 },
    { name: "image", maxCount: 1 },
]);

const router = express.Router();
//all products
router.route("/").get(getProducts).post(protect, admin, productImageUpload, createProduct);
//specific product
router.route("/:id").get(getProductById).put(protect, admin, productImageUpload, updateProduct).delete(protect, admin, deleteProduct);

module.exports = router;
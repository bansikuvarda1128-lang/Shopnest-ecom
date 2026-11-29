const Product = require("../model/product");
const cloudinary = require('../config/cloudinary');

const getImageFiles = (req) => [
  ...(req.files?.images || []),
  ...(req.files?.image || []),
  ...(req.file ? [req.file] : []),
];

const uploadImages = async (files) => {
  const uploaded = await Promise.all(
    files.map((file) => cloudinary.uploader.upload(file.path))
  );
  return uploaded.map((image) => image.secure_url);
};

const parseSizes = (sizes) => {
  if (Array.isArray(sizes)) return [...new Set(sizes.map((size) => String(size).trim()).filter(Boolean))];
  if (typeof sizes !== "string" || !sizes.trim()) return [];

  try {
    const parsed = JSON.parse(sizes);
    if (Array.isArray(parsed)) {
      return [...new Set(parsed.map((size) => String(size).trim()).filter(Boolean))];
    }
  } catch {
    return [...new Set(sizes.split(",").map((size) => size.trim()).filter(Boolean))];
  }
  return [];
};

const getProducts = async (req, res) => {
  try {
    const allProducts = await Product.find({});
    res.json(allProducts);
  } catch (error) {
    console.error("getProducts error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    console.error("getProductById error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, sizes } = req.body;

    if (!name?.trim() || !description?.trim() || price === undefined || price === "" || !category || stock === undefined || stock === "") {
      return res.status(400).json({ message: "All fields are required: name, description, price, category, stock" });
    }

    const imageFiles = getImageFiles(req);
    if (!imageFiles.length) {
      return res.status(400).json({ message: "Product image is required" });
    }
    const productImages = await uploadImages(imageFiles);
    const availableSizes = parseSizes(sizes);
    if (category.trim().toLowerCase() === "clothing" && !availableSizes.length) {
      return res.status(400).json({ message: "Select at least one available clothing size" });
    }

    const product = new Product({
      name,
      description,
      price,
      category,
      stock,
      imageUrls: productImages[0],
      images: productImages,
      sizes: availableSizes,
    });
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    console.error("createProduct error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, sizes } = req.body;
    const product = await Product.findById(req.params.id);
    if (product) {
      product.name = name || product.name;
      product.description = description || product.description;
      product.price = price || product.price;
      product.category = category || product.category;
      product.stock = stock !== undefined ? stock : product.stock;
      const availableSizes = sizes === undefined ? product.sizes : parseSizes(sizes);
      if (product.category.trim().toLowerCase() === "clothing" && !availableSizes?.length) {
        return res.status(400).json({ message: "Select at least one available clothing size" });
      }
      product.sizes = availableSizes || [];

      const imageFiles = getImageFiles(req);
      if (imageFiles.length) {
        const productImages = await uploadImages(imageFiles);
        product.imageUrls = productImages[0];
        product.images = productImages;
      }
      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    console.error("updateProduct error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      await product.deleteOne();
      res.json({ message: "Product removed" });
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    console.error("deleteProduct error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};

const mongoose = require("mongoose");


const productSchema = mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number,required: true },
    description: { type: String,required: true },
    category: { type: String,required: true },
    stock: { type: Number,required: true },
    imageUrls: { type: String, required: true },
    images: { type: [String], default: [] },
    sizes: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now },
    ratings: { type: Number, default: 0 },
    numOfReviews: { type: Number, default: 0 },
});

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

module.exports = Product;
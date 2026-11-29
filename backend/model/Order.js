const { default: mongoose } = require('mongoose');
const mogoose = require('mongoose');

const orderSchema = mogoose.Schema({
    user: { type: mogoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
        {
            productId: { type: mogoose.Schema.Types.ObjectId, ref: 'Product', required: true },   
            qty: { type: Number, required: true, min: 1 },
            price: { type: Number, required: true, },
            size: { type: String, default: '' }
        }
    ],
    totalPrice: { type: Number, required: true },
    address: {
        fullName: { type: String, required: true },
        street: { type: String, required: true },
        city: { type: String, required: true },
        postalCode: { type: String, required: true },
        country: { type: String, required: true }
    },
    paymentId: { type: String, },
    status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'delivered', 'returned', 'cancelled'], default: 'pending' },
    deliveredAt: { type: Date },

 }, { timestamps: true });
module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);

 //module.exports = mogoose.model('order', orderSchema);
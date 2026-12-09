import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    mode: { type: String, enum: ['inquiry', 'confirm'], required: true },
    status: { type: String, enum: ['inquiry', 'confirmed', 'completed', 'cancelled'], default: 'inquiry' },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    product: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 1, default: 1 },
    note: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    pincode: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);

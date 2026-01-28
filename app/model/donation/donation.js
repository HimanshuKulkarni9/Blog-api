const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        mobile: { type: String, required: true },
        email: { type: String, required: true },
        idProof: { type: [String], required: true },
        amount: { type: Number, required: true },
        city: { type: String, required: true },
        receiptUrl: { type: String },
        // otpVerified: { type: Boolean, default: false },
        paymentId: { type: String },
        orderId: { type: String },
        paymentStatus: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
        otp: { type: String },
        citizenship: { type: String, enum: ['indian', 'nri', 'foreign'], required: true },
        donationType: { type: String, enum: ['once', 'monthly'], required: true },
    },
    { timestamps: true }
);

const Donation = mongoose.model('Donation', donationSchema);
module.exports = Donation; 
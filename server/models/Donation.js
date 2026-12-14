const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    item: { type: String, required: true, trim: true, maxlength: 100 },
    quantity: { type: String, required: true, trim: true, maxlength: 50 },
    address: { type: String, required: true, trim: true, maxlength: 200 },
    expiresAt: { type: Date, required: true },
    status: { type: String, enum: ['available', 'claimed', 'picked_up', 'cancelled'], default: 'available' },
    donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    claimedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// The feed always filters on status and expiry
donationSchema.index({ status: 1, expiresAt: 1 });

module.exports = mongoose.model('Donation', donationSchema);

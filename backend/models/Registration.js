const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' }, // Optional, for team registrations
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'waitlisted'], default: 'pending' },
  paymentStatus: { type: String, enum: ['paid', 'failed', 'pending', 'na'], default: 'na' }, // na for free events
  paymentOrderId: { type: String }, // Razorpay order ID
  paymentId: { type: String }, // Razorpay payment ID
  attendeeName: { type: String }, // For team registrations or custom names
  eventTitle: { type: String }, // Redundant storage for resilient dashboard view
  qrCode: { type: String } // String to generate QR code or URL to stored QR image
}, { timestamps: true });

const Registration = mongoose.models.Registration || mongoose.model('Registration', registrationSchema);
module.exports = Registration;

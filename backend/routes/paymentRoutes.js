const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const router = express.Router();

let razorpayInstance;

try {
  razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
} catch (error) {
  console.error("Failed to initialize Razorpay:", error.message);
}

// Generate Order ID for frontend checkout
router.post('/create-order', async (req, res) => {
  try {
    const { amount, currency = "INR", mockTitle } = req.body;
    
    if (!razorpayInstance) {
      return res.status(500).json({ error: "Razorpay instance not configured properly on the server." });
    }

    const options = {
      amount: amount * 100, // Razorpay amount is calculated in paisa (smallest denomination)
      currency,
      receipt: `receipt_order_${Math.floor(Math.random() * 10000)}`,
    };

    const order = await razorpayInstance.orders.create(options);
    if (!order) return res.status(500).send("Some error occured");

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error", message: error.message });
  }
});

// Verify signature coming back from Razorpay
router.post('/verify-signature', async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment Verified successfully
      return res.status(200).json({ message: "Payment verified successfully", success: true });
    } else {
      return res.status(400).json({ message: "Invalid signature sent!", success: false });
    }
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error!" });
  }
});

module.exports = router;

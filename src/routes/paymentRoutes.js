const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  verifyPayment,
  getPaymentByOrder,
  getAllPayments,
  handleWebhook,
} = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Webhook (no auth — Razorpay server hits this)
router.post('/webhook', handleWebhook);

// Private routes
router.post('/create-order', protect, createRazorpayOrder);
router.post('/verify', protect, verifyPayment);
router.get('/order/:orderId', protect, getPaymentByOrder);

// Admin routes
router.get('/', protect, adminOnly, getAllPayments);

module.exports = router;

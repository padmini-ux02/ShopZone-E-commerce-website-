const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/**
 * @desc    Create Razorpay order (called before payment)
 * @route   POST /api/payments/create-order
 * @access  Private
 */
const createRazorpayOrder = async (req, res) => {
  try {
    const { amount, orderId } = req.body;

    if (!amount || !orderId) {
      return res.status(400).json({ success: false, message: 'Amount and orderId are required' });
    }

    if (process.env.RAZORPAY_KEY_ID.includes('XXX')) {
      const payment = await Payment.create({
        orderId,
        userId: req.user.id,
        razorpayOrderId: `mock_order_${Date.now()}`,
        amount,
        currency: 'INR',
        status: 'created',
      });
      return res.status(201).json({
        success: true,
        message: 'Mock Razorpay order created',
        razorpayOrder: { id: payment.razorpayOrderId, amount: Math.round(amount * 100) },
        paymentId: payment._id,
        key: 'mock_key',
      });
    }

    // Razorpay expects amount in paise (1 INR = 100 paise)
    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `receipt_${orderId}_${Date.now()}`,
      notes: {
        orderId: orderId.toString(),
        userId: req.user.id.toString(),
      },
    };

    const razorpayOrder = await razorpay.orders.create(options);

    // Save payment record in DB
    const payment = await Payment.create({
      orderId,
      userId: req.user.id,
      razorpayOrderId: razorpayOrder.id,
      amount,
      currency: 'INR',
      status: 'created',
    });

    res.status(201).json({
      success: true,
      message: 'Razorpay order created',
      razorpayOrder,
      paymentId: payment._id,
      key: process.env.RAZORPAY_KEY_ID, // Sent to frontend for checkout
    });
  } catch (error) {
    console.error('Create Razorpay order error:', error.message);
    res.status(500).json({ success: false, message: 'Error creating payment order' });
  }
};

/**
 * @desc    Verify Razorpay payment signature
 * @route   POST /api/payments/verify
 * @access  Private
 */
const verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Missing payment verification fields' });
    }

    // Generate expected signature using HMAC SHA256
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const isValid = expectedSignature === razorpaySignature;

    if (!isValid) {
      // Update payment record as failed
      await Payment.findOneAndUpdate(
        { razorpayOrderId },
        { status: 'failed', failureReason: 'Signature mismatch' }
      );

      return res.status(400).json({ success: false, message: 'Payment verification failed — invalid signature' });
    }

    // Update payment record as paid
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId },
      {
        razorpayPaymentId,
        razorpaySignature,
        status: 'paid',
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      payment,
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
    });
  } catch (error) {
    console.error('Verify payment error:', error.message);
    res.status(500).json({ success: false, message: 'Error verifying payment' });
  }
};

/**
 * @desc    Get payment by order ID
 * @route   GET /api/payments/order/:orderId
 * @access  Private
 */
const getPaymentByOrder = async (req, res) => {
  try {
    const payment = await Payment.findOne({ orderId: req.params.orderId }).lean();

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    if (payment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({ success: true, payment });
  } catch (error) {
    console.error('Get payment error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching payment' });
  }
};

/**
 * @desc    Admin — get all payment records
 * @route   GET /api/payments
 * @access  Admin
 */
const getAllPayments = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [payments, total] = await Promise.all([
      Payment.find(query).sort('-createdAt').skip(skip).limit(parseInt(limit)).lean(),
      Payment.countDocuments(query),
    ]);

    res.status(200).json({ success: true, total, payments });
  } catch (error) {
    console.error('Get all payments error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching payments' });
  }
};

/**
 * @desc    Razorpay webhook handler (server-side event listener)
 * @route   POST /api/payments/webhook
 * @access  Public (Razorpay server)
 */
const handleWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);

    const expectedSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
      .update(body)
      .digest('hex');

    if (expectedSig !== signature) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const { event, payload } = req.body;

    if (event === 'payment.captured') {
      const razorpayPaymentId = payload.payment.entity.id;
      const razorpayOrderId = payload.payment.entity.order_id;

      await Payment.findOneAndUpdate(
        { razorpayOrderId },
        { razorpayPaymentId, status: 'paid' }
      );
    }

    res.status(200).json({ success: true, message: 'Webhook processed' });
  } catch (error) {
    console.error('Webhook error:', error.message);
    res.status(500).json({ success: false, message: 'Webhook processing error' });
  }
};

module.exports = {
  createRazorpayOrder,
  verifyPayment,
  getPaymentByOrder,
  getAllPayments,
  handleWebhook,
};

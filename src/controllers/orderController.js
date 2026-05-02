const Order = require('../models/Order');

/**
 * @desc    Place a new order
 * @route   POST /api/orders
 * @access  Private
 */
const placeOrder = async (req, res) => {
  try {
    const { items, shippingAddress, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'Shipping address is required' });
    }

    // Calculate totals
    const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingCharge = itemsTotal >= 500 ? 0 : 50; // Free shipping above ₹500
    const taxAmount = +(itemsTotal * 0.18).toFixed(2);   // 18% GST
    const totalAmount = +(itemsTotal + shippingCharge + taxAmount).toFixed(2);

    const order = await Order.create({
      userId: req.user.id,
      items,
      shippingAddress,
      itemsTotal,
      shippingCharge,
      taxAmount,
      totalAmount,
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order,
    });
  } catch (error) {
    console.error('Place order error:', error.message);
    res.status(500).json({ success: false, message: 'Server error placing order' });
  }
};

/**
 * @desc    Get logged-in user's orders
 * @route   GET /api/orders/my
 * @access  Private
 */
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort('-createdAt').lean();
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error('Get my orders error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};

/**
 * @desc    Get single order by ID (owner or admin)
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).lean();

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Non-admin users can only see their own orders
    if (req.user.role !== 'admin' && order.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error('Get order error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching order' });
  }
};

/**
 * @desc    Cancel an order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const cancellableStatuses = ['placed', 'confirmed'];
    if (!cancellableStatuses.includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled in '${order.orderStatus}' status`,
      });
    }

    order.orderStatus = 'cancelled';
    order.cancelledAt = new Date();
    order.cancelReason = req.body.reason || 'Cancelled by user';
    await order.save();

    res.status(200).json({ success: true, message: 'Order cancelled successfully', order });
  } catch (error) {
    console.error('Cancel order error:', error.message);
    res.status(500).json({ success: false, message: 'Server error cancelling order' });
  }
};

/**
 * @desc    Get all orders (Admin)
 * @route   GET /api/orders
 * @access  Admin
 */
const getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.orderStatus = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find(query).sort('-createdAt').skip(skip).limit(parseInt(limit)).lean(),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      orders,
    });
  } catch (error) {
    console.error('Get all orders error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};

/**
 * @desc    Update order status (Admin)
 * @route   PUT /api/orders/:id/status
 * @access  Admin
 */
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status' });
    }

    const update = { orderStatus: status };
    if (status === 'delivered') update.deliveredAt = new Date();

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.status(200).json({ success: true, message: 'Order status updated', order });
  } catch (error) {
    console.error('Update order status error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating order status' });
  }
};

/**
 * @desc    Order analytics for admin dashboard
 * @route   GET /api/orders/analytics
 * @access  Admin
 */
const getOrderAnalytics = async (req, res) => {
  try {
    const [
      totalOrders,
      totalRevenue,
      byStatus,
      recentOrders,
      monthlySales,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: { 'paymentInfo.status': 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
      Order.find().sort('-createdAt').limit(5).lean(),
      Order.aggregate([
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 6 },
      ]),
    ]);

    res.status(200).json({
      success: true,
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      byStatus,
      recentOrders,
      monthlySales: monthlySales.reverse(),
    });
  } catch (error) {
    console.error('Order analytics error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching analytics' });
  }
};

// Update payment info after successful payment
const updatePaymentInfo = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        'paymentInfo.razorpayOrderId': razorpayOrderId,
        'paymentInfo.razorpayPaymentId': razorpayPaymentId,
        'paymentInfo.razorpaySignature': razorpaySignature,
        'paymentInfo.status': 'paid',
        'paymentInfo.method': 'razorpay',
        'paymentInfo.paidAt': new Date(),
        orderStatus: 'confirmed',
      },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.status(200).json({ success: true, message: 'Payment info updated', order });
  } catch (error) {
    console.error('Update payment info error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating payment info' });
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderAnalytics,
  updatePaymentInfo,
};

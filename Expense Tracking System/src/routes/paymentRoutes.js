const express = require('express');
const router = express.Router();
const PaymentMethod = require('../models/PaymentMethod');
const { authenticate } = require('../middleware/auth');

// All routes are protected
router.use(authenticate);

// Get all payment methods
router.get('/', async (req, res) => {
  try {
    const paymentMethods = await PaymentMethod.findAll(req.userId);
    res.json({
      success: true,
      data: paymentMethods
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment methods',
      error: error.message
    });
  }
});

// Create payment method
router.post('/', async (req, res) => {
  try {
    const { name, type, lastFour } = req.body;
    
    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: 'Name and type are required'
      });
    }
    
    const paymentMethod = await PaymentMethod.create({
      userId: req.userId,
      name,
      type,
      lastFour
    });
    
    res.status(201).json({
      success: true,
      message: 'Payment method created successfully',
      data: paymentMethod
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to create payment method',
      error: error.message
    });
  }
});

// Update payment method
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const paymentMethod = await PaymentMethod.update(req.userId, id, updates);
    
    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Payment method updated successfully',
      data: paymentMethod
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to update payment method',
      error: error.message
    });
  }
});

// Delete payment method
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const paymentMethod = await PaymentMethod.delete(req.userId, id);
    
    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Payment method deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to delete payment method',
      error: error.message
    });
  }
});

// Get payment method stats
router.get('/stats', async (req, res) => {
  try {
    const period = req.query.period || 'month';
    const stats = await PaymentMethod.getPaymentMethodStats(req.userId, period);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment method stats',
      error: error.message
    });
  }
});

module.exports = router;
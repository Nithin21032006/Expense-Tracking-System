const express = require('express');
const router = express.Router();
const AnalyticsController = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');

// All routes are protected
router.use(authenticate);

// Dashboard statistics
router.get('/dashboard', AnalyticsController.getDashboardStats);

// Category analytics
router.get('/category-spending', AnalyticsController.getCategorySpending);

// Trends
router.get('/monthly-trends', AnalyticsController.getMonthlyTrends);
router.get('/daily-spending', AnalyticsController.getDailySpending);

// Payment method analytics
router.get('/payment-methods', AnalyticsController.getPaymentMethodStats);

// Time-based analytics
router.get('/time-of-day', AnalyticsController.getTimeOfDayStats);
router.get('/day-of-week', AnalyticsController.getDayOfWeekStats);

// Insights
router.get('/insights', AnalyticsController.getInsights);

// Export
router.get('/export', AnalyticsController.exportReport);

module.exports = router;
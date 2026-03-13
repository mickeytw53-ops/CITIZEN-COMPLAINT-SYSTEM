const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getMonthlyStats
} = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware');

// Admin only routes
router.use(authenticate, authorize('admin'));

// Dashboard statistics
router.get('/dashboard', getDashboardStats);

// Monthly statistics
router.get('/monthly', getMonthlyStats);

module.exports = router;

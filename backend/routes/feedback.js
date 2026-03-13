const express = require('express');
const router = express.Router();
const {
  submitFeedback,
  getFeedbackByComplaintId,
  adminResponse
} = require('../controllers/feedbackController');
const { authenticate, authorize } = require('../middleware');

// All routes require authentication
router.use(authenticate);

// Submit feedback (resident only)
router.post('/', authorize('resident'), submitFeedback);

// Get feedback by complaint ID
router.get('/complaint/:complaintId', getFeedbackByComplaintId);

// Admin response to feedback
router.put('/:feedbackId/response', authorize('admin'), adminResponse);

module.exports = router;

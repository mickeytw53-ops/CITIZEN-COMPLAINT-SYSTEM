const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaints/complaintController');
const { authenticate } = require('../middleware');

// Apply authentication to all complaint routes
router.use(authenticate);

// Create new complaint
router.post('/', complaintController.createComplaint);

// Get all complaints
router.get('/', complaintController.getAllComplaints);

// Get single complaint
router.get('/:id', complaintController.getComplaintById);

module.exports = router;

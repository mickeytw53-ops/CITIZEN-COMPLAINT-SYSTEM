const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignments/assignmentController');
const { authenticate } = require('../middleware');

// Apply authentication to all assignment routes
router.use(authenticate);

// Update assignment status
router.put('/:id/seen', assignmentController.markAsSeen);
router.put('/:id/replied', assignmentController.markAsReplied);
router.put('/:id/resolved', assignmentController.markAsResolved);
// Mark assignment as in-progress (treat as staff starting work)
router.put('/:id/in-progress', assignmentController.markAsReplied);

// Get assignments for staff
router.get('/staff', assignmentController.getStaffAssignments);

module.exports = router;
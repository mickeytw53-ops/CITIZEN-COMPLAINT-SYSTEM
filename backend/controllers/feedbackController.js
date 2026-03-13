const { Feedback, Complaint, User } = require('../models');

// Submit feedback for a complaint
exports.submitFeedback = async (req, res) => {
  try {
    const { complaintId, rating, comments } = req.body;

    // Check if complaint exists and belongs to user
    const complaint = await Complaint.findByPk(complaintId);
    if (!complaint) {
      return res.status(404).json({ 
        success: false,
        error: 'Complaint not found' 
      });
    }

    if (complaint.residentId !== req.user.id) {
      return res.status(403).json({ 
        success: false,
        error: 'You can only submit feedback for your own complaints' 
      });
    }

    // Check if feedback already exists
    const existingFeedback = await Feedback.findOne({ where: { complaintId } });
    if (existingFeedback) {
      return res.status(400).json({ 
        success: false,
        error: 'Feedback already submitted for this complaint' 
      });
    }

    // Create feedback
    const feedback = await Feedback.create({
      complaintId,
      residentId: req.user.id,
      rating,
      comments
    });

    // Update complaint status to closed
    if (complaint.status !== 'closed') {
      complaint.status = 'closed';
      complaint.closedAt = new Date();
      await complaint.save();
    }

    // Fetch with related data
    const newFeedback = await Feedback.findByPk(feedback.id, {
      include: [
        { model: Complaint },
        { model: User, as: 'resident', attributes: ['id', 'name', 'email'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback: newFeedback
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// Get feedback by complaint ID
exports.getFeedbackByComplaintId = async (req, res) => {
  try {
    const { complaintId } = req.params;

    const feedback = await Feedback.findOne({ 
      where: { complaintId },
      include: [
        { model: Complaint },
        { model: User, as: 'resident', attributes: ['id', 'name', 'email'] }
      ]
    });

    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        error: 'Feedback not found for this complaint' 
      });
    }

    // Authorization: residents can view their feedback, staff assigned or admins can view
    if (!req.user) return res.status(401).json({ success: false, error: 'Not authenticated' });

    const complaint = await Complaint.findByPk(complaintId);
    if (!complaint) return res.status(404).json({ success: false, error: 'Complaint not found' });

    if (req.user.role === 'admin') {
      return res.json({ success: true, feedback });
    }

    if (req.user.role === 'resident') {
      if (complaint.residentId !== req.user.id) return res.status(403).json({ success: false, error: 'Forbidden' });
      return res.json({ success: true, feedback });
    }

    if (req.user.role === 'staff') {
      const { Assignment } = require('../models');
      const assigned = await Assignment.findOne({ where: { complaintId: complaint.id, staffId: req.user.id } });
      if (!assigned) return res.status(403).json({ success: false, error: 'Forbidden' });
      return res.json({ success: true, feedback });
    }

    return res.status(403).json({ success: false, error: 'Forbidden' });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// Admin response to feedback
exports.adminResponse = async (req, res) => {
  try {
    const { feedbackId } = req.params;
    const { adminResponse } = req.body;

    const feedback = await Feedback.findByPk(feedbackId);
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        error: 'Feedback not found' 
      });
    }

    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }

    feedback.adminResponse = adminResponse;
    await feedback.save();

    res.json({
      success: true,
      message: 'Response submitted successfully',
      feedback
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

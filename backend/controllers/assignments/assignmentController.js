const db = require('../../models');

const Assignment = db.Assignment;
const Complaint = db.Complaint;

// Mark assignment as seen
exports.markAsSeen = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findByPk(id);
    if (!assignment || assignment.staffId !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }
    await assignment.update({ seenAt: new Date() });
    // emit event to resident's room if socket available
    try {
      const io = require('../../socket').getIO()
      const complaint = await Complaint.findByPk(assignment.complaintId);
      io.to(`user_${complaint.residentId}`).emit('complaintUpdated', { complaintId: complaint.id, event: 'seen', timestamp: new Date() });
    } catch (e) {
      // socket not available yet
    }
    res.json({ success: true, message: 'Marked as seen' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Mark assignment as replied
exports.markAsReplied = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findByPk(id);
    if (!assignment || assignment.staffId !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }
    await assignment.update({ repliedAt: new Date() });
    try {
      const io = require('../../socket').getIO()
      const complaint = await Complaint.findByPk(assignment.complaintId);
      // treat replied as in-progress marker
      await complaint.update({ status: 'in-progress' });
      io.to(`user_${complaint.residentId}`).emit('complaintUpdated', { complaintId: complaint.id, status: 'in-progress', timestamp: new Date() });
    } catch (e) {
      // socket not available
    }
    res.json({ success: true, message: 'Marked as replied' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Mark assignment as resolved
exports.markAsResolved = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findByPk(id, { include: Complaint });
    if (!assignment || assignment.staffId !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }
    await assignment.update({ resolvedAt: new Date() });
    await assignment.Complaint.update({ status: 'resolved' });
    try {
      const io = require('../../socket').getIO()
      const complaint = await Complaint.findByPk(assignment.complaintId);
      io.to(`user_${complaint.residentId}`).emit('complaintUpdated', { complaintId: complaint.id, status: 'resolved', timestamp: new Date() });
    } catch (e) {
      // socket not available
    }
    res.json({ success: true, message: 'Marked as resolved' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get assignments for current staff user
exports.getStaffAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.findAll({
      where: { staffId: req.user.id },
      include: [
        {
          model: Complaint,
          include: [{ model: db.User, as: 'resident', attributes: ['id','name','phone'] }, { model: db.Category, attributes: ['name'] }]
        }
      ]
    });
    res.json({ success: true, assignments });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
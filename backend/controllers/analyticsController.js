const { Complaint, User, Category, Feedback } = require('../models');
const { Op } = require('sequelize');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const totalComplaints = await Complaint.count();
    const pendingComplaints = await Complaint.count({ 
      where: { 
        status: { 
          [Op.in]: ['new', 'validated', 'assigned', 'in-progress'] 
        } 
      } 
    });
    const resolvedComplaints = await Complaint.count({ 
      where: { status: 'resolved' } 
    });
    const closedComplaints = await Complaint.count({ 
      where: { status: 'closed' } 
    });

    // Average resolution time
    const resolvedComplaintsWithTime = await Complaint.findAll({
      where: { 
        status: 'resolved',
        resolvedAt: { [Op.not]: null },
        submittedAt: { [Op.not]: null }
      },
      attributes: ['id', 'submittedAt', 'resolvedAt']
    });

    let totalResolutionTime = 0;
    resolvedComplaintsWithTime.forEach(complaint => {
      const resolutionTime = new Date(complaint.resolvedAt) - new Date(complaint.submittedAt);
      totalResolutionTime += resolutionTime;
    });

    const avgResolutionTime = resolvedComplaintsWithTime.length > 0 
      ? totalResolutionTime / resolvedComplaintsWithTime.length 
      : 0;

    // Complaints by category
    const complaintsByCategory = await Complaint.findAll({
      include: [{ model: Category }],
      group: ['categoryId', 'Category.id'],
      attributes: [
        'categoryId',
        [sequelize.fn('COUNT', sequelize.col('Complaint.id')), 'count']
      ]
    });

    // Complaints by status
    const complaintsByStatus = await Complaint.findAll({
      group: ['status'],
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ]
    });

    // Recent complaints
    const recentComplaints = await Complaint.findAll({
      include: [
        { model: User, as: 'resident', attributes: ['id', 'name', 'email'] },
        { model: Category }
      ],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // User statistics
    const totalUsers = await User.count();
    const totalResidents = await User.count({ where: { role: 'resident' } });
    const totalStaff = await User.count({ where: { role: 'staff' } });
    const totalAdmins = await User.count({ where: { role: 'admin' } });

    // Feedback statistics
    const averageRating = await Feedback.findOne({
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'avgRating']
      ]
    });

    res.json({
      success: true,
      stats: {
        complaints: {
          total: totalComplaints,
          pending: pendingComplaints,
          resolved: resolvedComplaints,
          closed: closedComplaints,
          avgResolutionTime: Math.round(avgResolutionTime / (1000 * 60 * 60 * 24)) // Convert to days
        },
        users: {
          total: totalUsers,
          residents: totalResidents,
          staff: totalStaff,
          admins: totalAdmins
        },
        feedback: {
          avgRating: averageRating ? parseFloat(averageRating.dataValues.avgRating).toFixed(1) : 0
        },
        byCategory: complaintsByCategory,
        byStatus: complaintsByStatus,
        recentComplaints
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// Get monthly statistics
exports.getMonthlyStats = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    // Get complaints by month
    const monthlyStats = await Complaint.findAll({
      where: sequelize.where(
        sequelize.fn('YEAR', sequelize.col('createdAt')),
        year
      ),
      attributes: [
        [sequelize.fn('MONTH', sequelize.col('createdAt')), 'month'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.literal("CASE WHEN status = 'resolved' THEN 1 ELSE 0 END")), 'resolved'],
        [sequelize.fn('SUM', sequelize.literal("CASE WHEN status = 'closed' THEN 1 ELSE 0 END")), 'closed']
      ],
      group: ['month'],
      order: ['month']
    });

    res.json({
      success: true,
      year: parseInt(year),
      monthlyStats
    });
  } catch (error) {
    console.error('Monthly stats error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

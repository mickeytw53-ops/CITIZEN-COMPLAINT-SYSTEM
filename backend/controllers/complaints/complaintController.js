const db = require('../../models');
const { Op } = require('sequelize');

const Complaint = db.Complaint;
const User = db.User;
const Category = db.Category;
const Assignment = db.Assignment;

// Get all complaints
exports.getAllComplaints = async (req, res) => {
  try {
    console.log('Getting complaints...');
    // Build role-based query options
    const include = [
      { 
        model: User, 
        as: 'resident', 
        attributes: ['id', 'name', 'email', 'phone'] 
      },
      { 
        model: Category,
        attributes: ['id', 'name', 'department']
      }
    ];

    const queryOptions = {
      include,
      order: [['submittedAt', 'DESC']],
      limit: 20
    };

    // Residents only see their own complaints
    if (req.user && req.user.role === 'resident') {
      queryOptions.where = { residentId: req.user.id };
    }

    // Staff only see complaints assigned to them
    if (req.user && req.user.role === 'staff') {
      include.push({
        model: Assignment,
        as: 'assignment',
        required: true,
        where: { staffId: req.user.id },
        include: [{ model: User, as: 'staff', attributes: ['id', 'name'] }]
      });
    } else {
      // non-staff include assignment info if available
      include.push({ model: Assignment, as: 'assignment', include: [{ model: User, as: 'staff', attributes: ['id', 'name'] }] });
    }

    const complaints = await Complaint.findAll(queryOptions);

    console.log(`Found ${complaints.length} complaints`);
    
    res.json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    console.error('Get complaints error:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch complaints',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Create a new complaint
exports.createComplaint = async (req, res) => {
  try {
    const { title, description, categoryId, priority, location } = req.body;
    
    console.log('Creating complaint:', { title, categoryId });
    
    // Create complaint
    const complaint = await Complaint.create({
      title,
      description,
      attachments: req.body.attachments || [],
      categoryId: categoryId || 1, // Default to first category
      priority: priority || 'medium',
      location,
      residentId: req.user.id || 1,
      status: 'new'
    });

    // Auto-assign to department staff
    const category = await Category.findByPk(complaint.categoryId);
    if (category && category.department) {
      const staff = await User.findOne({
        where: { role: 'staff', department: category.department }
      });
      if (staff) {
        await Assignment.create({
          complaintId: complaint.id,
          staffId: staff.id,
          assignedById: req.user.id || 1, // System or admin
          notes: 'Auto-assigned based on category'
        });
        await complaint.update({ status: 'assigned', assignedAt: new Date() });
      }
    }

    // Fetch with related data
    const newComplaint = await Complaint.findByPk(complaint.id, {
      include: [
        { model: User, as: 'resident', attributes: ['id', 'name', 'email', 'phone'] },
        { model: Category, attributes: ['id', 'name'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaint: newComplaint
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// Get single complaint by ID
exports.getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const complaint = await Complaint.findByPk(id, {
      include: [
        { model: User, as: 'resident', attributes: ['id', 'name', 'email', 'phone'] },
        { model: Category, attributes: ['id', 'name'] }
      ]
    });

    if (!complaint) {
      return res.status(404).json({ 
        success: false,
        error: 'Complaint not found' 
      });
    }

    // Authorization: residents can only view their own complaints; staff can view assigned complaints; admins can view all
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Not authenticated' });
    }

    if (req.user.role === 'admin') {
      return res.json({ success: true, complaint });
    }

    if (req.user.role === 'resident') {
      if (complaint.residentId !== req.user.id) {
        return res.status(403).json({ success: false, error: 'Forbidden' });
      }
      return res.json({ success: true, complaint });
    }

    if (req.user.role === 'staff') {
      const assigned = await Assignment.findOne({ where: { complaintId: complaint.id, staffId: req.user.id } });
      if (!assigned) {
        return res.status(403).json({ success: false, error: 'Forbidden' });
      }
      return res.json({ success: true, complaint });
    }

    // Default deny
    return res.status(403).json({ success: false, error: 'Forbidden' });
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// backend/models/complaint.js
'use strict';
module.exports = (sequelize, DataTypes) => {
  const Complaint = sequelize.define('Complaint', {
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      defaultValue: 'medium'
    },
    status: {
      type: DataTypes.ENUM(
        'new', 'validated', 'assigned', 'in-progress', 
        'resolved', 'closed', 'rejected'
      ),
      defaultValue: 'new'
    },
    location: DataTypes.STRING,
    attachments: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: []
    },
    residentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Categories',
        key: 'id'
      }
    },
    submittedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    validatedAt: DataTypes.DATE,
    assignedAt: DataTypes.DATE,
    resolvedAt: DataTypes.DATE,
    closedAt: DataTypes.DATE
  }, {});

  Complaint.associate = function(models) {
    // Your ER diagram relationships
    Complaint.belongsTo(models.User, { foreignKey: 'residentId', as: 'resident' });
    Complaint.belongsTo(models.Category, { foreignKey: 'categoryId' });
    Complaint.hasOne(models.Feedback, { foreignKey: 'complaintId', as: 'feedback' });
    Complaint.hasOne(models.Assignment, { foreignKey: 'complaintId', as: 'assignment' });
  };
  
  return Complaint;
};
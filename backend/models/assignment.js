// backend/models/assignment.js
'use strict';
module.exports = (sequelize, DataTypes) => {
  const Assignment = sequelize.define('Assignment', {
    complaintId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Complaints',
        key: 'id'
      }
    },
    staffId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    assignedById: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    notes: DataTypes.TEXT,
    seenAt: DataTypes.DATE,
    repliedAt: DataTypes.DATE,
    resolvedAt: DataTypes.DATE
  }, {});

  Assignment.associate = function(models) {
    Assignment.belongsTo(models.Complaint, { foreignKey: 'complaintId' });
    Assignment.belongsTo(models.User, { foreignKey: 'staffId', as: 'staff' });
    Assignment.belongsTo(models.User, { foreignKey: 'assignedById', as: 'assignedBy' });
  };
  
  return Assignment;
};
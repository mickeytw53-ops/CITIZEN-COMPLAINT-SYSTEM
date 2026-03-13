// backend/models/feedback.js
'use strict';
module.exports = (sequelize, DataTypes) => {
  const Feedback = sequelize.define('Feedback', {
    complaintId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Complaints',
        key: 'id'
      }
    },
    residentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5
      }
    },
    comments: DataTypes.TEXT,
    adminResponse: DataTypes.TEXT
  }, {});

  Feedback.associate = function(models) {
    Feedback.belongsTo(models.Complaint, { foreignKey: 'complaintId' });
    Feedback.belongsTo(models.User, { foreignKey: 'residentId', as: 'resident' });
  };
  
  return Feedback;
};
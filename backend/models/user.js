// backend/models/user.js
'use strict';
const { Model } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      // Associations
      this.hasMany(models.Complaint, { foreignKey: 'residentId', as: 'complaints' });
      this.hasMany(models.Feedback, { foreignKey: 'residentId', as: 'feedbacks' });
      this.hasMany(models.Assignment, { foreignKey: 'staffId', as: 'assignments' });
    }
  }
  
  User.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('resident', 'admin', 'staff'),
      defaultValue: 'resident'
    },
    department: {
      type: DataTypes.STRING,
      allowNull: true
    },
    apartment: DataTypes.STRING,
    phone: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'User',
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
      beforeUpdate: async (user) => {
        if (typeof user.changed === 'function' && user.changed('password')) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
      beforeBulkCreate: async (users) => {
        for (const u of users) {
          if (u.password) {
            const salt = await bcrypt.genSalt(10);
            u.password = await bcrypt.hash(u.password, salt);
          }
        }
      }
    }
  });
  
  return User;
};
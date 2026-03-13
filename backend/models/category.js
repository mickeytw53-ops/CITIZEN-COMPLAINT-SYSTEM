// backend/models/category.js
'use strict';
module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define('Category', {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    description: DataTypes.TEXT,
    department: DataTypes.STRING,
    slaHours: {
      type: DataTypes.INTEGER,
      defaultValue: 72
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {});

  Category.associate = function(models) {
    Category.hasMany(models.Complaint, { foreignKey: 'categoryId' });
  };
  
  return Category;
};
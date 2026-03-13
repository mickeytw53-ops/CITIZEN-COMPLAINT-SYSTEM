'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Assignments', 'complaintId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'Complaints',
        key: 'id'
      }
    });

    await queryInterface.addColumn('Assignments', 'staffId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    });

    await queryInterface.addColumn('Assignments', 'assignedById', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Assignments', 'complaintId');
    await queryInterface.removeColumn('Assignments', 'staffId');
    await queryInterface.removeColumn('Assignments', 'assignedById');
  }
};

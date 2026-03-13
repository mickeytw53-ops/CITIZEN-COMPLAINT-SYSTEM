'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Assignments', 'seenAt', {
      type: Sequelize.DATE,
      allowNull: true
    });
    await queryInterface.addColumn('Assignments', 'repliedAt', {
      type: Sequelize.DATE,
      allowNull: true
    });
    await queryInterface.addColumn('Assignments', 'resolvedAt', {
      type: Sequelize.DATE,
      allowNull: true
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Assignments', 'seenAt');
    await queryInterface.removeColumn('Assignments', 'repliedAt');
    await queryInterface.removeColumn('Assignments', 'resolvedAt');
  }
};

// backend/seeders/20250101-test-complaints.js
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Get existing users and categories
    const users = await queryInterface.sequelize.query(
      "SELECT id FROM \"Users\" WHERE role = 'resident' LIMIT 1;",
      { type: Sequelize.QueryTypes.SELECT }
    );

    const categories = await queryInterface.sequelize.query(
      "SELECT id, name FROM \"Categories\";",
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (users.length === 0 || categories.length === 0) {
      console.log('No users or categories found, skipping complaint seeding');
      return;
    }

    const residentId = users[0].id;
    const complaints = [];

    // Create 2 complaints for each category
    categories.forEach(category => {
      complaints.push({
        title: `Issue with ${category.name} - Complaint 1`,
        description: `This is the first test complaint for ${category.name}. We are experiencing problems that need immediate attention.`,
        priority: 'medium',
        status: 'new',
        location: 'Downtown Area',
        residentId: residentId,
        categoryId: category.id,
        submittedAt: new Date(),
        validatedAt: null,
        assignedAt: null,
        resolvedAt: null,
        closedAt: null,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      complaints.push({
        title: `Problem regarding ${category.name} - Complaint 2`,
        description: `This is the second test complaint for ${category.name}. The situation requires urgent resolution.`,
        priority: 'high',
        status: 'validated',
        location: 'Residential Zone',
        residentId: residentId,
        categoryId: category.id,
        submittedAt: new Date(Date.now() - 86400000), // 1 day ago
        validatedAt: new Date(Date.now() - 43200000), // 12 hours ago
        assignedAt: null,
        resolvedAt: null,
        closedAt: null,
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(Date.now() - 43200000)
      });
    });

    await queryInterface.bulkInsert('Complaints', complaints, {});
    console.log(`Seeded ${complaints.length} test complaints`);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Complaints', null, {});
  }
};
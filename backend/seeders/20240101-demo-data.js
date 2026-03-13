// backend/seeders/20240101-demo-data.js
'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    // Add categories
    await queryInterface.bulkInsert('Categories', [
      { name: 'Construction Permit and Inspection Bureau', description: 'Construction permits and inspections', department: 'Construction Permit and Inspection Bureau', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Housing Development Administration Bureau', description: 'Housing development administration', department: 'Housing Development Administration Bureau', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Workplace Development Bureau', description: 'Workplace development issues', department: 'Workplace Development Bureau', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Design and Construction Works Bureau', description: 'Design and construction works', department: 'Design and Construction Works Bureau', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Planning Commission', description: 'Planning and zoning', department: 'Planning Commission', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Peace and Security Bureau', description: 'Peace and security concerns', department: 'Peace and Security Bureau', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Urban Beautification and Green Development Bureau', description: 'Urban beautification and green spaces', department: 'Urban Beautification and Green Development Bureau', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Land Development and Administration Bureau', description: 'Land development and administration', department: 'Land Development and Administration Bureau', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Land Ownership and Information Bureau', description: 'Land ownership and information', department: 'Land Ownership and Information Bureau', createdAt: new Date(), updatedAt: new Date() }
    ], {});
    
    // Add admin user (password: admin123)
    await queryInterface.bulkInsert('Users', [{
      name: 'Admin User',
      email: 'admin@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam', // bcrypt hash for 'admin123'
      role: 'admin',
      apartment: 'A101',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'John Doe',
      email: 'resident@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam', // bcrypt hash for 'admin123'
      role: 'resident',
      apartment: 'B202',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'Construction Staff',
      email: 'construction@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam',
      role: 'staff',
      department: 'Construction Permit and Inspection Bureau',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'Housing Staff',
      email: 'housing@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam',
      role: 'staff',
      department: 'Housing Development Administration Bureau',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'Workplace Staff',
      email: 'workplace@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam',
      role: 'staff',
      department: 'Workplace Development Bureau',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'Design Staff',
      email: 'design@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam',
      role: 'staff',
      department: 'Design and Construction Works Bureau',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'Planning Staff',
      email: 'planning@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam',
      role: 'staff',
      department: 'Planning Commission',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'Security Staff',
      email: 'security@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam',
      role: 'staff',
      department: 'Peace and Security Bureau',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'Urban Staff',
      email: 'urban@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam',
      role: 'staff',
      department: 'Urban Beautification and Green Development Bureau',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'Land Dev Staff',
      email: 'landdev@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam',
      role: 'staff',
      department: 'Land Development and Administration Bureau',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'Land Info Staff',
      email: 'landinfo@example.com',
      password: '$2b$10$R/5iiAvoz0lVHNMK2LURk.U8AlCTDUgB7x9x3XVLKWSbCWVQgKoam',
      role: 'staff',
      department: 'Land Ownership and Information Bureau',
      createdAt: new Date(),
      updatedAt: new Date()
    }], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Categories', null, {});
    await queryInterface.bulkDelete('Users', null, {});
  }
};
const { sequelize } = require('./models');

async function checkSchema() {
  try {
    console.log('=== Checking Database Schema ===');
    
    // Check tables
    const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    console.log('Tables:', tables.map(t => t.table_name));
    
    // Check Complaints table columns
    console.log('\n=== Complaints Table Columns ===');
    const [columns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'Complaints'
      ORDER BY ordinal_position;
    `);
    columns.forEach(col => {
      console.log(`${col.column_name}: ${col.data_type} (${col.is_nullable})`);
    });
    
    // Check Users table columns
    console.log('\n=== Users Table Columns ===');
    const [userColumns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'Users'
      ORDER BY ordinal_position;
    `);
    userColumns.forEach(col => {
      console.log(`${col.column_name}: ${col.data_type} (${col.is_nullable})`);
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    process.exit();
  }
}

checkSchema();

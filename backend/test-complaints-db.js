const db = require('./models');

async function testComplaints() {
  try {
    console.log('=== Testing Complaints Database ===');
    
    // Check if Complaint model exists
    console.log('1. Checking Complaint model...');
    if (!db.Complaint) {
      console.log('❌ Complaint model not found in db');
      return;
    }
    
    // Check if we can query
    console.log('2. Counting complaints...');
    const count = await db.Complaint.count();
    console.log(`✅ Total complaints in database: ${count}`);
    
    // Try to create a test complaint if none exist
    if (count === 0) {
      console.log('3. Creating test complaint...');
      const testComplaint = await db.Complaint.create({
        title: 'Test Complaint',
        description: 'This is a test complaint',
        categoryId: 1,
        residentId: 1,
        status: 'new',
        priority: 'medium'
      });
      console.log(`✅ Created test complaint with ID: ${testComplaint.id}`);
    }
    
    // Try to fetch with joins
    console.log('4. Testing complaint query with joins...');
    const complaints = await db.Complaint.findAll({
      include: [
        { model: db.User, as: 'resident' },
        { model: db.Category }
      ],
      limit: 5
    });
    
    console.log(`✅ Successfully fetched ${complaints.length} complaints`);
    console.log('Sample complaint:', JSON.stringify(complaints[0]?.toJSON(), null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
    
    // Check if tables exist
    console.log('\n=== Checking database tables ===');
    try {
      const [tables] = await db.sequelize.query(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
      );
      console.log('Tables in database:', tables.map(t => t.table_name));
    } catch (dbError) {
      console.log('Database query error:', dbError.message);
    }
  }
  
  process.exit(0);
}

testComplaints();

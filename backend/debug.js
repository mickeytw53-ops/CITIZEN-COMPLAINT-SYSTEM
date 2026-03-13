console.log('=== Debugging server setup ===');

// Test 1: Check if models/index.js exists
try {
  console.log('1. Checking models/index.js...');
  const models = require('./models');
  console.log('✅ Models loaded:', Object.keys(models));
} catch (error) {
  console.log('❌ Models error:', error.message);
  
  // Try to create a simple models object
  console.log('Creating simple models object...');
  const simpleModels = {
    User: {
      findOne: () => Promise.resolve(null),
      create: (data) => Promise.resolve({ 
        id: 1, 
        ...data,
        toJSON: () => ({ id: 1, name: data.name, email: data.email, role: 'resident' })
      }),
      findByPk: () => Promise.resolve({ 
        id: 1, 
        name: 'Test User', 
        email: 'test@example.com',
        toJSON: () => ({ id: 1, name: 'Test User', email: 'test@example.com' })
      })
    },
    Complaint: {
      findAll: () => Promise.resolve([]),
      findByPk: () => Promise.resolve(null),
      create: (data) => Promise.resolve({ 
        id: 1, 
        ...data,
        toJSON: () => ({ id: 1, ...data })
      })
    },
    Category: {
      findAll: () => Promise.resolve([
        { id: 1, name: 'Maintenance', description: 'Building maintenance' },
        { id: 2, name: 'Security', description: 'Security issues' }
      ])
    }
  };
  
  // Make it globally available
  global.models = simpleModels;
  console.log('✅ Created simple models for testing');
}

// Test 2: Check if routes load
console.log('\n2. Testing route loading...');
try {
  const authRoutes = require('./routes/auth');
  console.log('✅ Auth routes loaded');
} catch (error) {
  console.log('❌ Auth routes error:', error.message);
}

console.log('\n=== Debug complete ===');

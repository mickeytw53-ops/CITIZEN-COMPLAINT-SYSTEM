const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic security headers
app.use((req, res, next) => {
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // Clickjacking protection
  res.setHeader('X-Frame-Options', 'DENY');
  // Referrer policy
  res.setHeader('Referrer-Policy', 'no-referrer');
  // Basic Permissions-Policy (feature policy)
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=()');
  // Content Security Policy - keep permissive for dev but restrict common vectors
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' http://localhost:5000 http://localhost:3000");
  next();
});

// Database connection
console.log('Connecting to database...');
try {
  const { sequelize } = require('./models');
  sequelize.authenticate()
    .then(() => {
      console.log('✅ Database connected successfully');
      // Remove force sync since we use migrations
      console.log('✅ Database tables ready (using migrations)');
    })
    .catch(err => {
      console.log('⚠️ Database warning:', err.message);
      console.log('⚠️ Running in mock mode without database');
    });
} catch (error) {
  console.log('⚠️ Models loading warning:', error.message);
}

// Import and use routes with error handling
console.log('\nLoading routes...');

try {
  const authRoutes = require('./routes/auth');
  app.use('/api/auth', authRoutes);
  console.log('✅ Auth routes loaded');
} catch (error) {
  console.log('❌ Auth routes failed:', error.message);
  // Mock auth routes as fallback
  app.post('/api/auth/register', (req, res) => {
    res.json({ 
      success: true, 
      message: 'Mock registration',
      user: { id: 1, name: req.body.name, email: req.body.email },
      token: 'mock-jwt-token'
    });
  });
  app.post('/api/auth/login', (req, res) => {
    res.json({ 
      success: true, 
      message: 'Mock login',
      user: { id: 1, name: 'Test User', email: req.body.email },
      token: 'mock-jwt-token'
    });
  });
}

try {
  const sessionRoutes = require('./routes/session');
  app.use('/api/session', sessionRoutes);
  console.log('✅ Session routes loaded');
} catch (e) {
  console.log('⚠️ Session routes failed to load:', e.message);
}

try {
  const complaintRoutes = require('./routes/complaints');
  app.use('/api/complaints', complaintRoutes);
  console.log('✅ Complaint routes loaded');
} catch (error) {
  console.log('❌ Complaint routes failed:', error.message);
  // Mock complaint routes
  app.get('/api/complaints', (req, res) => {
    res.json({ 
      success: true,
      complaints: [
        { id: 1, title: 'Test Complaint', status: 'new' }
      ]
    });
  });
}

try {
  const assignmentRoutes = require('./routes/assignments');
  app.use('/api/assignments', assignmentRoutes);
  console.log('✅ Assignment routes loaded');
} catch (error) {
  console.log('❌ Assignment routes failed:', error.message);
}

try {
  const categoryRoutes = require('./routes/categories');
  app.use('/api/categories', categoryRoutes);
  console.log('✅ Category routes loaded');
} catch (error) {
  console.log('❌ Category routes failed:', error.message);
  // Mock category routes
  app.get('/api/categories', (req, res) => {
    res.json({ 
      success: true,
      categories: [
        { id: 1, name: 'Maintenance', description: 'Building maintenance' }
      ]
    });
  });
}

// Upload routes (local or S3 signed URL)
try {
  const uploadRoutes = require('./routes/uploads')
  app.use('/api/uploads', uploadRoutes)
  // Serve local uploads statically
  const expressStatic = require('express').static
  app.use('/uploads', expressStatic(require('path').join(__dirname, 'uploads')))
  console.log('✅ Upload routes loaded')
} catch (e) {
  console.log('⚠️ Upload routes not loaded:', e.message)
}

// Health check endpoint (always works)
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    message: 'Complaint Management System API',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Complaint Management System API',
    endpoints: [
      { method: 'GET', path: '/api/health', description: 'Health check' },
      { method: 'POST', path: '/api/auth/register', description: 'Register new user' },
      { method: 'POST', path: '/api/auth/login', description: 'Login user' },
      { method: 'GET', path: '/api/complaints', description: 'Get all complaints' },
      { method: 'GET', path: '/api/categories', description: 'Get all categories' }
    ]
  });
});

// 404 handler - MUST BE AFTER ALL OTHER ROUTES
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// ERROR HANDLER - FIXED: Now it will work with updated middleware
try {
  const { errorHandler } = require('./middleware');
  app.use(errorHandler);
  console.log('✅ Error handler loaded');
} catch (error) {
  console.log('⚠️ Error handler not available, using default');
  app.use((err, req, res, next) => {
    console.error('Server Error:', err.message);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  });
}

// Start server with Socket.IO
const PORT = process.env.PORT || 5000;
const http = require('http');
const server = http.createServer(app);
let ioInitialized = false
try {
  const { init } = require('./socket');
  // Initialize only when we actually listen (below)
  ioInitialized = true
  init(server);
  console.log('✅ Socket.IO initialized');
} catch (e) {
  console.log('⚠️ Socket.IO not initialized:', e.message);
}

if (require.main === module) {
  server.listen(PORT, () => {
  console.log(`
🚀 Server is running!
📡 Port: ${PORT}
🔗 Local: http://localhost:${PORT}

📊 Available endpoints:
   • GET  http://localhost:${PORT}/api/health
   • POST http://localhost:${PORT}/api/auth/register
   • POST http://localhost:${PORT}/api/auth/login
   • GET  http://localhost:${PORT}/api/complaints
   • GET  http://localhost:${PORT}/api/categories

💡 Press Ctrl+C to stop the server
  `);
  });
}

// Export app for tests and other uses
module.exports = app

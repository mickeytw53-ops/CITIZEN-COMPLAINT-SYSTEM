const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../../models');
const sessionStore = require('../../utils/sessionStore');

const User = db.User;

// Register new user
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, name: nameBody, email, password, phone } = req.body;
    const name = nameBody || `${firstName || ''} ${lastName || ''}`.trim();
    
    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'User with this email already exists' 
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'resident'
    });

    // Create JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        name: user.name,
        phone: user.phone
      },
      process.env.JWT_SECRET || 'test-secret-key',
      { expiresIn: '7d' }
    );

    // Remove password from response
    const userResponse = user.toJSON();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: userResponse
    });

    // record active session
    try { await sessionStore.set(user.id, token); } catch (e) { /* ignore */ }

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    // Prevent concurrent sessions: if an active token exists for this user, reject login
    try {
      const existing = await sessionStore.get(user.id);
      if (existing) {
        return res.status(403).json({ success: false, message: 'User already has an active session' });
      }
    } catch (e) {
      // ignore store errors
    }

    // Create token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        name: user.name
      },
      process.env.JWT_SECRET || 'test-secret-key',
      { expiresIn: '7d' }
    );

    // Remove password from response
    const userResponse = user.toJSON();
    delete userResponse.password;

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userResponse
    });

    // store active session
    try { await sessionStore.set(user.id, token); } catch (e) { /* ignore */ }

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// Get current user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        error: 'User not found' 
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// Logout user (clear server-side session)
exports.logout = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Not authenticated' });
    try { await sessionStore.clear(req.user.id); } catch (e) { /* ignore */ }
    return res.json({ success: true, message: 'Logged out' });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

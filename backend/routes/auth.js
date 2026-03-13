const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth/authController');
const { authenticate } = require('../middleware');

// Register new user
router.post('/register', authController.register);

// Login user
router.post('/login', authController.login);

// Get user profile
router.get('/profile', authenticate, authController.getProfile);

// Logout (clear server-side session)
router.post('/logout', authenticate, authController.logout);

module.exports = router;

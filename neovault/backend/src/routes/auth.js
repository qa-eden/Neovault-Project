const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../db/database');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

// POST /api/auth/login
router.post('/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;
    try {
      const user = await db.users.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(401).json({ success: false, error: 'Invalid credentials' });
      }
      if (user.status === 'locked') {
        return res.status(403).json({ success: false, error: 'Account is locked. Please contact support.' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { userId: user.userId, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '2h' }
      );

      return res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          token,
          user: {
            userId: user.userId,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
          },
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  }
);

// POST /api/auth/register
router.post('/register',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
      .matches(/[0-9]/).withMessage('Password must contain a number')
      .matches(/[!@#$%^&*]/).withMessage('Password must contain a special character'),
    body('firstName').notEmpty().withMessage('First name required'),
    body('lastName').notEmpty().withMessage('Last name required'),
    body('phone').notEmpty().withMessage('Phone required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password, firstName, lastName, phone } = req.body;
    try {
      const existing = await db.users.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({ success: false, error: 'Email already registered' });
      }

      const hash = await bcrypt.hash(password, 10);
      const userId = 'user_' + Date.now();
      const newUser = {
        userId,
        email: email.toLowerCase(),
        password: hash,
        firstName,
        lastName,
        phone,
        role: 'customer',
        status: 'active',
        createdAt: new Date().toISOString(),
      };

      await db.users.insert(newUser);

      // Auto-create a checking account
      const accountId = 'acc_' + Date.now();
      await db.accounts.insert({
        accountId,
        userId,
        accountNumber: 'NV-' + Math.floor(10000000 + Math.random() * 90000000),
        type: 'checking',
        balance: 0.00,
        currency: 'USD',
        status: 'active',
        createdAt: new Date().toISOString(),
      });

      const token = jwt.sign(
        { userId, email: newUser.email, role: 'customer' },
        JWT_SECRET,
        { expiresIn: '2h' }
      );

      return res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: {
          token,
          user: { userId, email: newUser.email, firstName, lastName, role: 'customer' },
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  }
);

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const { userId, email, firstName, lastName, role, phone, createdAt } = req.user;
  return res.status(200).json({
    success: true,
    data: { userId, email, firstName, lastName, role, phone, createdAt },
  });
});

// POST /api/auth/logout
router.post('/logout', authenticate, (req, res) => {
  // Stateless JWT — client discards token. This endpoint is for UI flow.
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;

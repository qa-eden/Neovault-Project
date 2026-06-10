const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { authenticate, requireAdmin } = require('../middleware/auth');

// GET /api/accounts — get current user's accounts
router.get('/', authenticate, async (req, res) => {
  try {
    const accounts = await db.accounts.find({ userId: req.user.userId });
    return res.status(200).json({ success: true, data: accounts });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/accounts/:accountId — get single account
router.get('/:accountId', authenticate, async (req, res) => {
  try {
    const account = await db.accounts.findOne({ accountId: req.params.accountId });
    if (!account) return res.status(404).json({ success: false, error: 'Account not found' });

    // Customers can only view their own accounts
    if (req.user.role !== 'admin' && account.userId !== req.user.userId) {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    return res.status(200).json({ success: true, data: account });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/accounts/:accountId/transactions — get account transaction history
router.get('/:accountId/transactions', authenticate, async (req, res) => {
  try {
    const account = await db.accounts.findOne({ accountId: req.params.accountId });
    if (!account) return res.status(404).json({ success: false, error: 'Account not found' });

    if (req.user.role !== 'admin' && account.userId !== req.user.userId) {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    const { page = 1, limit = 10, status } = req.query;
    const query = {
      $or: [
        { fromAccountId: req.params.accountId },
        { toAccountId: req.params.accountId },
      ],
    };
    if (status) query.status = status;

    let transactions = await db.transactions.find(query);
    // Sort by createdAt desc
    transactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = transactions.length;
    const startIndex = (page - 1) * limit;
    transactions = transactions.slice(startIndex, startIndex + parseInt(limit));

    return res.status(200).json({
      success: true,
      data: transactions,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ADMIN: GET /api/accounts/admin/all — get all accounts
router.get('/admin/all', authenticate, requireAdmin, async (req, res) => {
  try {
    const accounts = await db.accounts.find({});
    return res.status(200).json({ success: true, data: accounts, total: accounts.length });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ADMIN: PATCH /api/accounts/:accountId/status
router.patch('/:accountId/status', authenticate, requireAdmin, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['active', 'frozen', 'closed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, error: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const account = await db.accounts.findOne({ accountId: req.params.accountId });
    if (!account) return res.status(404).json({ success: false, error: 'Account not found' });

    await db.accounts.update({ accountId: req.params.accountId }, { $set: { status } });
    return res.status(200).json({ success: true, message: `Account status updated to ${status}` });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;

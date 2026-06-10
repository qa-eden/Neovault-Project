const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const { authenticate } = require('../middleware/auth');

// POST /api/transfers — initiate a fund transfer
router.post('/',
  authenticate,
  [
    body('fromAccountId').notEmpty().withMessage('Source account required'),
    body('toAccountId').notEmpty().withMessage('Destination account required'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
    body('description').optional().isLength({ max: 200 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { fromAccountId, toAccountId, amount, description } = req.body;

    if (fromAccountId === toAccountId) {
      return res.status(400).json({ success: false, error: 'Cannot transfer to the same account' });
    }

    try {
      const fromAccount = await db.accounts.findOne({ accountId: fromAccountId });
      if (!fromAccount) return res.status(404).json({ success: false, error: 'Source account not found' });

      // Ownership check
      if (req.user.role !== 'admin' && fromAccount.userId !== req.user.userId) {
        return res.status(403).json({ success: false, error: 'Access denied to source account' });
      }

      if (fromAccount.status !== 'active') {
        return res.status(422).json({ success: false, error: `Source account is ${fromAccount.status}` });
      }

      const toAccount = await db.accounts.findOne({ accountId: toAccountId });
      if (!toAccount) return res.status(404).json({ success: false, error: 'Destination account not found' });

      if (toAccount.status !== 'active') {
        return res.status(422).json({ success: false, error: `Destination account is ${toAccount.status}` });
      }

      const transferAmount = parseFloat(amount);

      // Insufficient funds check
      if (fromAccount.balance < transferAmount) {
        const tx = {
          transactionId: uuidv4(),
          fromAccountId,
          toAccountId,
          amount: transferAmount,
          currency: fromAccount.currency,
          type: 'transfer',
          status: 'failed',
          failureReason: 'insufficient_funds',
          description: description || '',
          createdAt: new Date().toISOString(),
        };
        await db.transactions.insert(tx);
        return res.status(422).json({
          success: false,
          error: 'Insufficient funds',
          data: { available: fromAccount.balance, required: transferAmount },
        });
      }

      // Execute transfer
      const newFromBalance = parseFloat((fromAccount.balance - transferAmount).toFixed(2));
      const newToBalance = parseFloat((toAccount.balance + transferAmount).toFixed(2));

      await db.accounts.update({ accountId: fromAccountId }, { $set: { balance: newFromBalance } });
      await db.accounts.update({ accountId: toAccountId }, { $set: { balance: newToBalance } });

      const tx = {
        transactionId: uuidv4(),
        fromAccountId,
        toAccountId,
        amount: transferAmount,
        currency: fromAccount.currency,
        type: 'transfer',
        status: 'completed',
        description: description || '',
        createdAt: new Date().toISOString(),
      };
      await db.transactions.insert(tx);

      return res.status(201).json({
        success: true,
        message: 'Transfer completed successfully',
        data: {
          transactionId: tx.transactionId,
          amount: transferAmount,
          currency: tx.currency,
          status: 'completed',
          newBalance: newFromBalance,
          createdAt: tx.createdAt,
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  }
);

// GET /api/transfers/:transactionId — get a specific transaction
router.get('/:transactionId', authenticate, async (req, res) => {
  try {
    const tx = await db.transactions.findOne({ transactionId: req.params.transactionId });
    if (!tx) return res.status(404).json({ success: false, error: 'Transaction not found' });

    // Verify user owns one of the accounts involved
    if (req.user.role !== 'admin') {
      const [fromAcc, toAcc] = await Promise.all([
        db.accounts.findOne({ accountId: tx.fromAccountId }),
        db.accounts.findOne({ accountId: tx.toAccountId }),
      ]);
      const isOwner =
        (fromAcc && fromAcc.userId === req.user.userId) ||
        (toAcc && toAcc.userId === req.user.userId);
      if (!isOwner) return res.status(403).json({ success: false, error: 'Access denied' });
    }

    return res.status(200).json({ success: true, data: tx });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;

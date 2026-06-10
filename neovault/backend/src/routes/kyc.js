const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const { authenticate, requireAdmin } = require('../middleware/auth');

// POST /api/kyc/submit — customer submits KYC
router.post('/submit',
  authenticate,
  [
    body('documentType')
      .isIn(['passport', 'drivers_license', 'national_id'])
      .withMessage('documentType must be: passport, drivers_license, or national_id'),
    body('documentNumber').notEmpty().withMessage('Document number required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const existing = await db.kyc.findOne({ userId: req.user.userId });
      if (existing) {
        if (existing.status === 'approved') {
          return res.status(409).json({ success: false, error: 'KYC already approved' });
        }
        if (existing.status === 'pending') {
          return res.status(409).json({ success: false, error: 'KYC submission already under review' });
        }
        // If rejected, allow resubmission
        await db.kyc.remove({ userId: req.user.userId }, {});
      }

      const kycRecord = {
        kycId: uuidv4(),
        userId: req.user.userId,
        status: 'pending',
        documentType: req.body.documentType,
        documentNumber: req.body.documentNumber,
        submittedAt: new Date().toISOString(),
        reviewedAt: null,
        reviewedBy: null,
        notes: null,
      };

      await db.kyc.insert(kycRecord);

      return res.status(201).json({
        success: true,
        message: 'KYC submitted successfully. Review typically takes 1-2 business days.',
        data: { kycId: kycRecord.kycId, status: 'pending', submittedAt: kycRecord.submittedAt },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  }
);

// GET /api/kyc/status — customer checks their own KYC status
router.get('/status', authenticate, async (req, res) => {
  try {
    const kyc = await db.kyc.findOne({ userId: req.user.userId });
    if (!kyc) {
      return res.status(200).json({ success: true, data: { status: 'not_submitted' } });
    }
    return res.status(200).json({
      success: true,
      data: {
        kycId: kyc.kycId,
        status: kyc.status,
        documentType: kyc.documentType,
        submittedAt: kyc.submittedAt,
        reviewedAt: kyc.reviewedAt,
        notes: kyc.status === 'rejected' ? kyc.notes : undefined,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ADMIN: GET /api/kyc/pending — list all pending KYC submissions
router.get('/pending', authenticate, requireAdmin, async (req, res) => {
  try {
    const records = await db.kyc.find({ status: 'pending' });
    return res.status(200).json({ success: true, data: records, total: records.length });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ADMIN: PATCH /api/kyc/:kycId/review — approve or reject a KYC submission
router.patch('/:kycId/review',
  authenticate,
  requireAdmin,
  [
    body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
    body('notes').optional().isLength({ max: 500 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const kyc = await db.kyc.findOne({ kycId: req.params.kycId });
      if (!kyc) return res.status(404).json({ success: false, error: 'KYC record not found' });
      if (kyc.status !== 'pending') {
        return res.status(409).json({ success: false, error: `KYC already ${kyc.status}` });
      }

      await db.kyc.update(
        { kycId: req.params.kycId },
        {
          $set: {
            status: req.body.status,
            reviewedAt: new Date().toISOString(),
            reviewedBy: req.user.userId,
            notes: req.body.notes || null,
          },
        }
      );

      return res.status(200).json({
        success: true,
        message: `KYC ${req.body.status} successfully`,
        data: { kycId: req.params.kycId, status: req.body.status },
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  }
);

module.exports = router;

const express = require('express');
const router = express.Router();
const { createCheckoutSession, PACKAGES } = require('../payments/stripe');
const { issueKeyForPayment } = require('../payments/solana');
const { authenticate, loadKeys } = require('../auth');

// Check key status
router.get('/status', authenticate, (req, res) => {
  res.json({
    success: true,
    credits: req.user.credits,
    plan: req.user.plan,
    email: req.user.email
  });
});

// Get available packages
router.get('/packages', (req, res) => {
  res.json({ success: true, packages: PACKAGES });
});

// Create Stripe checkout
router.post('/purchase/stripe', async (req, res) => {
  const { packageId, email } = req.body;
  if (!packageId || !email) return res.status(400).json({ error: 'packageId and email required' });

  try {
    const session = await createCheckoutSession(packageId, email);
    res.json({ success: true, checkoutUrl: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Issue key after Solana payment
router.post('/purchase/solana', async (req, res) => {
  const { packageId, email, txSignature } = req.body;
  if (!packageId || !email || !txSignature) {
    return res.status(400).json({ error: 'packageId, email, and txSignature required' });
  }

  try {
    const result = await issueKeyForPayment(email, packageId, txSignature);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { authenticate, deductCredits } = require('../auth');

router.get('/', authenticate, (req, res) => {
  const { domain, check } = req.query;
  const cost = parseInt(process.env.CREDITS_PER_VERIFY);

  if (!domain) return res.status(400).json({ error: 'domain parameter required' });

  try {
    const brands = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/d2c-brands.json')));
    const record = brands.find(r =>
      r.domain?.toLowerCase() === domain.toLowerCase() ||
      r.website?.toLowerCase().includes(domain.toLowerCase())
    );

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Domain not in verified dataset'
      });
    }

    deductCredits(req.apiKey, cost);

    // Return specific check or full verification data
    const result = check ? { [check]: record[check] } : {
      domain: record.domain,
      platform: record.platform,
      has_landed_cost: record.has_landed_cost,
      ships_internationally: record.ships_internationally,
      ships_to: record.ships_to,
      tech_stack: record.tech_stack,
      verified_at: record.verified_at,
      score: record.score
    };

    res.json({
      success: true,
      credits_used: cost,
      credits_remaining: req.user.credits - cost,
      verification: result
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

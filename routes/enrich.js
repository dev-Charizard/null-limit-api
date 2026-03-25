const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { authenticate, deductCredits } = require('../auth');

router.get('/', authenticate, (req, res) => {
  const { domain } = req.query;
  const cost = parseInt(process.env.CREDITS_PER_ENRICH);

  if (!domain) return res.status(400).json({ error: 'domain parameter required' });

  try {
    const companies = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/companies.json')));
    const brands = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/d2c-brands.json')));
    const allData = [...companies, ...brands];

    const record = allData.find(r =>
      r.domain?.toLowerCase() === domain.toLowerCase() ||
      r.website?.toLowerCase().includes(domain.toLowerCase())
    );

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
        message: 'This domain is not yet in our verified dataset. Submit for research at nulllimit.gg'
      });
    }

    deductCredits(req.apiKey, cost);

    res.json({
      success: true,
      credits_used: cost,
      credits_remaining: req.user.credits - cost,
      data: record
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

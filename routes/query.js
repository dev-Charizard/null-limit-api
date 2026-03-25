const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { authenticate, deductCredits } = require('../auth');

router.get('/', authenticate, (req, res) => {
  const { type, niche, has_landed_cost, min_score, country, limit = 10 } = req.query;
  const cost = parseInt(process.env.CREDITS_PER_QUERY);

  try {
    let data = [];

    if (type === 'companies' || !type) {
      const companies = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/companies.json')));
      data = [...data, ...companies];
    }

    if (type === 'd2c' || !type) {
      const brands = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/d2c-brands.json')));
      data = [...data, ...brands];
    }

    // Filters
    if (niche) data = data.filter(r => r.niche?.toLowerCase().includes(niche.toLowerCase()));
    if (has_landed_cost !== undefined) data = data.filter(r => String(r.has_landed_cost) === has_landed_cost);
    if (min_score) data = data.filter(r => (r.score || 0) >= parseInt(min_score));
    if (country) data = data.filter(r => r.ships_to?.includes(country.toUpperCase()));

    // Limit
    data = data.slice(0, Math.min(parseInt(limit), 100));

    deductCredits(req.apiKey, cost);

    res.json({
      success: true,
      credits_used: cost,
      credits_remaining: req.user.credits - cost,
      count: data.length,
      results: data
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

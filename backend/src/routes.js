const express = require('express');
const router = express.Router();
const db = require('./db/pg');

// Health Check Checkpoint
router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'AssetFlow API Server running correctly' });
});

// Assets Catalog Routes
router.get('/assets', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM assets ORDER BY tag DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/assets', async (req, res) => {
  const { name, category, serial, cost, condition, location, isBookable } = req.body;
  try {
    const queryText = `
      INSERT INTO assets(name, category, serial, cost, condition, location, is_bookable, status) 
      VALUES($1, $2, $3, $4, $5, $6, $7, 'Available') 
      RETURNING *
    `;
    const { rows } = await db.query(queryText, [name, category, serial, cost, condition, location, isBookable]);
    res.status(201).json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Resource Bookings Routes
router.get('/bookings', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM bookings ORDER BY date DESC, start_time DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/bookings', async (req, res) => {
  const { resourceId, date, start, end, purpose, user } = req.body;
  try {
    const queryText = `
      INSERT INTO bookings(resource_id, date, start_time, end_time, purpose, user_name, status)
      VALUES($1, $2, $3, $4, $5, $6, 'Upcoming')
      RETURNING *
    `;
    const { rows } = await db.query(queryText, [resourceId, date, start, end, purpose, user]);
    res.status(201).json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

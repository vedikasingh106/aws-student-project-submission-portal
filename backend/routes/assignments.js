const express = require('express');
const db = require('../db');
const { verifyToken, onlyFaculty } = require('../middleware/auth');

const router = express.Router();

// Anyone logged in can see all assignments
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM assignments ORDER BY due_date');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// Only faculty can create an assignment
router.post('/', verifyToken, onlyFaculty, async (req, res) => {
  try {
    const { title, description, due_date } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    await db.query(
      'INSERT INTO assignments (title, description, due_date, created_by) VALUES (?, ?, ?, ?)',
      [title, description, due_date, req.user.id]
    );

    res.json({ message: 'Assignment created' });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

module.exports = router;
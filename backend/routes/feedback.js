const express = require('express');
const db = require('../db');
const { verifyToken, onlyFaculty } = require('../middleware/auth');

const router = express.Router();

// Faculty gives marks and comments on a submission
router.post('/', verifyToken, onlyFaculty, async (req, res) => {
  try {
    const { submission_id, marks, comments } = req.body;

    if (!submission_id || marks === undefined) {
      return res.status(400).json({ message: 'Submission id and marks are required' });
    }

    if (marks < 0 || marks > 100) {
      return res.status(400).json({ message: 'Marks must be between 0 and 100' });
    }

    const [found] = await db.query('SELECT id FROM submissions WHERE id = ?', [submission_id]);
    if (found.length === 0) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    await db.query(
      'INSERT INTO feedback (submission_id, faculty_id, marks, comments) VALUES (?, ?, ?, ?)',
      [submission_id, req.user.id, marks, comments]
    );

    await db.query("UPDATE submissions SET status = 'reviewed' WHERE id = ?", [submission_id]);

    res.json({ message: 'Feedback saved' });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// Student sees feedback on their own submissions
router.get('/my', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT assignments.title, feedback.marks, feedback.comments
       FROM feedback
       JOIN submissions ON feedback.submission_id = submissions.id
       JOIN assignments ON submissions.assignment_id = assignments.id
       WHERE submissions.student_id = ?`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

module.exports = router;
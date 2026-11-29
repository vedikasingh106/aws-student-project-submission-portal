const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../db');
const { verifyToken, onlyFaculty } = require('../middleware/auth');

const router = express.Router();

// Decide where to save files and what to name them
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
    cb(null, uniqueName);
  }
});

// Only allow certain file types, max 10 MB
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowed = ['.pdf', '.doc', '.docx', '.zip', '.ppt', '.pptx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, DOCX, ZIP, PPT, PPTX files are allowed'));
    }
  }
});

// Student uploads a file for an assignment
router.post('/', verifyToken, upload.single('file'), async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can submit' });
    }

    const { assignment_id } = req.body;

    if (!assignment_id || !req.file) {
      return res.status(400).json({ message: 'Assignment id and file are required' });
    }

    await db.query(
      'INSERT INTO submissions (assignment_id, student_id, file_key) VALUES (?, ?, ?)',
      [assignment_id, req.user.id, req.file.filename]
    );

    res.json({ message: 'File submitted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});
// Student sees their own submissions
router.get('/my', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT submissions.id, assignments.title, submissions.file_key,
              submissions.status, submissions.submitted_at
       FROM submissions
       JOIN assignments ON submissions.assignment_id = assignments.id
       WHERE submissions.student_id = ?
       ORDER BY submissions.submitted_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});
// Faculty sees all submissions
router.get('/all', verifyToken, onlyFaculty, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT submissions.id, users.name AS student_name, users.email,
              assignments.title, submissions.file_key,
              submissions.status, submissions.submitted_at
       FROM submissions
       JOIN users ON submissions.student_id = users.id
       JOIN assignments ON submissions.assignment_id = assignments.id
       ORDER BY submissions.submitted_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});
module.exports = router;
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
const authRoutes = require('./routes/auth');
const assignmentRoutes = require('./routes/assignments');
const submissionRoutes = require('./routes/submissions');
const feedbackRoutes = require('./routes/feedback');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use(express.static(path.join(__dirname, '../frontend')));


app.get('/test-db', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT COUNT(*) AS total FROM users');
    res.send('Database connected! Users in table: ' + rows[0].total);
  } catch (err) {
    res.send('Database error: ' + err.message);
  }
});
app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});
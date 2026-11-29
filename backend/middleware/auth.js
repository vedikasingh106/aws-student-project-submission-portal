const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  const header = req.headers['authorization'];

  if (!header) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function onlyFaculty(req, res, next) {
  if (req.user.role !== 'faculty') {
    return res.status(403).json({ message: 'Only faculty can do this' });
  }
  next();
}

module.exports = { verifyToken, onlyFaculty };
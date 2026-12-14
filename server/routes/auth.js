const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function session(user) {
  const token = jwt.sign({ id: String(user._id), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });
  return { token, user: { id: String(user._id), name: user.name, role: user.role } };
}

router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role });
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  // Type checks stop query objects such as { "$ne": null } reaching MongoDB
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json(session(user));
});

module.exports = router;

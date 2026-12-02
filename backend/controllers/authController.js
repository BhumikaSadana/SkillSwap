const jwt = require('jsonwebtoken');
const User = require('../models/User');

const makeToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const role =
      email && email.toLowerCase() === (process.env.ADMIN_EMAIL || '').toLowerCase()
        ? 'admin'
        : 'user';

    const user = await User.create({ name, email, password, role });
    res.status(201).json({ message: 'Registered', token: makeToken(user), user });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'Email already registered' });
    if (err.name === 'ValidationError')
      return res.status(400).json({ message: Object.values(err.errors)[0].message });
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });

    res.json({ message: 'Login successful', token: makeToken(user), user });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};
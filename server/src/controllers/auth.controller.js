const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const { HttpError } = require('../utils/helpers');

const sign = (user) => jwt.sign({ id: user._id }, env.jwtSecret, { expiresIn: '7d' });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MIN_PASSWORD = 8;
const MAX_PASSWORD_BYTES = 72; 

const checkNewPassword = (password) => {
  if (password.length < MIN_PASSWORD) throw new HttpError(400, `Password must be at least ${MIN_PASSWORD} characters`);
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) throw new HttpError(400, 'Password is too long (max 72 characters)');
};

exports.register = async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2) throw new HttpError(400, 'Please enter your name');
  if (!EMAIL.test(email)) throw new HttpError(400, 'Please enter a valid email');
  checkNewPassword(password);
  if (await User.findOne({ email })) throw new HttpError(409, 'An account with this email already exists');

  let user;
  try {
    user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  } catch (e) {
    if (e && e.code === 11000) throw new HttpError(409, 'An account with this email already exists');
    throw e;
  }
  res.status(201).json({ token: sign(user), user: publicUser(user) });
};

exports.login = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) throw new HttpError(400, 'Please enter your email and password');

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Incorrect email or password');
  }
  res.json({ token: sign(user), user: publicUser(user) });
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, 'Account not found');
  res.json({ user: publicUser(user) });
};

exports.changePassword = async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (!currentPassword) throw new HttpError(400, 'Please enter your current password');
  checkNewPassword(newPassword);
  if (newPassword === currentPassword) throw new HttpError(400, 'New password must be different from the current one');

  const user = await User.findById(req.user.id).select('+password');
  if (!user) throw new HttpError(401, 'Account not found');
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    throw new HttpError(401, 'Current password is incorrect');
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ ok: true, message: 'Password updated successfully' });
};
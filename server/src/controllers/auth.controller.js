const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const env = require('../config/env');
const { HttpError } = require('../utils/helpers');

const googleClient = new OAuth2Client(env.googleClientId);
const sign = (user) => jwt.sign({ id: user._id }, env.jwtSecret, { expiresIn: '7d' });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, picture: u.picture || '' });

// POST /api/auth/google  { credential }  ->  { token, user }
exports.google = async (req, res) => {
  const credential = String(req.body.credential || '');
  if (!credential) throw new HttpError(400, 'Missing Google credential');
  if (!env.googleClientId) throw new HttpError(503, 'Google sign-in is not configured on the server');

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: env.googleClientId });
    payload = ticket.getPayload();
  } catch {
    throw new HttpError(401, 'Google sign-in failed. Please try again');
  }
  if (!payload || !payload.email || !payload.email_verified) {
    throw new HttpError(401, 'Your Google email address is not verified');
  }

  const googleId = payload.sub;
  const email = payload.email.toLowerCase();
  const name = String(payload.name || email.split('@')[0]).trim().slice(0, 60);
  const picture = payload.picture || '';

  let user = await User.findOne({ $or: [{ googleId }, { email }] });

  if (!user) {
    try {
      user = await User.create({ name, email, googleId, picture });
    } catch (e) {
      // Two simultaneous first sign-ins: the other request created it, so just load it.
      if (e && e.code === 11000) user = await User.findOne({ email });
      else throw e;
    }
  } else if (user.googleId !== googleId || user.picture !== picture) {
    user.googleId = googleId;
    user.picture = picture;
    await user.save();
  }

  res.json({ token: sign(user), user: publicUser(user) });
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, 'Account not found');
  res.json({ user: publicUser(user) });
};
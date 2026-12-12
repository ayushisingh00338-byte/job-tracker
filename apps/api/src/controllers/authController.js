import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import {
  clearAuthCookie,
  setAuthCookie,
  signAuthToken,
} from '../middleware/auth.js';

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      passwordHash,
    });

    const token = signAuthToken(user._id);
    setAuthCookie(res, token);

    return res.status(201).json({
      user: user.toJSON(),
      token,
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signAuthToken(user._id);
    setAuthCookie(res, token);

    return res.status(200).json({
      user: user.toJSON(),
      token,
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req, res) {
  clearAuthCookie(res);
  return res.status(200).json({ message: 'Logged out successfully.' });
}

export async function getMe(req, res) {
  return res.status(200).json({ user: req.user });
}

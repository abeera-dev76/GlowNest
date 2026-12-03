import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

export async function loginAdmin(req, res, next) {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: 'JWT_SECRET is not configured.' });
    }

    const { name, email, password } = req.body;
    const normalizedName = name.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();

    const admin = await Admin.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!admin || admin.name.trim().toLowerCase() !== normalizedName) {
      return res.status(401).json({ error: 'Invalid admin name, email, or password.' });
    }

    const passwordMatches = await bcrypt.compare(password, admin.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid admin name, email, or password.' });
    }

    const token = jwt.sign(
      {
        sub: admin._id.toString(),
        email: admin.email,
        role: admin.role,
        name: admin.name,
      },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(200).json({
      token,
      admin: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getCurrentAdmin(req, res) {
  return res.status(200).json({ admin: req.admin });
}

export async function logoutAdmin(req, res) {
  return res.status(200).json({ message: 'Logged out successfully.' });
}

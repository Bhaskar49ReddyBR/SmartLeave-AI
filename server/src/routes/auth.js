import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { config } from '../config.js';
import { authRequired, loadUser } from '../middleware/auth.js';
import { logActivity, clientIp } from '../utils/activity.js';

export const authRouter = Router();

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

authRouter.post(
  '/register',
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('department').optional().trim(),
  body('team').optional().trim(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password, department, team } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const count = await User.countDocuments();
    const role = count === 0 ? 'hr_admin' : 'employee';

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      department: department || 'General',
      team: team || 'Team A',
    });

    await logActivity(user._id, 'REGISTER', {
      details: `Registered as ${user.role}`,
      ip: clientIp(req),
    });

    const token = signToken(user);
    res.status(201).json({ token, user: user.toJSON() });
  }
);

authRouter.post(
  '/login',
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    await logActivity(user._id, 'LOGIN', { ip: clientIp(req) });

    const token = signToken(user);
    res.json({ token, user: user.toJSON() });
  }
);

authRouter.get('/me', authRequired, loadUser, (req, res) => {
  res.json(req.user.toJSON());
});

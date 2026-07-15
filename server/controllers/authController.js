import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../database/init.js';
import { JWT_EXPIRES_IN, JWT_SECRET } from '../config/auth.js';
import { logActivity } from '../utils/logger.js';

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const db = getDb();
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) return res.status(401).json({ message: 'Invalid credentials' });

      const token = jwt.sign({ id: user.id, role: user.role, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

      logActivity({
        action: 'LOGIN',
        actor: { id: user.id, name: user.name, role: user.role },
        targetType: 'Auth',
        targetName: user.email,
        details: `${user.role} logged in`
      });

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          phone: user.phone
        }
      });
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = (req, res) => {
  res.json({ user: req.user });
};

export const changePassword = (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const db = getDb();

  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Provide current and new password (minimum 6 characters)' });
  }

  db.get('SELECT * FROM users WHERE id = ?', [req.user.id], async (err, user) => {
    if (err) return next(err);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) return res.status(401).json({ message: 'Current password is incorrect' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    db.run('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id], (updateErr) => {
      if (updateErr) return next(updateErr);
      res.json({ message: 'Password updated successfully' });
    });
  });
};

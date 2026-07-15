import bcrypt from 'bcryptjs';
import { getDb } from '../database/init.js';
import { logActivity } from '../utils/logger.js';

const mapUser = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  department: row.department,
  phone: row.phone,
  role: row.role,
  createdAt: row.createdAt
});

export const listEmployees = (req, res, next) => {
  const db = getDb();
  const search = req.query.search || '';
  db.all(
    'SELECT * FROM users WHERE role = ? AND (name LIKE ? OR email LIKE ? OR department LIKE ?) ORDER BY createdAt DESC',
    ['Employee', `%${search}%`, `%${search}%`, `%${search}%`],
    (err, rows) => {
      if (err) return next(err);
      res.json(rows.map(mapUser));
    }
  );
};

export const createEmployee = async (req, res, next) => {
  try {
    const { name, email, password, department, phone } = req.body;
    if (!name || !email || !password || !department || !phone) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const db = getDb();
    db.run(
      'INSERT INTO users (name, email, password, department, phone, role, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, department, phone, 'Employee', new Date().toISOString()],
      function (err) {
        if (err) {
          if (err.message.includes('UNIQUE')) return res.status(409).json({ message: 'Email already exists' });
          return next(err);
        }
        db.get('SELECT * FROM users WHERE id = ?', [this.lastID], (selectErr, row) => {
          if (selectErr) return next(selectErr);
          logActivity({
            action: 'EMPLOYEE_CREATED',
            actor: { id: req.user.id, name: req.user.name || req.user.email, role: req.user.role },
            targetType: 'Employee',
            targetName: row.name,
            details: row.email
          });
          res.status(201).json(mapUser(row));
        });
      }
    );
  } catch (error) {
    next(error);
  }
};

export const updateEmployee = async (req, res, next) => {
  try {
    const { name, email, department, phone, password } = req.body;
    const db = getDb();
    const existing = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [req.params.id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!existing) return res.status(404).json({ message: 'Employee not found' });

    const hashedPassword = password ? await bcrypt.hash(password, 10) : existing.password;
    db.run(
      'UPDATE users SET name = ?, email = ?, department = ?, phone = ?, password = ? WHERE id = ?',
      [name, email, department, phone, hashedPassword, req.params.id],
      (err) => {
        if (err) {
          if (err.message.includes('UNIQUE')) return res.status(409).json({ message: 'Email already exists' });
          return next(err);
        }
        db.get('SELECT * FROM users WHERE id = ?', [req.params.id], (selectErr, row) => {
          if (selectErr) return next(selectErr);
          logActivity({
            action: 'EMPLOYEE_UPDATED',
            actor: { id: req.user.id, name: req.user.name || req.user.email, role: req.user.role },
            targetType: 'Employee',
            targetName: row.name,
            details: row.email
          });
          res.json(mapUser(row));
        });
      }
    );
  } catch (error) {
    next(error);
  }
};

export const deleteEmployee = (req, res, next) => {
  const db = getDb();
  db.get('SELECT name, email FROM users WHERE id = ?', [req.params.id], (fetchErr, existing) => {
    if (fetchErr) return next(fetchErr);
    db.run('DELETE FROM users WHERE id = ? AND role = ?', [req.params.id, 'Employee'], (err) => {
      if (err) return next(err);
      logActivity({
        action: 'EMPLOYEE_DELETED',
        actor: { id: req.user.id, name: req.user.name || req.user.email, role: req.user.role },
        targetType: 'Employee',
        targetName: existing?.name || `#${req.params.id}`,
        details: existing?.email
      });
      res.json({ message: 'Employee deleted successfully' });
    });
  });
};

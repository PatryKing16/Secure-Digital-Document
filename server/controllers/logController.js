import { getDb } from '../database/init.js';

export const listLogs = (req, res, next) => {
  const db = getDb();
  const { action, search, limit } = req.query;

  let query = 'SELECT * FROM logs WHERE 1=1';
  const params = [];

  if (action) {
    query += ' AND action = ?';
    params.push(action);
  }

  if (search) {
    query += ' AND (actorName LIKE ? OR targetName LIKE ? OR details LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY createdAt DESC';

  if (limit) {
    query += ' LIMIT ?';
    params.push(Number(limit));
  }

  db.all(query, params, (err, rows) => {
    if (err) return next(err);
    res.json(rows);
  });
};

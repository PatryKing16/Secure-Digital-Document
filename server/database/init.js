import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'dms.db');

const db = new sqlite3.Database(dbPath);

export const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          department TEXT,
          phone TEXT,
          role TEXT NOT NULL,
          createdAt TEXT NOT NULL
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS documents (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          category TEXT NOT NULL,
          filename TEXT NOT NULL,
          filepath TEXT NOT NULL,
          ownerId INTEGER NOT NULL,
          status TEXT NOT NULL,
          currentVersion INTEGER NOT NULL DEFAULT 1,
          createdAt TEXT NOT NULL,
          FOREIGN KEY(ownerId) REFERENCES users(id)
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS documentVersions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          documentId INTEGER NOT NULL,
          version INTEGER NOT NULL,
          filename TEXT NOT NULL,
          filepath TEXT NOT NULL,
          uploadedAt TEXT NOT NULL,
          FOREIGN KEY(documentId) REFERENCES documents(id)
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          action TEXT NOT NULL,
          actorId INTEGER,
          actorName TEXT,
          actorRole TEXT,
          targetType TEXT,
          targetName TEXT,
          details TEXT,
          createdAt TEXT NOT NULL
        )
      `);

      db.get('SELECT id FROM users WHERE email = ?', ['admin@example.com'], async (err, row) => {
        if (err) {
          reject(err);
          return;
        }

        if (!row) {
          const hashedPassword = await bcrypt.hash('admin123', 10);
          db.run(
            'INSERT INTO users (name, email, password, department, phone, role, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
            ['System Admin', 'admin@example.com', hashedPassword, 'Administration', '0000000000', 'Admin', new Date().toISOString()],
            (insertErr) => {
              if (insertErr) reject(insertErr);
              else resolve();
            }
          );
        } else {
          resolve();
        }
      });
    });
  });
};

export const getDb = () => db;

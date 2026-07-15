import path from 'path';
import { fileURLToPath } from 'url';
import { getDb } from '../database/init.js';
import { logActivity } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mapDocument = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  category: row.category,
  filename: row.filename,
  filepath: row.filepath,
  ownerId: row.ownerId,
  status: row.status,
  currentVersion: row.currentVersion,
  createdAt: row.createdAt,
  ownerName: row.ownerName || null
});

export const listDocuments = (req, res, next) => {
  const db = getDb();
  const { status, category, employeeId, search } = req.query;
  const user = req.user;

  let query = `
    SELECT d.*, u.name as ownerName
    FROM documents d
    LEFT JOIN users u ON d.ownerId = u.id
    WHERE 1=1
  `;
  const params = [];

  if (user.role === 'Employee') {
    query += ' AND d.ownerId = ?';
    params.push(user.id);
  }

  if (status) {
    query += ' AND d.status = ?';
    params.push(status);
  }

  if (category) {
    query += ' AND d.category = ?';
    params.push(category);
  }

  if (employeeId) {
    query += ' AND d.ownerId = ?';
    params.push(employeeId);
  }

  if (search) {
    query += ' AND (d.title LIKE ? OR d.description LIKE ? OR u.name LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY d.createdAt DESC';

  db.all(query, params, (err, rows) => {
    if (err) return next(err);
    res.json(rows.map(mapDocument));
  });
};

export const getDocumentById = (req, res, next) => {
  const db = getDb();
  db.get('SELECT d.*, u.name as ownerName FROM documents d LEFT JOIN users u ON d.ownerId = u.id WHERE d.id = ?', [req.params.id], (err, row) => {
    if (err) return next(err);
    if (!row) return res.status(404).json({ message: 'Document not found' });
    res.json(mapDocument(row));
  });
};

export const createDocument = (req, res, next) => {
  const db = getDb();
  const { title, description, category } = req.body;

  if (!title || !category || !req.file) {
    return res.status(400).json({ message: 'Title, category, and file are required' });
  }

  const file = req.file;
  const document = {
    title,
    description: description || '',
    category,
    filename: file.filename,
    filepath: `/uploads/${file.filename}`,
    ownerId: req.user.id,
    status: 'Pending',
    currentVersion: 1,
    createdAt: new Date().toISOString()
  };

  db.run(
    'INSERT INTO documents (title, description, category, filename, filepath, ownerId, status, currentVersion, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [document.title, document.description, document.category, document.filename, document.filepath, document.ownerId, document.status, document.currentVersion, document.createdAt],
    function (err) {
      if (err) return next(err);
      db.run('INSERT INTO documentVersions (documentId, version, filename, filepath, uploadedAt) VALUES (?, ?, ?, ?, ?)', [this.lastID, 1, file.filename, document.filepath, document.createdAt], (versionErr) => {
        if (versionErr) return next(versionErr);
        logActivity({
          action: 'DOCUMENT_UPLOADED',
          actor: { id: req.user.id, name: req.user.name || req.user.email, role: req.user.role },
          targetType: 'Document',
          targetName: document.title,
          details: `Category: ${document.category}`
        });
        res.status(201).json({ message: 'Document uploaded successfully', document: { ...document, id: this.lastID } });
      });
    }
  );
};

export const updateDocument = (req, res, next) => {
  const db = getDb();
  const { title, description, category } = req.body;
  db.run('UPDATE documents SET title = ?, description = ?, category = ? WHERE id = ? AND ownerId = ?', [title, description, category, req.params.id, req.user.id], (err) => {
    if (err) return next(err);
    res.json({ message: 'Document updated successfully' });
  });
};

export const deleteDocument = (req, res, next) => {
  const db = getDb();
  db.get('SELECT title FROM documents WHERE id = ?', [req.params.id], (fetchErr, doc) => {
    if (fetchErr) return next(fetchErr);
    db.run('DELETE FROM documents WHERE id = ?', [req.params.id], (err) => {
      if (err) return next(err);
      db.run('DELETE FROM documentVersions WHERE documentId = ?', [req.params.id], (versionErr) => {
        if (versionErr) return next(versionErr);
        logActivity({
          action: 'DOCUMENT_DELETED',
          actor: { id: req.user.id, name: req.user.name || req.user.email, role: req.user.role },
          targetType: 'Document',
          targetName: doc?.title || `#${req.params.id}`
        });
        res.json({ message: 'Document deleted successfully' });
      });
    });
  });
};

export const uploadNewVersion = (req, res, next) => {
  const db = getDb();
  if (!req.file) return res.status(400).json({ message: 'File is required' });

  db.get('SELECT * FROM documents WHERE id = ? AND ownerId = ?', [req.params.id, req.user.id], (err, document) => {
    if (err) return next(err);
    if (!document) return res.status(404).json({ message: 'Document not found' });

    const nextVersion = document.currentVersion + 1;
    const file = req.file;
    const filepath = `/uploads/${file.filename}`;

    db.run('UPDATE documents SET currentVersion = ?, filename = ?, filepath = ?, status = ? WHERE id = ?', [nextVersion, file.filename, filepath, 'Pending', req.params.id], (updateErr) => {
      if (updateErr) return next(updateErr);
      db.run('INSERT INTO documentVersions (documentId, version, filename, filepath, uploadedAt) VALUES (?, ?, ?, ?, ?)', [req.params.id, nextVersion, file.filename, filepath, new Date().toISOString()], (versionErr) => {
        if (versionErr) return next(versionErr);
        logActivity({
          action: 'DOCUMENT_VERSION_UPLOADED',
          actor: { id: req.user.id, name: req.user.name || req.user.email, role: req.user.role },
          targetType: 'Document',
          targetName: document.title,
          details: `New version v${nextVersion}`
        });
        res.json({ message: 'New version uploaded successfully', version: nextVersion });
      });
    });
  });
};

export const approveDocument = (req, res, next) => {
  const db = getDb();
  db.get('SELECT title FROM documents WHERE id = ?', [req.params.id], (fetchErr, doc) => {
    if (fetchErr) return next(fetchErr);
    db.run('UPDATE documents SET status = ? WHERE id = ?', ['Approved', req.params.id], (err) => {
      if (err) return next(err);
      logActivity({
        action: 'DOCUMENT_APPROVED',
        actor: { id: req.user.id, name: req.user.name || req.user.email, role: req.user.role },
        targetType: 'Document',
        targetName: doc?.title || `#${req.params.id}`
      });
      res.json({ message: 'Document approved successfully' });
    });
  });
};

export const rejectDocument = (req, res, next) => {
  const db = getDb();
  db.get('SELECT title FROM documents WHERE id = ?', [req.params.id], (fetchErr, doc) => {
    if (fetchErr) return next(fetchErr);
    db.run('UPDATE documents SET status = ? WHERE id = ?', ['Rejected', req.params.id], (err) => {
      if (err) return next(err);
      logActivity({
        action: 'DOCUMENT_REJECTED',
        actor: { id: req.user.id, name: req.user.name || req.user.email, role: req.user.role },
        targetType: 'Document',
        targetName: doc?.title || `#${req.params.id}`
      });
      res.json({ message: 'Document rejected successfully' });
    });
  });
};

export const getVersionHistory = (req, res, next) => {
  const db = getDb();
  db.all('SELECT * FROM documentVersions WHERE documentId = ? ORDER BY version ASC', [req.params.id], (err, rows) => {
    if (err) return next(err);
    res.json(rows);
  });
};

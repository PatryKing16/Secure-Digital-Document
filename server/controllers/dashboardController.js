import { getDb } from '../database/init.js';

export const getAdminDashboard = (req, res, next) => {
  const db = getDb();
  db.get('SELECT COUNT(*) as totalEmployees FROM users WHERE role = ?', ['Employee'], (err, employeeCount) => {
    if (err) return next(err);
    db.get('SELECT COUNT(*) as totalDocuments FROM documents', (docErr, documentCount) => {
      if (docErr) return next(docErr);
      db.get('SELECT COUNT(*) as pendingDocuments FROM documents WHERE status = ?', ['Pending'], (pendingErr, pendingCount) => {
        if (pendingErr) return next(pendingErr);
        db.get('SELECT COUNT(*) as approvedDocuments FROM documents WHERE status = ?', ['Approved'], (approvedErr, approvedCount) => {
          if (approvedErr) return next(approvedErr);
          db.get('SELECT COUNT(*) as rejectedDocuments FROM documents WHERE status = ?', ['Rejected'], (rejectedErr, rejectedCount) => {
            if (rejectedErr) return next(rejectedErr);
            db.all('SELECT d.*, u.name as ownerName FROM documents d LEFT JOIN users u ON d.ownerId = u.id ORDER BY d.createdAt DESC LIMIT 5', [], (recentErr, recentDocs) => {
              if (recentErr) return next(recentErr);
              db.all('SELECT u.name as label, COUNT(d.id) as value FROM users u LEFT JOIN documents d ON d.ownerId = u.id WHERE u.role = ? GROUP BY u.id', ['Employee'], (activityErr, chartData) => {
                if (activityErr) return next(activityErr);
                res.json({
                  totals: {
                    totalEmployees: employeeCount.totalEmployees,
                    totalDocuments: documentCount.totalDocuments,
                    pendingDocuments: pendingCount.pendingDocuments,
                    approvedDocuments: approvedCount.approvedDocuments,
                    rejectedDocuments: rejectedCount.rejectedDocuments
                  },
                  recentDocuments: recentDocs,
                  uploadByEmployee: chartData
                });
              });
            });
          });
        });
      });
    });
  });
};

export const getEmployeeDashboard = (req, res, next) => {
  const db = getDb();
  db.get('SELECT COUNT(*) as myDocuments FROM documents WHERE ownerId = ?', [req.user.id], (err, docs) => {
    if (err) return next(err);
    db.get('SELECT COUNT(*) as pendingDocuments FROM documents WHERE ownerId = ? AND status = ?', [req.user.id, 'Pending'], (pendingErr, pendingCount) => {
      if (pendingErr) return next(pendingErr);
      db.get('SELECT COUNT(*) as approvedDocuments FROM documents WHERE ownerId = ? AND status = ?', [req.user.id, 'Approved'], (approvedErr, approvedCount) => {
        if (approvedErr) return next(approvedErr);
        db.get('SELECT COUNT(*) as rejectedDocuments FROM documents WHERE ownerId = ? AND status = ?', [req.user.id, 'Rejected'], (rejectedErr, rejectedCount) => {
          if (rejectedErr) return next(rejectedErr);
          db.all('SELECT * FROM documents WHERE ownerId = ? ORDER BY createdAt DESC LIMIT 5', [req.user.id], (recentErr, recentDocs) => {
            if (recentErr) return next(recentErr);
            res.json({
              totals: {
                myDocuments: docs.myDocuments,
                pendingDocuments: pendingCount.pendingDocuments,
                approvedDocuments: approvedCount.approvedDocuments,
                rejectedDocuments: rejectedCount.rejectedDocuments
              },
              recentDocuments: recentDocs
            });
          });
        });
      });
    });
  });
};

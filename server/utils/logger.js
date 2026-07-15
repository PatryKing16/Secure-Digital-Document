import { getDb } from '../database/init.js';

/**
 * Records an activity log entry. Fire-and-forget: logging failures are
 * written to the console but never block or fail the calling request.
 *
 * @param {object} entry
 * @param {string} entry.action - e.g. 'LOGIN', 'DOCUMENT_UPLOADED', 'EMPLOYEE_CREATED'
 * @param {object} [entry.actor] - the user performing the action ({ id, name, role })
 * @param {string} [entry.targetType] - e.g. 'Document', 'Employee', 'Auth'
 * @param {string} [entry.targetName] - human-readable name of the affected record
 * @param {string} [entry.details] - short extra description
 */
export const logActivity = ({ action, actor, targetType, targetName, details }) => {
  try {
    const db = getDb();
    db.run(
      'INSERT INTO logs (action, actorId, actorName, actorRole, targetType, targetName, details, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        action,
        actor?.id ?? null,
        actor?.name ?? 'Unknown',
        actor?.role ?? null,
        targetType ?? null,
        targetName ?? null,
        details ?? null,
        new Date().toISOString()
      ],
      (err) => {
        if (err) console.error('Failed to write activity log', err);
      }
    );
  } catch (error) {
    console.error('Failed to write activity log', error);
  }
};

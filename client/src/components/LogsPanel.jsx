import { useEffect, useState } from 'react';
import api from '../services/api';
import {
  FiSearch,
  FiLogIn,
  FiUploadCloud,
  FiCheckCircle,
  FiXCircle,
  FiTrash2,
  FiRefreshCw,
  FiUserPlus,
  FiUserX,
  FiEdit2,
  FiActivity,
  FiClock
} from 'react-icons/fi';

const ACTION_META = {
  LOGIN: { label: 'Login', icon: FiLogIn, className: 'bg-slate-100 text-slate-600' },
  DOCUMENT_UPLOADED: { label: 'Document Uploaded', icon: FiUploadCloud, className: 'bg-brand-50 text-brand-600' },
  DOCUMENT_VERSION_UPLOADED: { label: 'New Version', icon: FiRefreshCw, className: 'bg-brand-50 text-brand-600' },
  DOCUMENT_APPROVED: { label: 'Document Approved', icon: FiCheckCircle, className: 'bg-emerald-50 text-emerald-600' },
  DOCUMENT_REJECTED: { label: 'Document Rejected', icon: FiXCircle, className: 'bg-amber-50 text-amber-600' },
  DOCUMENT_DELETED: { label: 'Document Deleted', icon: FiTrash2, className: 'bg-rose-50 text-rose-600' },
  EMPLOYEE_CREATED: { label: 'Employee Created', icon: FiUserPlus, className: 'bg-emerald-50 text-emerald-600' },
  EMPLOYEE_UPDATED: { label: 'Employee Updated', icon: FiEdit2, className: 'bg-amber-50 text-amber-600' },
  EMPLOYEE_DELETED: { label: 'Employee Deleted', icon: FiUserX, className: 'bg-rose-50 text-rose-600' }
};

const getMeta = (action) => ACTION_META[action] || { label: action, icon: FiActivity, className: 'bg-slate-100 text-slate-600' };

const formatWhen = (iso) => {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleString();
};

const LogsPanel = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState('');
  const [search, setSearch] = useState('');

  const loadLogs = async () => {
    try {
      setLoading(true);
      const response = await api.get('/logs', { params: { action, search, limit: 100 } });
      setLogs(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action, search]);

  return (
    <div className="card p-0">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold text-slate-700">
          {loading ? 'Loading activity…' : `${logs.length} recent event${logs.length === 1 ? '' : 's'}`}
        </h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search activity"
              className="field-input w-full py-1.5 pl-8 text-sm sm:w-56"
            />
          </div>
          <select value={action} onChange={(event) => setAction(event.target.value)} className="field-input py-1.5 text-sm">
            <option value="">All Activity</option>
            {Object.entries(ACTION_META).map(([key, meta]) => (
              <option key={key} value={key}>{meta.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 p-6">
          {[...Array(5)].map((_, i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />)}
        </div>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <FiClock size={22} />
          </div>
          <p className="mt-4 text-sm font-medium text-slate-700">No activity yet</p>
          <p className="mt-1 text-sm text-slate-500">Logins, uploads, approvals, and employee changes will show up here.</p>
        </div>
      ) : (
        <ul className="max-h-[28rem] overflow-y-auto">
          {logs.map((log) => {
            const meta = getMeta(log.action);
            const Icon = meta.icon;
            return (
              <li key={log.id} className="flex items-start gap-3 border-b border-slate-50 px-6 py-3 last:border-0 hover:bg-slate-50/60">
                <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.className}`}>
                  <Icon size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-700">
                    <span className="font-medium text-slate-900">{log.actorName || 'Unknown'}</span>{' '}
                    <span className="text-slate-500">{meta.label.toLowerCase()}</span>
                    {log.targetName && <span className="text-slate-700"> — {log.targetName}</span>}
                  </p>
                  {log.details && <p className="mt-0.5 truncate text-xs text-slate-400">{log.details}</p>}
                </div>
                <span className="shrink-0 whitespace-nowrap text-xs text-slate-400">{formatWhen(log.createdAt)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default LogsPanel;

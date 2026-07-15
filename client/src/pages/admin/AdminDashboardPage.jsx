import { useEffect, useState } from 'react';
import api from '../../services/api';
import { FiUsers, FiFileText, FiClock, FiCheckCircle, FiXCircle, FiInbox, FiActivity, FiGrid } from 'react-icons/fi';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import FileTypeChip from '../../components/FileTypeChip';
import LogsPanel from '../../components/LogsPanel';

const stats = [
  { key: 'totalEmployees', label: 'Total Employees', icon: FiUsers, tone: 'brand' },
  { key: 'totalDocuments', label: 'Total Documents', icon: FiFileText, tone: 'slate' },
  { key: 'pendingDocuments', label: 'Pending Documents', icon: FiClock, tone: 'amber' },
  { key: 'approvedDocuments', label: 'Approved Documents', icon: FiCheckCircle, tone: 'emerald' },
  { key: 'rejectedDocuments', label: 'Rejected Documents', icon: FiXCircle, tone: 'rose' }
];

const tabs = [
  { key: 'overview', label: 'Overview', icon: FiGrid },
  { key: 'logs', label: 'Activity Logs', icon: FiActivity }
];

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    api.get('/dashboard/admin').then((response) => setData(response.data));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Here's what's happening across your organization today.</p>
      </div>

      <div className="flex gap-1 border-b border-slate-200">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              activeTab === key
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'logs' ? (
        <LogsPanel />
      ) : !data ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {[...Array(5)].map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />)}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {stats.map((stat) => (
              <StatCard key={stat.key} label={stat.label} value={data.totals[stat.key]} icon={stat.icon} tone={stat.tone} />
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card">
              <h2 className="text-sm font-semibold text-slate-700">Recent Uploaded Documents</h2>
              <div className="mt-4 space-y-2">
                {data.recentDocuments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400">
                    <FiInbox size={24} />
                    <p className="mt-2 text-sm">No documents uploaded yet</p>
                  </div>
                ) : (
                  data.recentDocuments.map((document) => (
                    <div key={document.id} className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-slate-50">
                      <FileTypeChip filename={document.filename} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-slate-800">{document.title}</p>
                        <p className="truncate text-xs text-slate-500">{document.ownerName || 'Unknown'} • {document.category}</p>
                      </div>
                      <StatusBadge status={document.status} />
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="card">
              <h2 className="text-sm font-semibold text-slate-700">Uploads by Employee</h2>
              <div className="mt-4 space-y-2">
                {data.uploadByEmployee.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400">
                    <FiUsers size={24} />
                    <p className="mt-2 text-sm">No employee activity yet</p>
                  </div>
                ) : (
                  data.uploadByEmployee.map((entry) => {
                    const max = Math.max(...data.uploadByEmployee.map((e) => e.value), 1);
                    return (
                      <div key={entry.label} className="rounded-lg px-3 py-2.5 hover:bg-slate-50">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-slate-700">{entry.label}</span>
                          <span className="text-slate-500">{entry.value}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${(entry.value / max) * 100}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;

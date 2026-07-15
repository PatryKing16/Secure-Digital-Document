import { useEffect, useState } from 'react';
import api from '../../services/api';
import { FiFileText, FiClock, FiCheckCircle, FiXCircle, FiInbox } from 'react-icons/fi';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import FileTypeChip from '../../components/FileTypeChip';

const EmployeeDashboardPage = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard/employee').then((response) => setData(response.data));
  }, []);

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />)}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">A quick look at your document activity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="My Documents" value={data.totals.myDocuments} icon={FiFileText} tone="brand" />
        <StatCard label="Pending" value={data.totals.pendingDocuments} icon={FiClock} tone="amber" />
        <StatCard label="Approved" value={data.totals.approvedDocuments} icon={FiCheckCircle} tone="emerald" />
        <StatCard label="Rejected" value={data.totals.rejectedDocuments} icon={FiXCircle} tone="rose" />
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700">Recent Uploads</h2>
        <div className="mt-4 space-y-2">
          {data.recentDocuments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400">
              <FiInbox size={24} />
              <p className="mt-2 text-sm">You haven't uploaded any documents yet</p>
            </div>
          ) : (
            data.recentDocuments.map((document) => (
              <div key={document.id} className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-slate-50">
                <FileTypeChip filename={document.filename} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-800">{document.title}</p>
                  <p className="truncate text-xs text-slate-500">{document.category}</p>
                </div>
                <StatusBadge status={document.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboardPage;

import { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { FiFileText, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import StatCard from '../../components/StatCard';

const STATUS_COLORS = {
  Pending: '#f59e0b',
  Approved: '#10b981',
  Rejected: '#f43f5e'
};

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-soft">
      {label && <p className="mb-1 font-medium text-slate-700">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} className="text-slate-600">
          <span className="font-semibold" style={{ color: entry.color || entry.fill }}>{entry.value}</span> {entry.name}
        </p>
      ))}
    </div>
  );
};

const ReportsPage = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard/admin').then((response) => setData(response.data));
  }, []);

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />)}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-80 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    );
  }

  const statusData = [
    { name: 'Pending', value: data.totals.pendingDocuments },
    { name: 'Approved', value: data.totals.approvedDocuments },
    { name: 'Rejected', value: data.totals.rejectedDocuments }
  ];

  const uploadData = data.uploadByEmployee.map((entry) => ({ name: entry.label, uploads: entry.value }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-500">A snapshot of document activity across the organization.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Uploads" value={data.totals.totalDocuments} icon={FiFileText} tone="brand" />
        <StatCard label="Pending" value={data.totals.pendingDocuments} icon={FiClock} tone="amber" />
        <StatCard label="Approved" value={data.totals.approvedDocuments} icon={FiCheckCircle} tone="emerald" />
        <StatCard label="Rejected" value={data.totals.rejectedDocuments} icon={FiXCircle} tone="rose" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="card lg:col-span-3">
          <h2 className="text-sm font-semibold text-slate-700">Uploads by Employee</h2>
          <p className="text-xs text-slate-400">Number of documents submitted per employee</p>
          <div className="mt-4 h-72">
            {uploadData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">No upload data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={uploadData} margin={{ top: 8, right: 8, left: -16, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f4" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="uploads" name="Uploads" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-700">Status Breakdown</h2>
          <p className="text-xs text-slate-400">Share of documents by review status</p>
          <div className="mt-4 h-72">
            {data.totals.totalDocuments === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">No documents yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={90} paddingAngle={3} cornerRadius={4}>
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    height={32}
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700">Summary</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
            <span className="text-sm text-slate-500">Total Uploads</span>
            <span className="text-sm font-semibold text-slate-800">{data.totals.totalDocuments}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
            <span className="text-sm text-slate-500">Pending</span>
            <span className="text-sm font-semibold text-amber-600">{data.totals.pendingDocuments}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
            <span className="text-sm text-slate-500">Approved</span>
            <span className="text-sm font-semibold text-emerald-600">{data.totals.approvedDocuments}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
            <span className="text-sm text-slate-500">Rejected</span>
            <span className="text-sm font-semibold text-rose-600">{data.totals.rejectedDocuments}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;

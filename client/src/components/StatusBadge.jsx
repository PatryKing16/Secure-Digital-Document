const statusStyles = {
  Pending: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
};

const dotStyles = {
  Pending: 'bg-amber-500',
  Approved: 'bg-emerald-500',
  Rejected: 'bg-rose-500'
};

const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status] || 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200'}`}>
    <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[status] || 'bg-slate-400'}`} />
    {status}
  </span>
);

export default StatusBadge;

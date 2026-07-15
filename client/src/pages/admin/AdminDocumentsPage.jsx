import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { FiSearch, FiDownload, FiCheck, FiX, FiTrash2, FiFileText } from 'react-icons/fi';
import StatusBadge from '../../components/StatusBadge';
import FileTypeChip from '../../components/FileTypeChip';
import { getFileUrl } from '../../utils/file';

const AdminDocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [filters, setFilters] = useState({ status: '', category: '', employeeId: '', search: '' });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [docsResponse, employeesResponse] = await Promise.all([
        api.get('/documents', { params: filters }),
        api.get('/employees')
      ]);
      setDocuments(docsResponse.data);
      setEmployees(employeesResponse.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.category, filters.employeeId, filters.search]);

  const handleStatusChange = async (documentId, status) => {
    try {
      setBusyId(documentId);
      await api.put(`/documents/${documentId}/${status.toLowerCase()}`);
      toast.success(`Document ${status.toLowerCase()}d`);
      loadData();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (documentId) => {
    if (!window.confirm('Delete this document? This cannot be undone.')) return;
    setBusyId(documentId);
    await api.delete(`/documents/${documentId}`);
    toast.success('Document deleted');
    loadData();
    setBusyId(null);
  };

  const hasActiveFilters = useMemo(
    () => Boolean(filters.status || filters.category || filters.employeeId || filters.search),
    [filters]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Documents</h1>
        <p className="mt-1 text-sm text-slate-500">Review, approve, and manage every document uploaded across the organization.</p>
      </div>

      <div className="card">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-1">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              value={filters.search}
              onChange={(event) => setFilters({ ...filters, search: event.target.value })}
              placeholder="Search documents"
              className="field-input pl-9"
            />
          </div>
          <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} className="field-input">
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <input value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })} placeholder="Category" className="field-input" />
          <select value={filters.employeeId} onChange={(event) => setFilters({ ...filters, employeeId: event.target.value })} className="field-input">
            <option value="">All Employees</option>
            {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}
          </select>
        </div>
      </div>

      <div className="card p-0">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-700">
            {loading ? 'Loading documents…' : `${documents.length} document${documents.length === 1 ? '' : 's'}`}
          </h2>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <FiFileText size={22} />
            </div>
            <p className="mt-4 text-sm font-medium text-slate-700">No documents found</p>
            <p className="mt-1 text-sm text-slate-500">{hasActiveFilters ? 'Try adjusting your filters.' : 'Uploaded documents will appear here.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                  <th className="px-6 py-3">Document</th>
                  <th className="py-3">Category</th>
                  <th className="py-3">Employee</th>
                  <th className="py-3">Version</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Upload Date</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((document) => (
                  <tr key={document.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <FileTypeChip filename={document.filename} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-800">{document.title}</p>
                          {document.description && <p className="truncate text-xs text-slate-400">{document.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-slate-600">{document.category}</td>
                    <td className="py-3 text-slate-600">{document.ownerName}</td>
                    <td className="py-3 text-slate-600">v{document.currentVersion}</td>
                    <td className="py-3"><StatusBadge status={document.status} /></td>
                    <td className="py-3 text-slate-500">{new Date(document.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <a
                          href={getFileUrl(document.filepath)}
                          download
                          className="btn-danger-ghost text-brand-600 hover:bg-brand-50"
                          title="Download document"
                        >
                          <FiDownload size={14} /> Download
                        </a>
                        <button
                          disabled={busyId === document.id}
                          onClick={() => handleStatusChange(document.id, 'approve')}
                          className="btn-danger-ghost text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
                          title="Approve"
                        >
                          <FiCheck size={14} />
                        </button>
                        <button
                          disabled={busyId === document.id}
                          onClick={() => handleStatusChange(document.id, 'reject')}
                          className="btn-danger-ghost text-amber-600 hover:bg-amber-50 disabled:opacity-50"
                          title="Reject"
                        >
                          <FiX size={14} />
                        </button>
                        <button
                          disabled={busyId === document.id}
                          onClick={() => handleDelete(document.id)}
                          className="btn-danger-ghost disabled:opacity-50"
                          title="Delete"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDocumentsPage;

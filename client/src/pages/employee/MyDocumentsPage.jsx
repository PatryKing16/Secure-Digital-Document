import { useEffect, useState } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { FiSearch, FiDownload, FiTrash2, FiFileText } from 'react-icons/fi';
import StatusBadge from '../../components/StatusBadge';
import FileTypeChip from '../../components/FileTypeChip';
import { getFileUrl } from '../../utils/file';

const MyDocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [filters, setFilters] = useState({ status: '', category: '', search: '' });
  const [loading, setLoading] = useState(true);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/documents', { params: filters });
      setDocuments(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.category, filters.search]);

  const handleDelete = async (documentId) => {
    if (!window.confirm('Delete this document?')) return;
    await api.delete(`/documents/${documentId}`);
    toast.success('Document deleted');
    loadDocuments();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">My Documents</h1>
        <p className="mt-1 text-sm text-slate-500">Track the status of everything you've uploaded.</p>
      </div>

      <div className="card">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Search" className="field-input pl-9" />
          </div>
          <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} className="field-input">
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <input value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })} placeholder="Category" className="field-input" />
        </div>
      </div>

      <div className="card p-0">
        {loading ? (
          <div className="space-y-3 p-6">
            {[...Array(3)].map((_, i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <FiFileText size={22} />
            </div>
            <p className="mt-4 text-sm font-medium text-slate-700">No documents found</p>
            <p className="mt-1 text-sm text-slate-500">Upload a document to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                  <th className="px-6 py-3">Document</th>
                  <th className="py-3">Category</th>
                  <th className="py-3">Version</th>
                  <th className="py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((document) => (
                  <tr key={document.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <FileTypeChip filename={document.filename} />
                        <p className="truncate font-medium text-slate-800">{document.title}</p>
                      </div>
                    </td>
                    <td className="py-3 text-slate-600">{document.category}</td>
                    <td className="py-3 text-slate-600">v{document.currentVersion}</td>
                    <td className="py-3"><StatusBadge status={document.status} /></td>
                    <td className="px-6 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <a href={getFileUrl(document.filepath)} download className="btn-danger-ghost text-brand-600 hover:bg-brand-50" title="Download">
                          <FiDownload size={14} /> Download
                        </a>
                        <button onClick={() => handleDelete(document.id)} className="btn-danger-ghost" title="Delete">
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

export default MyDocumentsPage;

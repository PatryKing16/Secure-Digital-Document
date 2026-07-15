import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { FiSearch, FiEdit2, FiTrash2, FiUsers, FiX } from 'react-icons/fi';

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, reset, setValue } = useForm();

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const response = await api.get('/employees', { params: { search } });
      setEmployees(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const onSubmit = async (data) => {
    try {
      if (editingId) {
        await api.put(`/employees/${editingId}`, data);
        toast.success('Employee updated');
      } else {
        await api.post('/employees', data);
        toast.success('Employee created');
      }
      reset();
      setEditingId(null);
      loadEmployees();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (employee) => {
    setEditingId(employee.id);
    setValue('name', employee.name);
    setValue('email', employee.email);
    setValue('department', employee.department);
    setValue('phone', employee.phone);
    setValue('password', '');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    await api.delete(`/employees/${id}`);
    toast.success('Employee deleted');
    loadEmployees();
  };

  const initials = (name = '') => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Employees</h1>
        <p className="mt-1 text-sm text-slate-500">Create, edit, and manage employee accounts.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-0">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
            <h3 className="text-sm font-semibold text-slate-700">
              {loading ? 'Loading…' : `${employees.length} employee${employees.length === 1 ? '' : 's'}`}
            </h3>
            <div className="relative w-56">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employees" className="field-input py-1.5 pl-8 text-sm" />
            </div>
          </div>
          {loading ? (
            <div className="space-y-3 p-6">
              {[...Array(3)].map((_, i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />)}
            </div>
          ) : employees.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <FiUsers size={22} />
              </div>
              <p className="mt-4 text-sm font-medium text-slate-700">No employees found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    <th className="px-6 py-3">Name</th>
                    <th className="py-3">Department</th>
                    <th className="py-3">Phone</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                            {initials(employee.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-800">{employee.name}</p>
                            <p className="truncate text-xs text-slate-400">{employee.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-slate-600">{employee.department}</td>
                      <td className="py-3 text-slate-600">{employee.phone}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => handleEdit(employee)} className="btn-danger-ghost text-brand-600 hover:bg-brand-50" title="Edit">
                            <FiEdit2 size={14} />
                          </button>
                          <button onClick={() => handleDelete(employee.id)} className="btn-danger-ghost" title="Delete">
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

        <div className="card">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700">{editingId ? 'Edit Employee' : 'Create Employee'}</h3>
            {editingId && (
              <button
                type="button"
                onClick={() => { reset(); setEditingId(null); }}
                className="flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-600"
              >
                <FiX size={12} /> Cancel edit
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3">
            <input {...register('name', { required: true })} placeholder="Full name" className="field-input" />
            <input {...register('email', { required: true })} placeholder="Email" className="field-input" />
            <input {...register('password', { required: !editingId })} placeholder={editingId ? 'New password (optional)' : 'Password'} type="password" className="field-input" />
            <input {...register('department', { required: true })} placeholder="Department" className="field-input" />
            <input {...register('phone', { required: true })} placeholder="Phone" className="field-input" />
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary flex-1">{editingId ? 'Save Changes' : 'Create Employee'}</button>
              {editingId && (
                <button type="button" onClick={() => { reset(); setEditingId(null); }} className="btn-secondary">Cancel</button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmployeesPage;

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { FiUploadCloud } from 'react-icons/fi';

const UploadDocumentPage = () => {
  const [submitting, setSubmitting] = useState(false);
  const [fileName, setFileName] = useState('');
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('category', data.category);
      formData.append('file', data.file[0]);
      await api.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Document uploaded successfully');
      reset();
      setFileName('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fileRegister = register('file', { required: true });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Upload Document</h1>
        <p className="mt-1 text-sm text-slate-500">Submit a new document for review and approval.</p>
      </div>
      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Title</label>
            <input {...register('title', { required: true })} placeholder="e.g. Q3 Expense Report" className="field-input" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
            <textarea {...register('description')} placeholder="Optional description" className="field-input" rows="4" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
            <input {...register('category', { required: true })} placeholder="e.g. Finance, HR, Legal" className="field-input" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">File</label>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center transition hover:border-brand-300 hover:bg-brand-50/40">
              <FiUploadCloud className="text-slate-400" size={28} />
              <span className="text-sm font-medium text-slate-600">{fileName || 'Click to choose a file'}</span>
              <span className="text-xs text-slate-400">pdf, doc, docx, xls, xlsx, ppt, pptx, jpg, jpeg, png — max 20 MB</span>
              <input
                {...fileRegister}
                type="file"
                className="hidden"
                onChange={(event) => {
                  fileRegister.onChange(event);
                  setFileName(event.target.files?.[0]?.name || '');
                }}
              />
            </label>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Uploading…' : 'Upload Document'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadDocumentPage;

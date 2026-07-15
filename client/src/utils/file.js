export const FILE_BASE_URL = 'http://localhost:5000';

export const getFileUrl = (filepath) => `${FILE_BASE_URL}${filepath}`;

export const getFileExtension = (filenameOrPath = '') => {
  const clean = filenameOrPath.split('?')[0];
  const parts = clean.split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : '';
};

const extensionStyles = {
  pdf: { label: 'PDF', className: 'bg-rose-50 text-rose-600' },
  doc: { label: 'DOC', className: 'bg-blue-50 text-blue-600' },
  docx: { label: 'DOC', className: 'bg-blue-50 text-blue-600' },
  xls: { label: 'XLS', className: 'bg-emerald-50 text-emerald-600' },
  xlsx: { label: 'XLS', className: 'bg-emerald-50 text-emerald-600' },
  ppt: { label: 'PPT', className: 'bg-orange-50 text-orange-600' },
  pptx: { label: 'PPT', className: 'bg-orange-50 text-orange-600' },
  jpg: { label: 'IMG', className: 'bg-purple-50 text-purple-600' },
  jpeg: { label: 'IMG', className: 'bg-purple-50 text-purple-600' },
  png: { label: 'IMG', className: 'bg-purple-50 text-purple-600' }
};

export const getFileTypeMeta = (filenameOrPath = '') => {
  const ext = getFileExtension(filenameOrPath);
  return extensionStyles[ext] || { label: ext ? ext.toUpperCase().slice(0, 4) : 'FILE', className: 'bg-slate-100 text-slate-600' };
};

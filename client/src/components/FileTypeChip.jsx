import { getFileTypeMeta } from '../utils/file';

const FileTypeChip = ({ filename }) => {
  const meta = getFileTypeMeta(filename);
  return (
    <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${meta.className}`}>
      {meta.label}
    </span>
  );
};

export default FileTypeChip;

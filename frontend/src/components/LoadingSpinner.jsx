import { Loader2 } from 'lucide-react';

const SIZES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

const LoadingSpinner = ({ size = 'md', label }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
      <Loader2 className={`animate-spin text-indigo-600 ${SIZES[size] || SIZES.md}`} />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
};

export default LoadingSpinner;

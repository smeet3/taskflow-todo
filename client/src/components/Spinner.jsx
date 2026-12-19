export default function Spinner({ size = 'md', label = 'Loading...' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-9 w-9 border-[3px]',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3" role="status">
      <div
        className={`${sizes[size] || sizes.md} animate-spin rounded-full border-slate-200 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400`}
      />
      {label && <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>}
    </div>
  );
}

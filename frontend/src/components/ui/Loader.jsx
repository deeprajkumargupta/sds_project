export const Loader = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
    <p className="text-sm text-slate-500">{text}</p>
  </div>
);

export const FullPageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <Loader text="Loading College Event Hub..." />
  </div>
);

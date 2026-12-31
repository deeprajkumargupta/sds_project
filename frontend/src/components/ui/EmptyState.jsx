import { Inbox } from 'lucide-react';

export const EmptyState = ({ icon: Icon = Inbox, title, description, action }) => (
  <div className="card flex flex-col items-center justify-center text-center py-14 px-6">
    <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    {description && <p className="mt-1 text-sm text-slate-500 max-w-sm">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

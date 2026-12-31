import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { eventService } from '../services/eventService';
import { useToast } from '../../../context/ToastContext';
import { getErrorMessage } from '../../../utils/format';
import { Loader } from '../../../components/ui/Loader';

export const AdminCategoriesPage = () => {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '', color: '#4f46e5' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await eventService.getCategories();
      setCategories(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await eventService.createCategory(form);
      toast.success('Category added');
      setForm({ name: '', description: '', color: '#4f46e5' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await eventService.deleteCategory(id);
      toast.success('Category deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader text="Loading categories..." />;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Event Categories</h1>
        <p className="text-sm text-slate-500">Organize events into color-coded categories</p>
      </div>

      <form onSubmit={handleCreate} className="card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Name *</label>
          <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Robotics" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
          <input className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description..." />
        </div>
        <div className="flex items-center gap-2">
          <input type="color" className="h-9 w-12 rounded border border-slate-300 cursor-pointer" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
          <button type="submit" className="btn-primary flex-1">
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <div key={cat._id} className="card p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: cat.color || '#4f46e5' }} />
              <div>
                <p className="font-semibold text-slate-900">{cat.name}</p>
                {cat.description && <p className="text-xs text-slate-500">{cat.description}</p>}
              </div>
            </div>
            <button onClick={() => handleDelete(cat._id)} className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

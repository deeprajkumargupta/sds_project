import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Calendar, Users, Ticket, CheckCircle2, Award, TrendingUp } from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import { Loader } from '../../../components/ui/Loader';

const PIE_COLORS = ['#4f46e5', '#0284c7', '#7c3aed', '#db2777', '#059669', '#d97706'];

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService
      .getDashboard()
      .then(({ data: res }) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading analytics dashboard..." />;
  if (!data) return null;

  const { summary, charts } = data;
  const kpis = [
    { label: 'Total Events', value: summary.totalEvents, icon: Calendar, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Published Events', value: summary.publishedEvents, icon: TrendingUp, color: 'text-sky-600 bg-sky-50' },
    { label: 'Total Registrations', value: summary.totalRegistrations, icon: Ticket, color: 'text-violet-600 bg-violet-50' },
    { label: 'Total Students', value: summary.totalStudents, icon: Users, color: 'text-amber-600 bg-amber-50' },
    { label: 'Total Attendance', value: summary.totalAttendance, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Published Certificates', value: summary.publishedCertificates, icon: Award, color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Analytics Dashboard</h1>
        <p className="text-sm text-slate-500">Live overview of events, registrations, attendance, and certificates</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Registrations vs Attendance per Event</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.registrationsByEvent}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="registered" name="Registered" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="attended" name="Attended" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Category Distribution</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.categoryDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {charts.categoryDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={entry.color || PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Attendance Overview */}
      <div className="card p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Overall Attendance Breakdown</h2>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.attendanceOverview} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#4f46e5" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

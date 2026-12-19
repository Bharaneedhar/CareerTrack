import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Send,
  CalendarCheck,
  Award,
  XCircle,
  Plus,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import apiClient, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import JobModal from '../components/JobModal';
import JobDetailModal from '../components/JobDetailModal';

const STATUS_COLORS = {
  Applied: '#3b82f6',
  Interview: '#8b5cf6',
  Selected: '#10b981',
  Rejected: '#f43f5e',
};

const DashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState({
    total: 0,
    applied: 0,
    interview: 0,
    selected: 0,
    rejected: 0,
  });
  const [byJobType, setByJobType] = useState({ Remote: 0, Hybrid: 0, 'On-site': 0 });
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await apiClient.get('/jobs/stats');
      setStats(data.stats);
      setByJobType(data.byJobType || { Remote: 0, Hybrid: 0, 'On-site': 0 });
      setRecentJobs(data.recentJobs || []);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load dashboard statistics'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleSaveJob = async (form) => {
    setSaving(true);
    try {
      if (editingJob) {
        await apiClient.put(`/jobs/${editingJob._id}`, form);
        showToast('Application updated successfully', 'success');
      } else {
        await apiClient.post('/jobs', form);
        showToast('Application added successfully', 'success');
      }
      setModalOpen(false);
      setEditingJob(null);
      await fetchStats();
    } finally {
      setSaving(false);
    }
  };

  const chartData = [
    { name: 'Applied', count: stats.applied },
    { name: 'Interview', count: stats.interview },
    { name: 'Selected', count: stats.selected },
    { name: 'Rejected', count: stats.rejected },
  ];

  const interviewRate =
    stats.total > 0 ? Math.round(((stats.interview + stats.selected) / stats.total) * 100) : 0;

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here is an overview of your job search progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingJob(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Application
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Applications"
          value={stats.total}
          icon={Briefcase}
          accentClass="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Applied"
          value={stats.applied}
          icon={Send}
          accentClass="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Interviews"
          value={stats.interview}
          icon={CalendarCheck}
          accentClass="bg-violet-50 text-violet-600"
          subtitle={`${interviewRate}% conversion`}
        />
        <StatCard
          title="Selected"
          value={stats.selected}
          icon={Award}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon={XCircle}
          accentClass="bg-rose-50 text-rose-600"
        />
      </div>

      {/* Charts & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Application Status Breakdown
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribution across pipeline stages
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Work Mode Mix</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Applications by work arrangement
            </p>

            <div className="mt-6 space-y-4">
              {Object.entries(byJobType).map(([type, count]) => {
                const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={type} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">{type}</span>
                      <span className="text-slate-500">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-slate-50 p-4 border border-slate-100">
            <p className="text-xs font-medium text-slate-500">Pipeline Tip</p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Follow up with recruiters 5–7 days after applying to boost interview conversion.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
            <p className="text-xs text-slate-500 mt-0.5">Your latest 5 tracked roles</p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {recentJobs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No job applications yet"
              description="Add your first application to start seeing pipeline insights here."
              actionLabel="Add Application"
              onAction={() => {
                setEditingJob(null);
                setModalOpen(true);
              }}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3 hidden sm:table-cell">Type</th>
                  <th className="px-6 py-3 hidden md:table-cell">Applied</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentJobs.map((job) => (
                  <tr
                    key={job._id}
                    onClick={() => setSelectedJob(job)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900">{job.companyName}</td>
                    <td className="px-6 py-4 text-slate-700">{job.jobTitle}</td>
                    <td className="px-6 py-4 text-slate-500 hidden sm:table-cell">{job.jobType}</td>
                    <td className="px-6 py-4 text-slate-500 hidden md:table-cell">
                      {new Date(job.applicationDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={job.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <JobModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingJob(null);
        }}
        onSave={handleSaveJob}
        initialJob={editingJob}
        saving={saving}
      />

      <JobDetailModal
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onEdit={(job) => {
          setEditingJob(job);
          setModalOpen(true);
        }}
      />
    </div>
  );
};

export default DashboardPage;

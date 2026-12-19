import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Eye, ArrowUpDown } from 'lucide-react';
import apiClient, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import JobModal from '../components/JobModal';
import JobDetailModal from '../components/JobDetailModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';

const STATUS_OPTIONS = ['All', 'Applied', 'Interview', 'Selected', 'Rejected'];
const EDITABLE_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

const JobsPage = () => {
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [saving, setSaving] = useState(false);

  const [viewingJob, setViewingJob] = useState(null);
  const [deletingJob, setDeletingJob] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort: sortOrder };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'All') params.status = statusFilter;

      const { data } = await apiClient.get('/jobs', { params });
      setJobs(data.jobs || []);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load job applications'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sortOrder, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchJobs]);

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
      await fetchJobs();
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (jobId, newStatus) => {
    try {
      const { data } = await apiClient.put(`/jobs/${jobId}`, { status: newStatus });
      setJobs((prev) => prev.map((j) => (j._id === jobId ? data.job : j)));
      showToast(`Status updated to ${newStatus}`, 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update status'), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingJob) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/jobs/${deletingJob._id}`);
      showToast('Application deleted', 'success');
      setDeletingJob(null);
      await fetchJobs();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete application'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Job Applications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Search, filter, and manage every role you have applied to.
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

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by company or job title..."
            className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Statuses' : s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowUpDown className="h-4 w-4 text-slate-400" />
            {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
          </button>
        </div>
      </div>

      {/* Table / Empty / Loading */}
      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200/80 bg-white">
          <LoadingSpinner size="lg" label="Loading applications..." />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          title={search || statusFilter !== 'All' ? 'No matching applications' : 'No applications yet'}
          description={
            search || statusFilter !== 'All'
              ? 'Try adjusting your search query or status filter.'
              : 'Add your first job application to begin tracking your progress.'
          }
          actionLabel={search || statusFilter !== 'All' ? undefined : 'Add Application'}
          onAction={
            search || statusFilter !== 'All'
              ? undefined
              : () => {
                  setEditingJob(null);
                  setModalOpen(true);
                }
          }
        />
      ) : (
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3.5">Company & Role</th>
                  <th className="px-6 py-3.5 hidden md:table-cell">Location & Type</th>
                  <th className="px-6 py-3.5 hidden sm:table-cell">Applied Date</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setViewingJob(job)}
                        className="text-left group"
                      >
                        <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {job.jobTitle}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{job.companyName}</p>
                      </button>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell text-slate-600">
                      <p>{job.location || '—'}</p>
                      <p className="text-xs text-slate-400">{job.jobType}</p>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell text-slate-600">
                      {new Date(job.applicationDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={job.status} />
                        <select
                          value={job.status}
                          onChange={(e) => handleQuickStatusChange(job._id, e.target.value)}
                          aria-label={`Change status for ${job.jobTitle}`}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 hover:border-slate-300 focus:border-indigo-500 focus:outline-none"
                        >
                          {EDITABLE_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingJob(job)}
                          title="View details"
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingJob(job);
                            setModalOpen(true);
                          }}
                          title="Edit application"
                          className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingJob(job)}
                          title="Delete application"
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
        job={viewingJob}
        onClose={() => setViewingJob(null)}
        onEdit={(job) => {
          setEditingJob(job);
          setModalOpen(true);
        }}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingJob)}
        onClose={() => setDeletingJob(null)}
        onConfirm={handleConfirmDelete}
        job={deletingJob}
        loading={deleting}
      />
    </div>
  );
};

export default JobsPage;

import { X, MapPin, Calendar, ExternalLink, User, Mail, Briefcase, Pencil } from 'lucide-react';
import StatusBadge from './StatusBadge';

const JobDetailModal = ({ job, onClose, onEdit }) => {
  if (!job) return null;

  const formattedDate = job.applicationDate
    ? new Date(job.applicationDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'N/A';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-semibold text-slate-900">{job.jobTitle}</h2>
              <StatusBadge status={job.status} />
            </div>
            <p className="text-sm font-medium text-indigo-600 mt-1">{job.companyName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 border border-slate-100 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{job.location || 'Not specified'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Briefcase className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{job.jobType}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{formattedDate}</span>
            </div>
          </div>

          {(job.recruiterName || job.recruiterEmail || job.jobUrl) && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Links & Recruiter Contact
              </h3>
              <div className="flex flex-wrap gap-4 text-sm text-slate-700">
                {job.recruiterName && (
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4 text-slate-400" />
                    {job.recruiterName}
                  </span>
                )}
                {job.recruiterEmail && (
                  <a
                    href={`mailto:${job.recruiterEmail}`}
                    className="inline-flex items-center gap-1.5 text-indigo-600 hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    {job.recruiterEmail}
                  </a>
                )}
                {job.jobUrl && (
                  <a
                    href={job.jobUrl.startsWith('http') ? job.jobUrl : `https://${job.jobUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-indigo-600 hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View Job Posting
                  </a>
                )}
              </div>
            </div>
          )}

          {job.description && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Job Description
              </h3>
              <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 rounded-xl p-4 border border-slate-100">
                {job.description}
              </p>
            </div>
          )}

          {job.notes && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Notes
              </h3>
              <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-indigo-50/40 rounded-xl p-4 border border-indigo-100">
                {job.notes}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 bg-slate-50/60">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(job);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Pencil className="h-4 w-4" />
            Edit Application
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobDetailModal;

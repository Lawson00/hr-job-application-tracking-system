import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dbService } from '../lib/dbService';
import { Job } from '../types';
import { 
  Briefcase, 
  MapPin, 
  Building2, 
  Calendar, 
  Plus, 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw,
  Eye,
  AlertCircle
} from 'lucide-react';

export default function HrJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dbService.getJobs(); // fetch all jobs
      setJobs(data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError('Unable to load job vacancies.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCloseJob = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to close this job opportunity? Candidates will no longer be able to submit applications.')) {
      return;
    }

    try {
      setLoading(true);
      const success = await dbService.closeJob(jobId);
      if (success) {
        await loadData(); // refresh
      } else {
        alert('Could not update job status. Please try again.');
      }
    } catch (err) {
      console.error('Error closing job:', err);
      alert('Error closing job.');
    } finally {
      setLoading(false);
    }
  };

  const getCalculatedStatus = (job: Job) => {
    if (job.status === 'CLOSED') {
      return {
        label: 'CLOSED',
        colorClass: 'bg-rose-50 text-rose-700 border-rose-200',
        icon: <XCircle className="w-3 h-3 text-rose-500" />
      };
    }

    if (job.expires_at) {
      const isExpired = new Date(job.expires_at).getTime() < Date.now();
      if (isExpired) {
        return {
          label: 'EXPIRED',
          colorClass: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: <Clock className="w-3 h-3 text-amber-500" />
        };
      }
    }

    return {
      label: 'ACTIVE',
      colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <CheckCircle className="w-3 h-3 text-emerald-500" />
    };
  };

  return (
    <div id="hr-jobs-page" className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950">
      {/* Top Navigation Bar */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-black text-sm tracking-tight font-display">RT</div>
          <span className="font-extrabold text-xl tracking-tight text-slate-800 font-display">
            RecruitTrack <span className="text-blue-600 font-medium text-sm">v1.0</span>
          </span>
        </div>
        <nav className="flex gap-6 h-16">
          <Link 
            to="/" 
            className="text-slate-500 hover:text-blue-600 font-medium text-xs md:text-sm border-b-2 border-transparent hover:border-blue-600 h-16 flex items-center transition-colors tracking-tight"
          >
            Portal Home
          </Link>
          <Link 
            to="/hr" 
            className="text-slate-500 hover:text-blue-600 font-medium text-xs md:text-sm border-b-2 border-transparent hover:border-blue-600 h-16 flex items-center transition-colors tracking-tight"
          >
            Dashboard
          </Link>
          <Link 
            to="/hr/pipeline" 
            className="text-slate-500 hover:text-blue-600 font-medium text-xs md:text-sm border-b-2 border-transparent hover:border-blue-600 h-16 flex items-center transition-colors tracking-tight"
          >
            Recruitment Pipeline
          </Link>
          <Link 
            to="/hr/jobs" 
            className="text-blue-600 font-semibold text-xs md:text-sm border-b-2 border-blue-600 h-16 flex items-center tracking-tight"
          >
            Jobs
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-800 font-display">Admin User</p>
            <p className="text-[10px] text-slate-400 font-mono">HR Department</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-slate-200 border border-slate-350"></div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow p-4 sm:p-8 flex flex-col gap-6 max-w-6xl w-full mx-auto">
        {/* Row 1: Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Briefcase className="w-5 h-5 text-blue-600" />
              <h2 className="text-2xl font-black text-slate-850 tracking-tight font-display">Job Vacancies Management</h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Create, publish, review and close corporate job listings to candidate gateways.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 bg-white rounded-lg transition-colors cursor-pointer shrink-0 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/hr/jobs/create"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-xs shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Job
            </Link>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Jobs List table */}
        {loading && jobs.length === 0 ? (
          <div className="flex-grow flex flex-col justify-center items-center py-20 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 text-xs font-semibold">Consolidating job listings...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-slate-850 font-display">No Job Postings Found</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 leading-relaxed">
              There are currently no job listings recorded in the database. Publish a new job vacancy opportunity to accept candidate applications!
            </p>
            <Link
              to="/hr/jobs/create"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-lg hover:bg-blue-700 transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              Create Job Listing
            </Link>
          </div>
        ) : (
          <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/75 border-b border-slate-150 text-slate-400 text-[10px] font-extrabold tracking-wider uppercase font-mono">
                    <th className="px-6 py-4">Job Info</th>
                    <th className="px-6 py-4">Department</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Application Deadline</th>
                    <th className="px-6 py-4">Calculated Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {jobs.map(job => {
                    const { label, colorClass, icon } = getCalculatedStatus(job);
                    const formattedDeadline = job.expires_at 
                      ? new Date(job.expires_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                      : 'No Deadline';
                    
                    const isClosedOrExpired = label === 'CLOSED' || label === 'EXPIRED';

                    return (
                      <tr key={job.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-extrabold text-slate-850 font-display text-sm">{job.title}</div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {job.id.substring(0, 8)}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1 font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[10px] uppercase font-mono">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            {job.department}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-500">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {job.location}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-300" />
                            {formattedDeadline}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${colorClass} font-mono`}>
                            {icon}
                            {label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/jobs/${job.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                              title="Preview posting on candidate facing portal"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View Page
                            </Link>
                            {!isClosedOrExpired && (
                              <button
                                onClick={() => handleCloseJob(job.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                title="Close applications immediately"
                              >
                                Close vacancy
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-150 flex items-center justify-between text-xs text-slate-400 font-medium">
              <span>Showing {jobs.length} total vacancies.</span>
              <span>Calculate statuses are resolved live against the local sandbox environment.</span>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="h-14 bg-white border-t border-slate-200 flex items-center justify-between px-8 text-xs text-slate-400 flex-shrink-0">
        <span>&copy; 2026 RecruitTrack System. University Semester Demonstration Sandbox.</span>
        <span className="font-mono text-[10px]">Connected as HR Recruiter</span>
      </footer>
    </div>
  );
}

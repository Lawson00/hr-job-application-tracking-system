import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dbService } from '../lib/dbService';
import { Application } from '../types';
import { 
  GitPullRequest, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Briefcase, 
  Calendar, 
  ArrowRight,
  User
} from 'lucide-react';

export default function RecruitmentPipelinePage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dbService.getApplications();
      setApplications(data);
    } catch (err) {
      console.error('Error fetching applications for pipeline:', err);
      setError('Unable to load recruitment pipeline applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter applications by state
  const pendingApps = applications.filter(a => a.status === 'PENDING');
  const shortlistedApps = applications.filter(a => a.status === 'SHORTLISTED');
  const rejectedApps = applications.filter(a => a.status === 'REJECTED');

  const handleCardClick = (id: string) => {
    navigate(`/hr/applications/${id}`);
  };

  const renderColumnHeader = (title: string, count: number, icon: React.ReactNode, borderColor: string, textColor: string) => (
    <div className={`flex items-center justify-between pb-3 border-b-2 ${borderColor} mb-4`}>
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="font-extrabold text-sm text-slate-800 font-display tracking-tight uppercase">
          {title}
        </h3>
      </div>
      <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-full ${textColor} bg-slate-100 border border-slate-200`}>
        {count}
      </span>
    </div>
  );

  return (
    <div id="hr-pipeline-page" className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950">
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
            className="text-blue-600 font-semibold text-xs md:text-sm border-b-2 border-blue-600 h-16 flex items-center tracking-tight"
          >
            Recruitment Pipeline
          </Link>
          <Link 
            to="/hr/jobs" 
            className="text-slate-500 hover:text-blue-600 font-medium text-xs md:text-sm border-b-2 border-transparent hover:border-blue-600 h-16 flex items-center transition-colors tracking-tight"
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
              <GitPullRequest className="w-5 h-5 text-blue-600" />
              <h2 className="text-2xl font-black text-slate-850 tracking-tight font-display">Recruitment Pipeline Board</h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              A comprehensive Kanban visualization of applicant dossiers across the standard BPMN workflow gateways.
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 bg-white rounded-lg transition-colors cursor-pointer shrink-0 shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync Pipeline
          </button>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Kanban Board Columns Grid */}
        {loading && applications.length === 0 ? (
          <div className="flex-grow flex flex-col justify-center items-center py-20 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 text-xs font-semibold">Consolidating recruitment stages...</p>
          </div>
        ) : (
          <section className="flex flex-col md:flex-row gap-6 items-stretch overflow-x-auto pb-6">
            {/* Column 1: PENDING */}
            <div className="flex-1 bg-slate-100/60 border border-slate-200 rounded-xl p-4 min-w-[280px]">
              {renderColumnHeader(
                'PENDING', 
                pendingApps.length, 
                <Clock className="w-4 h-4 text-amber-500" />, 
                'border-amber-300', 
                'text-amber-700'
              )}
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {pendingApps.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg bg-white/40">
                    No applications pending.
                  </div>
                ) : (
                  pendingApps.map(app => (
                    <div
                      key={app.id}
                      onClick={() => handleCardClick(app.id)}
                      className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-xs font-black text-slate-800 group-hover:text-blue-600 transition-colors font-display line-clamp-1">
                          {app.full_name}
                        </h4>
                        <span className="text-[9px] font-mono font-semibold text-slate-400">
                          {app.id.substring(0, 8)}
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-slate-600 line-clamp-1 mb-3 flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {app.job?.title || 'Job Opening'}
                      </p>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-slate-300" />
                          {app.created_at ? new Date(app.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Today'}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-blue-600 opacity-0 group-hover:opacity-100 transition-all font-bold">
                          Review
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Column 2: SHORTLISTED */}
            <div className="flex-1 bg-slate-100/60 border border-slate-200 rounded-xl p-4 min-w-[280px]">
              {renderColumnHeader(
                'SHORTLISTED', 
                shortlistedApps.length, 
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />, 
                'border-emerald-300', 
                'text-emerald-700'
              )}
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {shortlistedApps.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg bg-white/40">
                    No candidates shortlisted.
                  </div>
                ) : (
                  shortlistedApps.map(app => (
                    <div
                      key={app.id}
                      onClick={() => handleCardClick(app.id)}
                      className="bg-white p-4 rounded-xl border border-slate-200 hover:border-emerald-400 shadow-xs hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-xs font-black text-slate-800 group-hover:text-emerald-600 transition-colors font-display line-clamp-1">
                          {app.full_name}
                        </h4>
                        <span className="text-[9px] font-mono font-semibold text-slate-400">
                          {app.id.substring(0, 8)}
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-slate-600 line-clamp-1 mb-3 flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {app.job?.title || 'Job Opening'}
                      </p>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-slate-300" />
                          {app.created_at ? new Date(app.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Today'}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-emerald-600 opacity-0 group-hover:opacity-100 transition-all font-bold">
                          Review
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Column 3: REJECTED */}
            <div className="flex-1 bg-slate-100/60 border border-slate-200 rounded-xl p-4 min-w-[280px]">
              {renderColumnHeader(
                'REJECTED', 
                rejectedApps.length, 
                <XCircle className="w-4 h-4 text-rose-500" />, 
                'border-rose-300', 
                'text-rose-700'
              )}
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {rejectedApps.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg bg-white/40">
                    No applications rejected.
                  </div>
                ) : (
                  rejectedApps.map(app => (
                    <div
                      key={app.id}
                      onClick={() => handleCardClick(app.id)}
                      className="bg-white p-4 rounded-xl border border-slate-200 hover:border-rose-400 shadow-xs hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-xs font-black text-slate-800 group-hover:text-rose-600 transition-colors font-display line-clamp-1">
                          {app.full_name}
                        </h4>
                        <span className="text-[9px] font-mono font-semibold text-slate-400">
                          {app.id.substring(0, 8)}
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-slate-600 line-clamp-1 mb-3 flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {app.job?.title || 'Job Opening'}
                      </p>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-slate-300" />
                          {app.created_at ? new Date(app.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Today'}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-rose-600 opacity-0 group-hover:opacity-100 transition-all font-bold">
                          Review
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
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

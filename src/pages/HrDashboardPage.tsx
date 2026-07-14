import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../lib/dbService';
import { Application, ApplicationStatus } from '../types';
import StatusBadge from '../components/StatusBadge';
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Eye, 
  ExternalLink, 
  Filter, 
  RefreshCw,
  FolderOpen
} from 'lucide-react';

export default function HrDashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'ALL' | ApplicationStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dbService.getApplications();
      setApplications(data);
    } catch (err) {
      setError('Unable to load candidate applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute stats
  const totalApps = applications.length;
  const pendingApps = applications.filter(a => a.status === 'PENDING').length;
  const shortlistedApps = applications.filter(a => a.status === 'SHORTLISTED').length;
  const rejectedApps = applications.filter(a => a.status === 'REJECTED').length;

  // Filter application list
  const filteredApps = applications.filter(app => {
    const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      app.full_name.toLowerCase().includes(searchLower) ||
      app.email.toLowerCase().includes(searchLower) ||
      (app.job?.title || '').toLowerCase().includes(searchLower);
    return matchesStatus && matchesSearch;
  });

  return (
    <div id="hr-dashboard-page" className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950">
      {/* Top Navigation Bar from Geometric Balance Theme */}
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
            className="text-blue-600 font-semibold text-xs md:text-sm border-b-2 border-blue-600 h-16 flex items-center tracking-tight"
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
        {/* Row 1: Header Titles */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight font-display">Recruitment Dashboard</h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">Evaluate, shortlist, and manage candidate workflows in real-time.</p>
          </div>

          <button
            id="refresh-dashboard-btn"
            onClick={loadData}
            disabled={loading}
            className="self-start sm:self-center inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 bg-white rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Records
          </button>
        </div>

        {/* Row 2: KPI Metrics Cards with bottom progress lines */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div id="stat-card-total" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1 font-display">Total Applications</p>
            <h2 className="text-3xl font-extrabold text-slate-800 font-mono">{totalApps}</h2>
            <div className="mt-3 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full w-full"></div>
            </div>
          </div>
          
          <div id="stat-card-pending" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-amber-600 text-xs font-bold uppercase tracking-wider mb-1 font-display">Pending Review</p>
            <h2 className="text-3xl font-extrabold text-slate-800 font-mono">{pendingApps}</h2>
            <div className="mt-3 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="bg-amber-400 h-full" style={{ width: `${totalApps > 0 ? (pendingApps / totalApps) * 100 : 0}%` }}></div>
            </div>
          </div>
          
          <div id="stat-card-shortlisted" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-emerald-600 text-xs font-bold uppercase tracking-wider mb-1 font-display">Shortlisted</p>
            <h2 className="text-3xl font-extrabold text-slate-800 font-mono">{shortlistedApps}</h2>
            <div className="mt-3 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full" style={{ width: `${totalApps > 0 ? (shortlistedApps / totalApps) * 100 : 0}%` }}></div>
            </div>
          </div>
          
          <div id="stat-card-rejected" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-rose-600 text-xs font-bold uppercase tracking-wider mb-1 font-display">Rejected</p>
            <h2 className="text-3xl font-extrabold text-slate-800 font-mono">{rejectedApps}</h2>
            <div className="mt-3 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="bg-rose-500 h-full" style={{ width: `${totalApps > 0 ? (rejectedApps / totalApps) * 100 : 0}%` }}></div>
            </div>
          </div>
        </section>

        {/* Row 3: Filter & List Control Section */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
            <h3 className="font-bold text-slate-800 font-display">Recent Job Applications</h3>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              {/* Search */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="hr-search-input"
                  type="text"
                  placeholder="Search candidate or role..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-200 hover:border-slate-300 focus:border-blue-500 rounded-md bg-white outline-hidden font-medium transition-colors"
                />
              </div>

              {/* Status Select Filter tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {(['ALL', 'PENDING', 'SHORTLISTED', 'REJECTED'] as const).map(tab => (
                  <button
                    key={tab}
                    id={`filter-tab-${tab.toLowerCase()}`}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-tight transition-all shrink-0 cursor-pointer ${
                      statusFilter === tab
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    {tab === 'ALL' ? 'All Roles' : tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Table Container */}
          {loading ? (
            <div className="p-12 text-center">
              <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-slate-500 text-xs font-semibold">Updating candidate spreadsheets...</p>
            </div>
          ) : error ? (
            <div className="p-12 text-center text-rose-600 font-medium text-xs">
              <XCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
              {error}
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="p-16 text-center text-slate-400">
              <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-bold text-slate-700 text-sm mb-1 font-display">No candidate files located</p>
              <p className="text-xs text-slate-500 font-medium">There are no files aligning with your filtering parameter.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table id="applications-table" className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-white border-b border-slate-200">
                  <tr className="text-[11px] uppercase tracking-widest text-slate-400 font-bold font-display">
                    <th className="px-6 py-4">Candidate Name</th>
                    <th className="px-6 py-4">Job Position</th>
                    <th className="px-6 py-4">Experience</th>
                    <th className="px-6 py-4">Date Applied</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-slate-100">
                  {filteredApps.map(app => {
                    const formattedDate = app.created_at
                      ? new Date(app.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })
                      : 'N/A';

                    return (
                      <tr 
                        key={app.id} 
                        id={`app-row-${app.id}`}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        {/* Name */}
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-800">{app.full_name}</div>
                          <div className="text-xs text-slate-400 font-mono">{app.email}</div>
                        </td>

                        {/* Applied Job */}
                        <td className="px-6 py-4 font-semibold text-slate-700">
                          {app.job?.title || 'Unknown Role'}
                        </td>

                        {/* Experience */}
                        <td className="px-6 py-4 text-slate-600 font-medium">
                          {app.experience} Years
                        </td>

                        {/* Date */}
                        <td className="px-6 py-4 text-slate-500 font-medium font-mono text-xs">
                          {formattedDate}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <StatusBadge status={app.status} />
                        </td>

                        {/* Action Review Button */}
                        <td className="px-6 py-4 text-right">
                          <Link
                            id={`review-btn-${app.id}`}
                            to={`/hr/applications/${app.id}`}
                            className="px-4 py-1.5 text-xs font-bold text-blue-600 border border-blue-100 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                          >
                            Review
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Simple Footer info inside HR Dashboard */}
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-400 font-medium">
            <p>Showing {filteredApps.length} of {totalApps} applications</p>
            <div className="flex gap-1">
              <button className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50" disabled>&larr;</button>
              <button className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 bg-white font-bold text-blue-600">1</button>
              <button className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 bg-white hover:bg-slate-50" disabled>&rarr;</button>
            </div>
          </div>
        </section>
      </main>

      {/* Workflow Tracking Footer from Geometric Balance Theme */}
      <footer className="h-16 bg-slate-900 border-t border-slate-800 flex items-center justify-between px-8 text-white flex-shrink-0 w-full mt-12">
        <div className="flex items-center gap-8 overflow-x-auto py-2 no-scrollbar">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 font-display shrink-0">Workflow Tracking</p>
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400 font-display">Open Positions</span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400 font-display">Spec Details</span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400 font-display">Form Submitted</span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-500/20"></div>
            <span className="text-xs font-semibold text-slate-100 font-display">HR Review Gate</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 hidden md:block shrink-0 font-mono">Academic Project 2026 &bull; BPMN System</p>
      </footer>
    </div>
  );
}

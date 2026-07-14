import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../lib/dbService';
import { isSupabaseConfigured } from '../lib/supabase';
import { Application } from '../types';
import StatusBadge from '../components/StatusBadge';
import ApplicationTimeline from '../components/ApplicationTimeline';
import CommunicationDialog from '../components/CommunicationDialog';
import { Briefcase, Calendar, Mail, Phone, ShieldAlert, ChevronRight, MessageSquare, ExternalLink, ArrowRight } from 'lucide-react';

export default function ApplicationTrackingPage() {
  const [email, setEmail] = useState('');
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Track open communication dialogs by Application ID
  const [activeChatAppId, setActiveChatAppId] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading) return;

    try {
      setLoading(true);
      setError(null);
      const results = await dbService.getApplicationsByEmail(email.trim());
      setApplications(results);
      setSearched(true);
    } catch (err) {
      console.error('Error tracking applications:', err);
      setError('An error occurred while fetching your tracking records. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="application-tracking-page" className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950">
      {/* Top Navigation Bar */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-black text-sm tracking-tight font-display">TL</div>
          <span className="font-extrabold text-lg tracking-tight text-slate-800 font-display">
            TalentLink <span className="text-blue-600 font-medium text-xs">v1.0</span>
          </span>
        </div>
        <nav className="flex gap-6 h-16">
          <Link 
            to="/" 
            className="text-slate-500 hover:text-blue-600 font-medium text-xs md:text-sm border-b-2 border-transparent hover:border-blue-600 h-16 flex items-center transition-colors tracking-tight"
          >
            Job Opportunities
          </Link>
          <Link 
            to="/track" 
            className="text-blue-600 font-semibold text-xs md:text-sm border-b-2 border-blue-600 h-16 flex items-center tracking-tight"
          >
            Track Application
          </Link>
          <Link 
            id="nav-to-hr-from-track" 
            to="/hr" 
            className="text-slate-500 hover:text-blue-600 font-medium text-xs md:text-sm border-b-2 border-transparent hover:border-blue-600 h-16 flex items-center transition-colors tracking-tight"
          >
            HR Dashboard
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-800 font-display">Guest Applicant</p>
            <p className="text-[10px] text-slate-400 font-mono">Candidate Mode</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs uppercase font-mono">
            G
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow p-4 sm:p-8 flex flex-col gap-6 max-w-4xl w-full mx-auto">
        {/* Page title header */}
        <section className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight font-display mb-2">
            Application Tracking Portal
          </h2>
          <p className="text-slate-500 text-xs md:text-sm leading-relaxed font-medium mb-6">
            Enter the email address used during your job application process to instantly verify your application status, view review timelines, and communicate with HR managers.
          </p>

          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3 max-w-lg">
            <div className="relative flex-grow">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-blue-500 rounded-lg outline-hidden focus:bg-white font-medium transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !email}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-xs shrink-0 cursor-pointer disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Searching...
                </>
              ) : (
                <>
                  Track Application
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Academic Prototype Notice */}
          <div className="mt-6 flex items-start gap-2 p-3.5 rounded-lg bg-amber-50/50 border border-amber-200/60 text-amber-800 text-[10px] leading-relaxed font-medium">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold block">Security & Prototype Notice</span>
              This public email-only application tracking is engineered strictly as a university demonstration prototype. A secure production recruitment deployment would utilize robust multi-factor user authentication (OAuth 2.0 / OpenID Connect) or a cryptographically secure tracking token dispatched exclusively to the applicant's inbox.
            </div>
          </div>
        </section>

        {/* Results Stream */}
        {searched && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="font-bold text-slate-800 text-xs font-display uppercase tracking-wider">
                Matching Dossiers ({applications.length})
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Searched for: {email}</span>
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs font-semibold">
                {error}
              </div>
            )}

            {applications.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
                <ShieldAlert className="w-10 h-10 text-slate-350 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-slate-850 font-display">No Applications Found</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
                  We could not find any submitted applications associated with the email <strong className="text-slate-600">"{email}"</strong>. Please verify your email spelling or apply for open vacancies.
                </p>
                <Link
                  to="/"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  View current open vacancies <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {applications.map(app => (
                  <div key={app.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    {/* Upper Header info */}
                    <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[9px] text-slate-400 font-mono tracking-wider uppercase block">
                          Application Dossier ID: {app.id}
                        </span>
                        <h4 className="text-md font-black text-slate-900 tracking-tight font-display">
                          {app.job?.title || 'Unknown Vacancy'}
                        </h4>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                            {app.job?.department || 'Operations'} &bull; {app.job?.location || 'Remote'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            Applied: {app.created_at ? new Date(app.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-start md:self-center">
                        <div className="text-right hidden sm:block">
                          <span className="text-[10px] text-slate-400 block font-mono">Dossier Status</span>
                          <span className="text-xs font-bold text-slate-700 block font-display">{app.status}</span>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>
                    </div>

                    {/* Middle: Candidate details, CV reference, and Timeline */}
                    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
                      {/* Candidate Bio snippet */}
                      <div className="lg:col-span-2 space-y-4">
                        <div className="space-y-1.5">
                          <h5 className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-mono">Applicant Profile</h5>
                          <p className="text-sm font-extrabold text-slate-850">{app.full_name}</p>
                          <div className="space-y-1 text-xs text-slate-500 font-medium">
                            <p className="flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              {app.email}
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-slate-400" />
                              {app.phone}
                            </p>
                          </div>
                        </div>

                        {app.cv_path && (
                          <div className="p-3.5 rounded-lg border border-slate-150 bg-slate-50 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">Attached CV / Resume</p>
                              <p className="text-xs font-bold text-slate-800 truncate">Candidate_CV.pdf</p>
                            </div>
                            <a
                              href={app.cv_path}
                              target="_blank"
                              referrerPolicy="no-referrer"
                              className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-600 hover:text-blue-700 font-mono shrink-0 cursor-pointer"
                            >
                              View
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}

                        <div className="pt-2">
                          <button
                            onClick={() => setActiveChatAppId(activeChatAppId === app.id ? null : app.id)}
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors shadow-xs cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                            {activeChatAppId === app.id ? 'Close Messages' : 'View Messages & Chat'}
                          </button>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-200/80 pt-6 lg:pt-0 lg:pl-6">
                        <h5 className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-mono mb-4">Application History Timeline</h5>
                        <ApplicationTimeline applicationId={app.id} />
                      </div>
                    </div>

                    {/* Chat overlay dialogue (expandable) */}
                    {activeChatAppId === app.id && (
                      <div className="border-t border-slate-150 bg-slate-100/50 p-4 flex justify-center">
                        <CommunicationDialog
                          applicationId={app.id}
                          candidateName={app.full_name}
                          candidateEmail={app.email}
                          senderType="CANDIDATE"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="h-14 bg-white border-t border-slate-200 flex items-center justify-between px-8 text-xs text-slate-400 flex-shrink-0">
        <span>&copy; 2026 TalentLink HR. Academic Demonstration sandbox environment.</span>
        <span className="font-mono text-[10px]">Database Status: Connected</span>
      </footer>
    </div>
  );
}

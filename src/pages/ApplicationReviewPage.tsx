import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { dbService } from '../lib/dbService';
import { Application, ApplicationStatus } from '../types';
import StatusBadge from '../components/StatusBadge';
import ApplicationTimeline from '../components/ApplicationTimeline';
import CommunicationDialog from '../components/CommunicationDialog';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  GraduationCap, 
  Briefcase, 
  Award, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Clock,
  ExternalLink,
  MessageSquare
} from 'lucide-react';

export default function ApplicationReviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Status updating states
  const [updatingStatus, setUpdatingStatus] = useState<ApplicationStatus | null>(null);
  const [confirmStatus, setConfirmStatus] = useState<ApplicationStatus | null>(null);
  const [successNotification, setSuccessNotification] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    async function loadApplication() {
      if (!id) return;
      try {
        setLoading(true);
        const data = await dbService.getApplicationById(id);
        if (data) {
          setApplication(data);
        } else {
          setError('Candidate file could not be located.');
        }
      } catch (err) {
        setError('Error retrieving application data.');
      } finally {
        setLoading(false);
      }
    }
    loadApplication();
  }, [id]);

  const handleDecision = async (status: ApplicationStatus) => {
    if (!application) return;
    try {
      setUpdatingStatus(status);
      const success = await dbService.updateApplicationStatus(application.id, status);
      if (success) {
        // Update local state instantly
        setApplication(prev => prev ? { ...prev, status } : null);
        setSuccessNotification(`The application status has been updated to ${status}!`);
        setConfirmStatus(null);
        // Clear notification after 4 seconds
        setTimeout(() => setSuccessNotification(null), 4000);
      } else {
        throw new Error('Database update rejected.');
      }
    } catch (err) {
      alert('Failed to save your recruitment decision. Please try again.');
    } finally {
      setUpdatingStatus(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col justify-center items-center py-12">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 text-sm font-medium">Retrieving candidate dossiers...</p>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12 px-4 flex flex-col items-center justify-center">
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs max-w-md w-full text-center">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-slate-900 font-bold text-lg mb-2">Record Restricted</h3>
          <p className="text-slate-500 text-sm mb-6">{error || 'This application might have been purged.'}</p>
          <Link
            id="back-to-dashboard-error"
            to="/hr"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white font-semibold text-xs rounded-lg hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to HR Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = application.created_at
    ? new Date(application.created_at).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : 'N/A';

  // Check if decision has already been committed in this BPMN flow
  const isDecisionMade = application.status !== 'PENDING';

  return (
    <div id={`app-review-page-${application.id}`} className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950">
      {/* Top sticky admin review bar from Geometric Balance Theme */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-2">
          <Link
            id="back-to-hr-dashboard"
            to="/hr"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Applications
          </Link>
        </div>
        <div className="text-right flex items-center gap-2">
          <span className="text-[10px] text-slate-400 font-mono">Dossier Review</span>
          <StatusBadge status={application.status} />
        </div>
      </header>

      <main className="flex-grow p-4 sm:p-8 flex flex-col gap-6 max-w-4xl w-full mx-auto">
        {/* Success Banner */}
        {successNotification && (
          <div className="mb-2 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-3 animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-xs font-semibold">{successNotification}</div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Dossier Header Info */}
          <div className="bg-slate-900 text-white px-6 py-8 md:p-10 border-b border-slate-850">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block mb-1 font-mono">Active Candidate Profile</span>
                <h2 className="text-2xl md:text-3xl font-black tracking-tight font-display">{application.full_name}</h2>
                <p className="text-slate-400 text-xs font-mono mt-1">Application Reference: {application.id}</p>
              </div>
              <div className="sm:text-right shrink-0">
                <span className="text-[10px] text-slate-400 font-mono block">Applied Position</span>
                <span className="text-sm font-extrabold text-blue-400 block mt-0.5 font-display">{application.job?.title || 'Unknown Position'}</span>
                <span className="text-[10px] text-slate-500 font-medium block mt-1 font-mono">{application.job?.department} · {application.job?.location}</span>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-10">
            {/* GRID OF DETAILS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 pb-8 border-b border-slate-150">
              {/* Left Column: Contact Data */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-1.5 font-display">
                  <User className="w-4 h-4 text-slate-400" />
                  Contact Credentials
                </h3>
                <div className="space-y-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-bold">Email Address</span>
                    <a href={`mailto:${application.email}`} className="text-blue-600 hover:underline font-mono block mt-1">
                      {application.email}
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">Phone Contact</span>
                    <a href={`tel:${application.phone}`} className="text-slate-700 hover:text-blue-600 font-medium block mt-1">
                      {application.phone}
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">Submission Date Timestamp</span>
                    <span className="text-slate-600 font-medium block mt-1">
                      {formattedDate}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <button
                      onClick={() => setShowChat(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-100 rounded-lg text-xs font-bold transition-all cursor-pointer"
                      title="Send message to candidate"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Candidate Messages & chat
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Qualifications */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-1.5 font-display">
                  <GraduationCap className="w-4 h-4 text-slate-400" />
                  Academic & Professional
                </h3>
                <div className="space-y-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-bold">Academic Qualification</span>
                    <span className="text-slate-800 font-bold block mt-1">
                      {application.qualification}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">Professional Tenure</span>
                    <span className="text-slate-800 font-bold block mt-1 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      {application.experience} Years of experience
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">Expertise & Skills</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {application.skills.split(',').map((skill, index) => (
                        <span 
                          key={index} 
                          className="bg-slate-150 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md border border-slate-200"
                        >
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-slate-400 block font-bold mb-1.5">CV / Resume Document</span>
                    {application.cv_path ? (
                      <a 
                        href={application.cv_path} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border border-slate-250 hover:border-blue-400 hover:bg-blue-50/20 text-slate-700 hover:text-blue-700 font-bold rounded-lg transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-500" />
                        Download CV Resume
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">No CV document uploaded.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* COVER LETTER SECTION */}
            <div className="mb-10">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-1.5 font-display">
                <FileText className="w-4 h-4 text-slate-400" />
                Cover Letter Statement
              </h3>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-xs text-slate-600 leading-relaxed whitespace-pre-line font-medium shadow-xs">
                {application.cover_letter}
              </div>
            </div>

            {/* BPMN WORKFLOW ACTION GATEWAY DECISION BOX */}
            <div className="mt-8 border-t border-slate-150 pt-8">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 font-display">
                BPMN Gateway: Qualification Evaluator Decision
              </h3>

              {/* If a decision is already committed, lock interactions */}
              {isDecisionMade ? (
                <div className="p-4 rounded-xl border border-slate-250 bg-slate-100 text-xs flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-700 font-display">Decision Outcome Locked</p>
                    <p className="text-slate-500 mt-0.5 leading-relaxed font-medium">
                      This application file has already completed the BPMN cycle and is flagged as <span className="font-bold uppercase text-slate-700">{application.status}</span>. Under our semester parameters, further edits are closed.
                    </p>
                  </div>
                </div>
              ) : (
                /* Interactive decision tree */
                <div className="space-y-4">
                  {confirmStatus ? (
                    /* Confirmation Dialog */
                    <div className="p-5 rounded-xl border border-blue-200 bg-blue-50/50 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-4.5 h-4.5 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-blue-900 font-display">
                            Confirm Decision: {confirmStatus === 'SHORTLISTED' ? 'Shortlist Candidate?' : 'Reject Application?'}
                          </p>
                          <p className="text-blue-700/90 mt-0.5 leading-relaxed font-medium">
                            {confirmStatus === 'SHORTLISTED' 
                              ? 'Are you sure you want to SHORTLIST this candidate? This will update their file status, completing this recruitment BPMN loop.'
                              : 'Are you sure you want to REJECT this application? The system will permanently flag this file as rejected, ending the candidate assessment cycle.'
                            }
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          id="confirm-cancel-btn"
                          onClick={() => setConfirmStatus(null)}
                          className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 rounded-lg cursor-pointer text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          id="confirm-submit-btn"
                          disabled={updatingStatus !== null}
                          onClick={() => handleDecision(confirmStatus)}
                          className={`px-4 py-1.5 text-white font-extrabold rounded-lg cursor-pointer text-xs ${
                            confirmStatus === 'SHORTLISTED' 
                              ? 'bg-emerald-600 hover:bg-emerald-700 shadow-xs' 
                              : 'bg-rose-600 hover:bg-rose-700 shadow-xs'
                          }`}
                        >
                          {updatingStatus ? 'Updating...' : 'Yes, Confirm'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Initial Decision Buttons */
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <button
                        id="action-reject-btn"
                        onClick={() => setConfirmStatus('REJECTED')}
                        className="w-full sm:w-1/2 inline-flex items-center justify-center gap-2 px-5 py-3 border border-rose-200 hover:border-rose-300 text-rose-700 bg-rose-50/20 hover:bg-rose-50/70 font-bold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        <XCircle className="w-4.5 h-4.5" />
                        Reject Application
                      </button>
                      
                      <button
                        id="action-shortlist-btn"
                        onClick={() => setConfirmStatus('SHORTLISTED')}
                        className="w-full sm:w-1/2 inline-flex items-center justify-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
                      >
                        <CheckCircle2 className="w-4.5 h-4.5" />
                        Shortlist Candidate
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Workflow Timeline Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 md:p-8">
          <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-6 font-display uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4.5 h-4.5 text-slate-400" />
            Recruitment Process Lifecycle & Audit Log
          </h3>
          <ApplicationTimeline applicationId={application.id} />
        </div>
      </main>

      {/* Messaging / Communication Modal Dialog */}
      {showChat && (
        <CommunicationDialog
          applicationId={application.id}
          candidateEmail={application.email}
          candidateName={application.full_name}
          senderType="HR"
          onClose={() => setShowChat(false)}
        />
      )}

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

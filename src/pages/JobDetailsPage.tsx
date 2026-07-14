import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { dbService } from '../lib/dbService';
import { Job } from '../types';
import { MapPin, Building2, Calendar, ArrowLeft, ArrowRight, ShieldCheck, CheckCircle, XCircle } from 'lucide-react';

export default function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadJob() {
      if (!id) return;
      try {
        setLoading(true);
        const data = await dbService.getJobById(id);
        if (data) {
          setJob(data);
        } else {
          setError('The requested job vacancy could not be found.');
        }
      } catch (err) {
        setError('Error retrieving job vacancy detail. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadJob();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col justify-center items-center py-12">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 text-sm font-medium">Retrieving vacancy description...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12 px-4 flex flex-col items-center justify-center">
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs max-w-md w-full text-center">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-slate-900 font-bold text-lg mb-2">Job Vacancy Not Found</h3>
          <p className="text-slate-500 text-sm mb-6">{error || 'This job might have been closed or removed by HR.'}</p>
          <Link
            id="back-from-error"
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white font-semibold text-xs rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Job Board
          </Link>
        </div>
      </div>
    );
  }

  // Handle requirement split by newline
  const requirementsList = job.requirements
    ? job.requirements.split('\n').filter(line => line.trim().length > 0)
    : [];

  return (
    <div id={`job-details-page-${job.id}`} className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950">
      {/* Navigation Header from Geometric Balance Theme */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-2">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Job Board
          </Link>
        </div>
        <div className="text-center font-bold text-sm text-slate-800 font-display">
          {job.title}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">Job Spec</span>
        </div>
      </header>

      <main className="flex-grow p-4 sm:p-8 flex flex-col gap-6 max-w-4xl w-full mx-auto">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Header Cover Banner */}
          <div className="bg-slate-900 px-6 py-10 md:p-12 text-white">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2.5 py-1 rounded-md">
                <Building2 className="w-3.5 h-3.5" />
                {job.department}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-white/10 text-slate-200 px-2.5 py-1 rounded-md">
                <MapPin className="w-3.5 h-3.5" />
                {job.location}
              </span>
              {job.expires_at && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-md">
                  <Calendar className="w-3.5 h-3.5" />
                  Deadline: {new Date(job.expires_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
            </div>
            
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-2 font-display">
              {job.title}
            </h2>
            <p className="text-slate-400 text-xs font-mono">ID: {job.id}</p>
          </div>

          {/* Job Details Content */}
          <div className="p-6 md:p-10">
            {/* SECTION 1: DESCRIPTION */}
            <div className="mb-10">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 font-display uppercase tracking-wider">
                Position Summary & Role Overview
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line font-medium">
                {job.description}
              </p>
            </div>

            {/* SECTION 2: REQUIREMENTS */}
            <div className="mb-12">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 font-display uppercase tracking-wider">
                Candidate Requirements & Core Competencies
              </h3>
              {requirementsList.length > 0 ? (
                <ul className="space-y-3">
                  {requirementsList.map((requirement, index) => (
                    <li key={index} className="flex items-start gap-2.5 text-sm text-slate-600 font-medium">
                      <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate-400 text-sm italic font-medium">No custom requirements listed.</p>
              )}
            </div>

            {/* Action Footer Callout */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              {(() => {
                const isClosed = job.status === 'CLOSED';
                const isExpired = job.expires_at ? new Date(job.expires_at).getTime() < Date.now() : false;
                const isClosedOrExpired = isClosed || isExpired;

                if (isClosedOrExpired) {
                  return (
                    <>
                      <div>
                        <h4 className="text-rose-700 font-bold text-sm font-display flex items-center gap-1.5">
                          <XCircle className="w-4 h-4 text-rose-500" />
                          Applications Closed
                        </h4>
                        <p className="text-xs text-slate-500 font-medium mt-1">
                          {isClosed 
                            ? 'This job vacancy has been manually closed by corporate HR and is no longer accepting submissions.' 
                            : 'The application deadline for this career opening has expired.'}
                        </p>
                      </div>
                      <div className="px-6 py-3 bg-slate-200 text-slate-400 font-bold text-xs md:text-sm rounded-lg cursor-not-allowed select-none shrink-0 border border-slate-300">
                        Applications Closed
                      </div>
                    </>
                  );
                }

                return (
                  <>
                    <div>
                      <h4 className="text-slate-900 font-bold text-sm font-display">Ready to shape your future?</h4>
                      <p className="text-xs text-slate-500 font-medium mt-1">Complete our simple candidate assessment form to initialize your recruitment file.</p>
                    </div>
                    <Link
                      id="apply-job-link-btn"
                      to={`/apply/${job.id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs md:text-sm rounded-lg shadow-sm hover:shadow-md transition-all text-center shrink-0"
                    >
                      Apply for Job
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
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
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-500/20"></div>
            <span className="text-xs font-semibold text-slate-100 font-display">Spec Details</span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400">Form Submitted</span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400">HR Review Gate</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 hidden md:block shrink-0 font-mono">Academic Project 2026 &bull; BPMN System</p>
      </footer>
    </div>
  );
}

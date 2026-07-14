import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { dbService } from "../lib/dbService";
import { isSupabaseConfigured } from "../lib/supabase";
import { Job } from "../types";
import JobCard from "../components/JobCard";
import {
  Briefcase,
  ChevronRight,
  UserCog,
  Database,
  Sparkles,
} from "lucide-react";

export default function JobVacanciesPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadJobs() {
      try {
        setLoading(true);
        const data = await dbService.getJobs(true);
        setJobs(data);
      } catch (err) {
        setError("Failed to load job vacancies. Please try again later.");
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, []);

  return (
    <div
      id="job-vacancies-page"
      className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950"
    >
      {/* Top Navigation Bar from Geometric Balance Theme */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-black text-sm tracking-tight font-display">
            TL
          </div>
          <span className="font-extrabold text-lg tracking-tight text-slate-800 font-display">
            TalentLink{" "}
            <span className="text-blue-600 font-medium text-xs">v1.0</span>
          </span>
        </div>
        <nav className="flex gap-6 h-16">
          <Link
            to="/"
            className="text-blue-600 font-semibold text-xs md:text-sm border-b-2 border-blue-600 h-16 flex items-center tracking-tight"
          >
            Job Opportunities
          </Link>
          <Link
            to="/track"
            className="text-slate-500 hover:text-blue-600 font-medium text-xs md:text-sm border-b-2 border-transparent hover:border-blue-600 h-16 flex items-center transition-colors tracking-tight"
          >
            Track Application
          </Link>
          <Link
            id="nav-to-hr"
            to="/hr"
            className="text-slate-500 hover:text-blue-600 font-medium text-xs md:text-sm border-b-2 border-transparent hover:border-blue-600 h-16 flex items-center transition-colors tracking-tight"
          >
            HR Dashboard
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-800 font-display">
              Guest Applicant
            </p>
            <p className="text-[10px] text-slate-400 font-mono">
              Candidate Mode
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs uppercase font-mono">
            G
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow p-4 sm:p-8 flex flex-col gap-6 max-w-6xl w-full mx-auto">
        {/* Hero Announcement Section */}
        <section className="bg-white rounded-xl border border-slate-200 p-8 md:p-12 shadow-sm text-center">
          <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight font-display mb-4">
            Find Your Next Career Milestone
          </h2>
          <p className="text-slate-500 text-sm md:text-base max-w-2xl mx-auto leading-relaxed font-medium">
            Explore our open roles below and apply today. Our specialized
            recruitment team reviews every single application to match your
            skills with the perfect position.
          </p>

          {/* Educational Project Notice */}
          <div className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-600 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            Enterprise Resource Planning Semester Project
          </div>
        </section>

        {/* Supabase Status Helper Banner */}
        {!isSupabaseConfigured && (
          <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 flex items-center gap-2 mb-1">
                <Database className="w-4 h-4" />
                Local Demo Database Active
              </h4>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                The application is running with a local browser-based database
                sandbox loaded with your sample vacancies. You can fully test
                the candidate-to-HR workflow immediately! To connect your real
                Supabase account, simply configure the keys in your{" "}
                <code>.env</code> file.
              </p>
            </div>
            <span className="inline-flex shrink-0 self-start sm:self-center px-2.5 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100">
              Mock Seeding Active
            </span>
          </div>
        )}

        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h3 className="font-bold text-slate-800 font-display">
              Available Vacancies
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Showing all current active openings
            </p>
          </div>
          <span className="text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-lg font-mono">
            {jobs.length} Positions
          </span>
        </div>

        {/* Loading Indicator */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm animate-pulse"
              >
                <div className="h-4 bg-slate-200 rounded w-1/4 mb-4"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2 mb-6"></div>
                <div className="h-20 bg-slate-100 rounded mb-4"></div>
                <div className="h-10 bg-slate-200 rounded w-1/3 ml-auto"></div>
              </div>
            ))}
          </div>
        )}

        {/* Error Handling */}
        {error && !loading && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center max-w-lg mx-auto shadow-sm">
            <h4 className="font-bold text-slate-800 font-display text-base mb-2">
              Database Connection Refused
            </h4>
            <p className="text-xs text-slate-500 font-medium mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && jobs.length === 0 && (
          <div className="text-center py-16 bg-white border border-slate-200 rounded-xl max-w-md mx-auto px-6 shadow-sm">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h4 className="text-slate-800 font-bold text-lg mb-1 font-display">
              No vacancies available
            </h4>
            <p className="text-slate-500 text-xs font-medium mb-6">
              Check back later or configure your database schema using the
              Supabase script provided.
            </p>
          </div>
        )}

        {/* Jobs Grid */}
        {!loading && !error && jobs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>

      {/* Workflow Tracking Footer from Geometric Balance Theme */}
      <footer className="h-16 bg-slate-900 border-t border-slate-800 flex items-center justify-between px-8 text-white flex-shrink-0 w-full mt-12">
        <div className="flex items-center gap-8 overflow-x-auto py-2 no-scrollbar">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 font-display shrink-0">
            Workflow Tracking
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-500/20"></div>
            <span className="text-xs font-semibold text-slate-100 font-display">
              Open Positions
            </span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400">
              Spec Details
            </span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400">
              Form Submitted
            </span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400">
              HR Review Gate
            </span>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 hidden md:block shrink-0 font-mono">
          Academic Project 2026 &bull; BPMN System
        </p>
      </footer>
    </div>
  );
}

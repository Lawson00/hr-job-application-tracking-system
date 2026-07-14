import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dbService } from '../lib/dbService';
import { 
  ArrowLeft, 
  Briefcase, 
  Building2, 
  MapPin, 
  Calendar, 
  FileText, 
  ListChecks, 
  AlertTriangle, 
  CheckCircle2,
  Plus
} from 'lucide-react';

export default function HrCreateJobPage() {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [deadline, setDeadline] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setValidationErrors([]);
    setSuccessMsg(null);
    const errors: string[] = [];

    // Validations
    if (!title.trim()) errors.push('Job Title is required.');
    if (!department.trim()) errors.push('Department name is required.');
    if (!location.trim()) errors.push('Job Location details are required (e.g. Remote, Chicago, IL).');
    if (!description.trim() || description.trim().length < 50) {
      errors.push('Job Description must be at least 50 characters long to provide sufficient detail.');
    }
    if (!requirements.trim() || requirements.trim().split('\n').filter(r => r.trim()).length < 2) {
      errors.push('Job Requirements are required. Please input at least 2 requirements (one per line).');
    }
    if (!deadline) {
      errors.push('Application Deadline is required.');
    } else {
      const deadlineDate = new Date(deadline);
      if (isNaN(deadlineDate.getTime())) {
        errors.push('Please enter a valid Application Deadline date.');
      } else if (deadlineDate.getTime() < Date.now() - 86400000) {
        // Allow same day, but warn or prevent past days
        errors.push('The Application Deadline cannot be in the past.');
      }
    }

    if (errors.length > 0) {
      setValidationErrors(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setLoading(true);
      // Construct the job record
      // Ensure expires_at is structured as a full ISO string
      const expiresAtISO = new Date(`${deadline}T23:59:59Z`).toISOString();
      
      const newJob = await dbService.createJob({
        title: title.trim(),
        department: department.trim(),
        location: location.trim(),
        description: description.trim(),
        requirements: requirements.trim(),
        expires_at: expiresAtISO
      });

      if (newJob) {
        setSuccessMsg('Corporate Job Opportunity published successfully!');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // Redirect to jobs manager after a brief pause
        setTimeout(() => {
          navigate('/hr/jobs');
        }, 1500);
      } else {
        throw new Error('Database insertion rejected the new job dossier.');
      }
    } catch (err) {
      console.error('Error creating job:', err);
      setValidationErrors(['Failed to register the job listing in the database. Please try again.']);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="hr-create-job-page" className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950">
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
      <main className="flex-grow p-4 sm:p-8 flex flex-col gap-6 max-w-3xl w-full mx-auto">
        {/* Back Link */}
        <div>
          <Link
            to="/hr/jobs"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Jobs Manager
          </Link>
        </div>

        {/* Row 2: Header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Plus className="w-5 h-5 text-blue-600" />
            <h2 className="text-2xl font-black text-slate-850 tracking-tight font-display">Create Corporate Job Vacancy</h2>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Publish a new job opportunity. All fields are required. It will immediately populate on the candidate facing vacancies portal.
          </p>
        </div>

        {/* Status Alerts */}
        {validationErrors.length > 0 && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-800 text-xs font-semibold leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold block">Please resolve the following:</span>
              <ul className="list-disc pl-4 mt-1 space-y-0.5">
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-bold shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{successMsg} Redirecting you to jobs console...</span>
          </div>
        )}

        {/* Form panel */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Job Title */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  Job Title
                </label>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Senior Backend Engineer"
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 focus:border-blue-500 rounded-lg outline-hidden bg-slate-50 focus:bg-white font-medium transition-all"
                />
              </div>

              {/* Department */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  Department
                </label>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  placeholder="e.g. Engineering, Sales, Operations"
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 focus:border-blue-500 rounded-lg outline-hidden bg-slate-50 focus:bg-white font-medium transition-all"
                />
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  Location
                </label>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. Remote, Chicago, IL, London (Hybrid)"
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 focus:border-blue-500 rounded-lg outline-hidden bg-slate-50 focus:bg-white font-medium transition-all"
                />
              </div>

              {/* Deadline */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Application Deadline Date
                </label>
                <input
                  type="date"
                  required
                  disabled={loading}
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 focus:border-blue-500 rounded-lg outline-hidden bg-slate-50 focus:bg-white font-medium transition-all"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                Job Description
              </label>
              <textarea
                required
                disabled={loading}
                rows={5}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe the responsibilities, corporate environment, work schedule, and core duties of this job position in detail (minimum 50 characters)..."
                className="w-full p-4 text-xs border border-slate-200 focus:border-blue-500 rounded-lg outline-hidden bg-slate-50 focus:bg-white font-medium transition-all"
              />
            </div>

            {/* Requirements */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                <ListChecks className="w-3.5 h-3.5" />
                Job Requirements (One Requirement per Line)
              </label>
              <textarea
                required
                disabled={loading}
                rows={4}
                value={requirements}
                onChange={e => setRequirements(e.target.value)}
                placeholder="e.g.&#10;Bachelor's degree in Computer Science or matching field&#10;3+ years of professional React development expertise&#10;Excellent collaborative and verbal teamwork competencies"
                className="w-full p-4 text-xs border border-slate-200 focus:border-blue-500 rounded-lg outline-hidden bg-slate-50 focus:bg-white font-medium transition-all"
              />
              <p className="text-[10px] text-slate-400">
                Type each core applicant qualification, educational standard, or technological skill on a separate line.
              </p>
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <Link
                to="/hr/jobs"
                className="px-5 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer disabled:bg-slate-300 disabled:text-slate-500"
              >
                {loading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Publishing...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Publish Vacancy
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </main>

      {/* Footer */}
      <footer className="h-14 bg-white border-t border-slate-200 flex items-center justify-between px-8 text-xs text-slate-400 flex-shrink-0">
        <span>&copy; 2026 RecruitTrack System. University Semester Demonstration Sandbox.</span>
        <span className="font-mono text-[10px]">Connected as HR Recruiter</span>
      </footer>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { dbService } from '../lib/dbService';
import { Job } from '../types';
import { ArrowLeft, CheckCircle2, User, Mail, Phone, GraduationCap, Briefcase, Award, FileText, Send, AlertTriangle } from 'lucide-react';

export default function JobApplicationPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [qualification, setQualification] = useState('');
  const [experience, setExperience] = useState('');
  const [skills, setSkills] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);

  // UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [createdApplicationId, setCreatedApplicationId] = useState<string | null>(null);

  useEffect(() => {
    async function loadJob() {
      if (!id) return;
      try {
        setLoadingJob(true);
        const data = await dbService.getJobById(id);
        if (data) {
          setJob(data);
        } else {
          setErrorMsg('The job posting you are applying for was not found.');
        }
      } catch (err) {
        setErrorMsg('Error fetching job details.');
      } finally {
        setLoadingJob(false);
      }
    }
    loadJob();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !job) return;

    setValidationErrors([]);
    const errors: string[] = [];

    // Validations
    if (!fullName.trim()) errors.push('Full Name is required.');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('A valid Email address is required.');
    if (!phone.trim()) errors.push('Phone Number is required.');
    if (!qualification.trim()) errors.push('Highest Academic/Professional Qualification is required.');
    if (!experience.trim() || isNaN(Number(experience)) || Number(experience) < 0) errors.push('Years of Experience must be a positive number.');
    if (!skills.trim()) errors.push('At least one or two key skills are required.');
    
    // CV File Validation
    if (!cvFile) {
      errors.push('Please upload your CV / Resume (PDF, DOC, or DOCX format is required).');
    } else {
      const allowedExtensions = ['pdf', 'doc', 'docx'];
      const fileExt = cvFile.name.split('.').pop()?.toLowerCase() || '';
      if (!allowedExtensions.includes(fileExt)) {
        errors.push('CV file format must be PDF, DOC, or DOCX.');
      }
      if (cvFile.size > 5 * 1024 * 1024) {
        errors.push('CV file size exceeds the 5MB maximum limit.');
      }
    }

    if (!coverLetter.trim() || coverLetter.trim().length < 50) errors.push('Please enter a cover letter (at least 50 characters).');

    if (errors.length > 0) {
      setValidationErrors(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Upload CV File to Supabase Storage (with fallback)
      let uploadedCvPath = '';
      if (cvFile) {
        uploadedCvPath = await dbService.uploadCV(cvFile);
      }

      const result = await dbService.submitApplication({
        job_id: job.id,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        qualification: qualification.trim(),
        experience: Number(experience),
        skills: skills.trim(),
        cover_letter: coverLetter.trim(),
        cv_path: uploadedCvPath
      });

      if (result) {
        setCreatedApplicationId(result.id);
        setIsSuccess(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        throw new Error('Database refused the application record.');
      }
    } catch (err) {
      setValidationErrors(['Failed to upload CV or submit your application. Please check your network connection and try again.']);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingJob) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col justify-center items-center py-12">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 text-sm font-medium">Preparing application environment...</p>
      </div>
    );
  }

  if (errorMsg || !job) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12 px-4 flex flex-col items-center justify-center">
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs max-w-md w-full text-center">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-slate-900 font-bold text-lg mb-2">Application Prevented</h3>
          <p className="text-slate-500 text-sm mb-6">{errorMsg || 'The vacancy details are invalid.'}</p>
          <Link
            id="back-to-jobs-from-err"
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white font-semibold text-xs rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Open Openings
          </Link>
        </div>
      </div>
    );
  }

  // BPMN Success View
  if (isSuccess) {
    return (
      <div id={`job-application-success`} className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-50 shadow-xs">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-black text-sm tracking-tight font-display">TL</div>
            <span className="font-extrabold text-lg tracking-tight text-slate-800 font-display">
              TalentLink <span className="text-blue-600 font-medium text-xs">v1.0</span>
            </span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 font-mono block">Workflow Status</span>
            <span className="text-xs font-bold text-emerald-600 block font-display">SUBMITTED</span>
          </div>
        </header>

        <main className="flex-grow p-4 sm:p-8 flex flex-col items-center justify-center max-w-2xl w-full mx-auto">
          <div className="bg-white rounded-xl border border-slate-200 shadow-md p-8 md:p-12 w-full text-center">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-100">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight font-display mb-2">
              Application Submitted!
            </h2>
            <p className="text-slate-500 text-sm md:text-base max-w-md mx-auto mb-8 font-medium">
              Thank you, <span className="font-semibold text-slate-800">{fullName}</span>. Your application for <span className="font-semibold text-slate-800">{job.title}</span> has been stored.
            </p>

            {/* BPMN Recruitment State Visualizer */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-8 text-left">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 font-display">Recruitment Workflow Process State</h4>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-extrabold shrink-0 font-mono">
                  1
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 font-display">Current Phase: BPMN State: <span className="text-amber-600">PENDING REVIEW</span></p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed font-medium">The system stored your application. HR recruitment operators can now see your candidate profile in their control dashboard to decide your shortlisting outcome.</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                id="success-back-home-btn"
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs rounded-lg hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                View Other Positions
              </Link>
              <Link
                id="success-to-hr-dashboard-btn"
                to="/hr"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors"
              >
                Go to HR Dashboard (Review)
                <Send className="w-3.5 h-3.5" />
              </Link>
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
            <div className="flex items-center gap-2 shrink-0 opacity-50">
              <div className="w-2 h-2 rounded-full bg-slate-600"></div>
              <span className="text-xs font-medium text-slate-400 font-display">Spec Details</span>
            </div>
            <div className="w-6 h-px bg-slate-700 shrink-0"></div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-500/20"></div>
              <span className="text-xs font-semibold text-slate-100 font-display">Form Submitted</span>
            </div>
            <div className="w-6 h-px bg-slate-700 shrink-0"></div>
            <div className="flex items-center gap-2 shrink-0 opacity-50">
              <div className="w-2 h-2 rounded-full bg-slate-600"></div>
              <span className="text-xs font-medium text-slate-400 font-display">HR Review Gate</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 hidden md:block shrink-0 font-mono">Academic Project 2026 &bull; BPMN System</p>
        </footer>
      </div>
    );
  }

  return (
    <div id={`job-application-page-${job.id}`} className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-950">
      {/* Header from Geometric Balance Theme */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-2">
          <Link
            id="cancel-application"
            to={`/jobs/${job.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Cancel Application
          </Link>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 font-mono block">Applying For</span>
          <span className="text-xs font-extrabold text-slate-800 max-w-xs truncate block font-display">{job.title}</span>
        </div>
      </header>

      <main className="flex-grow p-4 sm:p-8 flex flex-col gap-6 max-w-3xl w-full mx-auto">
        {/* Banner with Job metadata context */}
        <div className="bg-slate-900 text-white rounded-t-xl px-6 py-6 md:px-8 border border-b-0 border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold text-blue-400 bg-blue-500/20 border border-blue-400/30 px-2.5 py-1 rounded-md mb-2 inline-block uppercase font-mono">
            {job.department} · {job.location}
          </span>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight font-display">Candidate Recruitment File</h2>
          <p className="text-slate-400 text-xs mt-1 leading-relaxed font-medium">Please fulfill all fields honestly. Your information will instantly populate the HR dashboard database.</p>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-b-xl border border-slate-200 shadow-sm p-6 md:p-8">
          {/* Validation errors alert */}
          {validationErrors.length > 0 && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-150 rounded-lg text-rose-800 text-xs font-medium">
              <h4 className="font-bold mb-1.5 font-display text-rose-900">Please check the following requirements:</h4>
              <ul className="list-disc pl-4 space-y-1">
                {validationErrors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <form id="recruitment-application-form" onSubmit={handleSubmit} className="space-y-6">
            {/* SECTION 1: Personal Info */}
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 pb-2 font-display">
                1. Personal Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      id="fullName"
                      type="text"
                      required
                      disabled={isSubmitting}
                      placeholder="Jane Doe"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-xs md:text-sm border border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded-lg bg-white outline-hidden disabled:bg-slate-50 disabled:text-slate-500 font-medium transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      id="email"
                      type="email"
                      required
                      disabled={isSubmitting}
                      placeholder="janedoe@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-xs md:text-sm border border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded-lg bg-white outline-hidden disabled:bg-slate-50 disabled:text-slate-500 font-mono transition-colors"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="phone" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      id="phone"
                      type="tel"
                      required
                      disabled={isSubmitting}
                      placeholder="+1 (555) 019-2834"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-xs md:text-sm border border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded-lg bg-white outline-hidden disabled:bg-slate-50 disabled:text-slate-500 font-medium transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 2: Professional Background */}
            <div className="pt-4">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 pb-2 font-display">
                2. Experience & Qualifications
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="qualification" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Highest Academic Qualification <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      id="qualification"
                      type="text"
                      required
                      disabled={isSubmitting}
                      placeholder="B.Sc. in Computer Science"
                      value={qualification}
                      onChange={e => setQualification(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-xs md:text-sm border border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded-lg bg-white outline-hidden disabled:bg-slate-50 disabled:text-slate-500 font-medium transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="experience" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Years of Relevant Experience <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      id="experience"
                      type="number"
                      required
                      min="0"
                      disabled={isSubmitting}
                      placeholder="3"
                      value={experience}
                      onChange={e => setExperience(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-xs md:text-sm border border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded-lg bg-white outline-hidden disabled:bg-slate-50 disabled:text-slate-500 font-mono transition-colors"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="skills" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Key Professional Skills <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Award className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      id="skills"
                      type="text"
                      required
                      disabled={isSubmitting}
                      placeholder="React, TypeScript, Node.js, SQL, API Integration"
                      value={skills}
                      onChange={e => setSkills(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-xs md:text-sm border border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded-lg bg-white outline-hidden disabled:bg-slate-50 disabled:text-slate-500 font-medium transition-colors"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1.5 block">Comma-separated values are preferred.</span>
                </div>
              </div>
            </div>

            {/* SECTION 3: CV Upload */}
            <div className="pt-4">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 pb-2 font-display">
                3. Attach CV / Resume Documents
              </h3>
              <div className="space-y-2">
                <label htmlFor="cv-upload" className="block text-xs font-bold text-slate-700">
                  Upload CV / Resume <span className="text-rose-500">*</span>
                </label>
                <div className={`border-2 border-dashed ${cvFile ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200 hover:border-blue-400 bg-slate-50/50'} rounded-xl p-6 text-center transition-all relative`}>
                  <input
                    id="cv-upload"
                    type="file"
                    required
                    accept=".pdf,.doc,.docx"
                    disabled={isSubmitting}
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setCvFile(file);
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <div className="flex flex-col items-center justify-center gap-1.5 pointer-events-none">
                    <FileText className={`w-8 h-8 ${cvFile ? 'text-emerald-500' : 'text-slate-400'}`} />
                    {cvFile ? (
                      <div>
                        <p className="text-xs font-extrabold text-emerald-800 font-display line-clamp-1">
                          {cvFile.name}
                        </p>
                        <p className="text-[10px] text-emerald-600 font-mono mt-0.5">
                          Size: {(cvFile.size / 1024 / 1024).toFixed(2)} MB &bull; Ready to submit
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs font-bold text-slate-700">
                          Click to browse or drag and drop your file here
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium mt-1">
                          Supported Formats: PDF, DOC, DOCX (Max size: 5MB)
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 4: Cover Letter */}
            <div className="pt-4">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 pb-2 font-display">
                4. Personal Statement & Cover Letter
              </h3>
              <label htmlFor="coverLetter" className="block text-xs font-bold text-slate-700 mb-1.5">
                Cover Letter / Executive Summary <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-400" />
                <textarea
                  id="coverLetter"
                  required
                  disabled={isSubmitting}
                  rows={6}
                  placeholder="Tell us why you are a great fit for this specific position. Mention your proudest project achievements..."
                  value={coverLetter}
                  onChange={e => setCoverLetter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs md:text-sm border border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded-lg bg-white outline-hidden disabled:bg-slate-50 disabled:text-slate-500 resize-none font-medium transition-colors"
                />
              </div>
              <div className="flex justify-between items-center mt-1.5">
                <span className="text-[10px] text-slate-400">At least 50 characters required.</span>
                <span className="text-[10px] font-mono text-slate-400">Length: {coverLetter.trim().length} chars</span>
              </div>
            </div>

            {/* Submit Actions */}
            <div className="pt-6 border-t border-slate-150 flex items-center justify-end gap-3">
              <Link
                id="form-cancel"
                to={`/jobs/${job.id}`}
                className="px-5 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 rounded-lg transition-colors"
              >
                Go Back
              </Link>
              <button
                id="submit-application-btn"
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Storing File...
                  </>
                ) : (
                  <>
                    Submit Candidate File
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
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
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400 font-display">Spec Details</span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-500/20"></div>
            <span className="text-xs font-semibold text-slate-100 font-display">Form Submitted</span>
          </div>
          <div className="w-6 h-px bg-slate-700 shrink-0"></div>
          <div className="flex items-center gap-2 shrink-0 opacity-50">
            <div className="w-2 h-2 rounded-full bg-slate-600"></div>
            <span className="text-xs font-medium text-slate-400 font-display">HR Review Gate</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 hidden md:block shrink-0 font-mono">Academic Project 2026 &bull; BPMN System</p>
      </footer>
    </div>
  );
}

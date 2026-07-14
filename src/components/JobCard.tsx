import React from 'react';
import { Link } from 'react-router-dom';
import { Job } from '../types';
import { Briefcase, MapPin, Building2, ArrowRight } from 'lucide-react';

interface JobCardProps {
  job: Job;
  key?: string | number;
}

export default function JobCard({ job }: JobCardProps) {
  // Truncate description to keep cards uniform and elegant
  const shortDescription = job.description.length > 140
    ? `${job.description.substring(0, 140).trim()}...`
    : job.description;

  return (
    <div 
      id={`job-card-${job.id}`}
      className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 p-6 flex flex-col justify-between"
    >
      <div>
        {/* Department Tag */}
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-md mb-4 font-mono">
          <Building2 className="w-3.5 h-3.5" />
          {job.department}
        </span>

        {/* Job Title */}
        <h3 className="text-lg font-extrabold text-slate-800 tracking-tight line-clamp-1 mb-2 font-display">
          {job.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-4 font-medium">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
          <span>{job.location}</span>
        </div>

        {/* Description Snippet */}
        <p className="text-slate-600 text-xs leading-relaxed mb-6 font-medium">
          {shortDescription}
        </p>
      </div>

      {/* View Details Link Button */}
      <div className="pt-4 border-t border-slate-150 flex items-center justify-between">
        <span className="text-[10px] text-slate-400 font-mono">Job ID: {job.id.substring(0, 8)}</span>
        <Link
          id={`view-job-btn-${job.id}`}
          to={`/jobs/${job.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors px-4 py-2 rounded-lg shadow-xs"
        >
          View Job
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

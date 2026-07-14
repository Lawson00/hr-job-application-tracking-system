import React from 'react';
import { ApplicationStatus } from '../types';
import { Clock, CheckCircle2, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: ApplicationStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  switch (status) {
    case 'PENDING':
      return (
        <span 
          id="badge-pending"
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 font-mono"
        >
          <Clock className="w-3 h-3 text-amber-500 animate-pulse" />
          Pending
        </span>
      );
    case 'SHORTLISTED':
      return (
        <span 
          id="badge-shortlisted"
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono"
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
          Shortlisted
        </span>
      );
    case 'REJECTED':
      return (
        <span 
          id="badge-rejected"
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 font-mono"
        >
          <XCircle className="w-3 h-3 text-rose-500" />
          Rejected
        </span>
      );
    default:
      return null;
  }
}

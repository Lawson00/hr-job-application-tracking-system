import React, { useEffect, useState } from 'react';
import { dbService } from '../lib/dbService';
import { ApplicationHistory } from '../types';
import { CheckCircle2, Clock, XCircle, AlertCircle, Calendar } from 'lucide-react';

interface ApplicationTimelineProps {
  applicationId: string;
}

export default function ApplicationTimeline({ applicationId }: ApplicationTimelineProps) {
  const [history, setHistory] = useState<ApplicationHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        setLoading(true);
        const data = await dbService.getApplicationHistory(applicationId);
        setHistory(data);
      } catch (err) {
        console.error('Error fetching application history:', err);
      } finally {
        setLoading(false);
      }
    }
    if (applicationId) {
      fetchHistory();
    }
  }, [applicationId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-6">
        <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-2 text-xs text-slate-500 font-medium">Loading timeline history...</span>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-4 border border-dashed border-slate-200 rounded-lg bg-slate-50">
        <p className="text-xs text-slate-400 font-medium">No workflow events recorded yet.</p>
      </div>
    );
  }

  const getStatusDetails = (status: string) => {
    switch (status) {
      case 'PENDING':
        return {
          icon: <Clock className="w-4 h-4 text-amber-500" />,
          bgColor: 'bg-amber-50',
          borderColor: 'border-amber-200',
          textColor: 'text-amber-800'
        };
      case 'SHORTLISTED':
        return {
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
          bgColor: 'bg-emerald-50',
          borderColor: 'border-emerald-200',
          textColor: 'text-emerald-800'
        };
      case 'REJECTED':
        return {
          icon: <XCircle className="w-4 h-4 text-rose-500" />,
          bgColor: 'bg-rose-50',
          borderColor: 'border-rose-200',
          textColor: 'text-rose-800'
        };
      default:
        return {
          icon: <AlertCircle className="w-4 h-4 text-slate-500" />,
          bgColor: 'bg-slate-50',
          borderColor: 'border-slate-200',
          textColor: 'text-slate-800'
        };
    }
  };

  return (
    <div className="relative pl-6 border-l border-slate-200/80 space-y-8 ml-3 py-1">
      {history.map((item, index) => {
        const { icon, bgColor, borderColor, textColor } = getStatusDetails(item.status);
        const dateObj = new Date(item.created_at);
        const formattedDate = dateObj.toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
        const formattedTime = dateObj.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });

        return (
          <div key={item.id} className="relative group">
            {/* Timeline dot */}
            <div className={`absolute -left-[35px] top-0.5 w-7.5 h-7.5 rounded-full ${bgColor} border ${borderColor} flex items-center justify-center shadow-xs transition-transform duration-200 group-hover:scale-110`}>
              {icon}
            </div>

            {/* Content block */}
            <div className="bg-white rounded-lg border border-slate-150 p-4 hover:shadow-xs transition-shadow duration-150">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-extrabold tracking-wider uppercase ${bgColor} ${textColor} border ${borderColor}`}>
                  {item.status}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                  <Calendar className="w-3 h-3 text-slate-300" />
                  {formattedDate} &bull; {formattedTime}
                </span>
              </div>
              <h4 className="text-xs font-bold text-slate-850">{item.description}</h4>
              <p className="text-[10px] text-slate-400 mt-1">BPMN Event Log Reference: {item.id.substring(0, 8)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

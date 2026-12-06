import { MapPin, Flag, Users, MessageSquare, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Complaint, confirmComplaint } from '../../services/complaints';
import { useState } from 'react';

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

const PRIORITY_DOT: Record<string, string> = {
  Critical: 'bg-critical', High: 'bg-warning', Medium: 'bg-yellow-400', Low: 'bg-primary',
};

const STATUS_STYLE: Record<string, string> = {
  Submitted: 'text-warning bg-warning-pale border-orange-200',
  'Under Review': 'text-warning bg-warning-pale border-orange-200',
  'In Progress': 'text-info bg-info-pale border-blue-200',
  Assigned: 'text-info bg-info-pale border-blue-200',
  Resolved: 'text-primary bg-primary-pale border-green-200',
  Verified: 'text-primary bg-primary-pale border-green-200',
};

export default function IssueCard({ issue }: { issue: Complaint }) {
  const [confirms, setConfirms] = useState(issue.confirmations);
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = () => {
    if (!confirmed) {
      const c = confirmComplaint(issue.id);
      setConfirms(c);
      setConfirmed(true);
    }
  };

  return (
    <div className="bg-white border border-border rounded-xl overflow-hidden hover:border-gray-300 transition-colors flex flex-col md:flex-row">
      {/* Image */}
      <div className="relative md:w-56 h-44 md:h-auto shrink-0">
        <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover" />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <span className="text-[10px] font-semibold text-white bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md">
            {issue.uiCategory}
          </span>
        </div>
        <span className="absolute bottom-2 left-2 text-[11px] text-white bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-md">
          {timeAgo(issue.reportedAt)}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 flex flex-col min-w-0">
        {/* Top row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-1 text-[11px] text-text-secondary">
              <MapPin className="w-3 h-3 text-primary" />
              {issue.locality || 'Unknown'}, {issue.city}
            </span>
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${STATUS_STYLE[issue.status] || 'text-text-muted bg-gray-50 border-border'}`}>
              {issue.status}
            </span>
            <span className="flex items-center gap-1 text-[10px] text-text-muted font-medium">
              <span className={`w-1.5 h-1.5 rounded-full inline-block ${PRIORITY_DOT[issue.priority] || 'bg-gray-300'}`} />
              {issue.priority}
            </span>
          </div>
          <button className="text-text-muted hover:text-text-secondary shrink-0">
            <Flag className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-text-primary leading-snug mb-3">{issue.title}</h3>

        {/* Stats row */}
        <div className="flex items-center gap-4 text-xs text-text-secondary mb-4">
          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{confirms} confirmations</span>
          <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" />{issue.comments} comments</span>
          {issue.linkedReports > 0 && (
            <span className="text-primary font-medium">{issue.linkedReports} linked reports</span>
          )}
          <span className="font-mono text-text-muted text-[11px]">{issue.id}</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-auto pt-3 border-t border-border">
          <button
            onClick={handleConfirm}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors
              ${confirmed ? 'bg-primary-pale text-primary border-primary/30' : 'border-border text-text-secondary hover:bg-gray-50'}`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {confirmed ? 'Confirmed' : 'Confirm'}
          </button>
          <button className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-border text-text-secondary hover:bg-gray-50 transition-colors">
            <MessageSquare className="w-3.5 h-3.5" />
            Comment
          </button>
          <Link
            to={`/issues/${issue.id}`}
            className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
          >
            View details <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

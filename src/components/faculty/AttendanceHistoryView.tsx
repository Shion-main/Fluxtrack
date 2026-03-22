'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Download,
  FileText,
  Loader2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type AttendanceStatus = 'completed' | 'early_dismissal' | 'ghosted' | 'dispute_approved';

type AttendanceEntry = {
  id: number;
  code: string;
  name: string;
  date: string;
  room: string;
  startTime: string;
  endTime: string | null;
  duration: string | null;
  modality: 'F2F' | 'Hybrid' | 'Online';
  status: AttendanceStatus;
  canDispute: boolean;
};

const statusConfig: Record<AttendanceStatus, { label: string; icon: React.ElementType; bg: string; text: string }> = {
  completed:         { label: 'Completed',        icon: CheckCircle2, bg: 'bg-[#ECFDF5]', text: 'text-[#22c55e]' },
  early_dismissal:   { label: 'Early Dismissal',  icon: AlertTriangle, bg: 'bg-[#FFF7ED]', text: 'text-[#f97316]' },
  ghosted:           { label: 'Ghosted',          icon: XCircle,      bg: 'bg-[#FEF2F2]', text: 'text-[#e50019]' },
  dispute_approved:  { label: 'Dispute Approved', icon: CheckCircle2, bg: 'bg-[#EEF4FF]', text: 'text-[#2A7DE1]' },
};

const filters: { key: 'all' | AttendanceStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'completed', label: 'Completed' },
  { key: 'early_dismissal', label: 'Early Dismissal' },
  { key: 'ghosted', label: 'Ghosted' },
  { key: 'dispute_approved', label: 'Dispute Approved' },
];

const modalityStyle: Record<string, string> = {
  F2F:    'bg-[#001c43] text-white',
  Hybrid: 'bg-[#8a38f5] text-white',
  Online: 'bg-[#50a6a7] text-white',
};

const disputeReasons = [
  { value: 'wlan_issue', label: 'WLAN / Connectivity Issue' },
  { value: 'camera_issue', label: 'Camera / Device Issue' },
  { value: 'schedule_error', label: 'Schedule Error' },
  { value: 'checker_error', label: 'Checker Error' },
  { value: 'other', label: 'Other' },
];

const mockAttendance: AttendanceEntry[] = [
  { id: 1, code: 'AWS103', name: 'AWS Academy Cloud Architecting', date: 'Feb 24, 2026', room: 'Room 302', startTime: '8:02 AM', endTime: '9:28 AM', duration: '1h 26m', modality: 'F2F', status: 'completed', canDispute: false },
  { id: 2, code: 'IS114', name: 'Business Intelligence', date: 'Feb 24, 2026', room: 'Room 302', startTime: '10:05 AM', endTime: '11:25 AM', duration: '1h 20m', modality: 'Hybrid', status: 'completed', canDispute: false },
  { id: 3, code: 'IS134', name: 'Evaluation of Business Performance', date: 'Feb 23, 2026', room: 'Room 302', startTime: '10:00 AM', endTime: '10:35 AM', duration: '35m', modality: 'Online', status: 'early_dismissal', canDispute: true },
  { id: 4, code: 'IS200D-1', name: 'Capstone Project 1', date: 'Feb 23, 2026', room: 'Room 302', startTime: '1:00 PM', endTime: null, duration: null, modality: 'F2F', status: 'ghosted', canDispute: true },
  { id: 5, code: 'AWS103', name: 'AWS Academy Cloud Architecting', date: 'Feb 22, 2026', room: 'Room 302', startTime: '8:00 AM', endTime: '9:30 AM', duration: '1h 30m', modality: 'F2F', status: 'completed', canDispute: false },
  { id: 6, code: 'IS114', name: 'Business Intelligence', date: 'Feb 21, 2026', room: 'Room 305', startTime: '10:02 AM', endTime: '11:30 AM', duration: '1h 28m', modality: 'Hybrid', status: 'dispute_approved', canDispute: false },
];

export default function AttendanceHistoryView() {
  const [activeFilter, setActiveFilter] = useState<'all' | AttendanceStatus>('all');
  const [expandedDispute, setExpandedDispute] = useState<number | null>(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeExplanation, setDisputeExplanation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = activeFilter === 'all'
    ? mockAttendance
    : mockAttendance.filter((a) => a.status === activeFilter);

  const canSubmitDispute = disputeReason !== '' && disputeExplanation.length >= 50;

  const handleOpenDispute = (id: number) => {
    setExpandedDispute(id);
    setDisputeReason('');
    setDisputeExplanation('');
  };

  const handleCancelDispute = () => {
    setExpandedDispute(null);
    setDisputeReason('');
    setDisputeExplanation('');
  };

  const handleSubmitDispute = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setExpandedDispute(null);
      setDisputeReason('');
      setDisputeExplanation('');
      toast.success('Dispute filed successfully', { description: 'IFO Admin will review your dispute.' });
    }, 1500);
  };

  return (
    <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-[#e2e8f0] flex items-center justify-between">
        <div>
          <h2 className="text-[#001c43] font-bold text-xl">Attendance History</h2>
          <p className="text-[#64748b] text-sm mt-0.5">Current Academic Term — 2nd Semester 2025–2026</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="text-[#64748b] border-[#e2e8f0] rounded-lg"
          onClick={() => toast.info('Export coming soon')}
        >
          <Download className="w-4 h-4 mr-1" />
          Export PDF
        </Button>
      </div>

      {/* Filters */}
      <div className="px-6 py-3 border-b border-[#e2e8f0] flex items-center gap-2 flex-wrap">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
              activeFilter === f.key
                ? 'bg-[#001c43] text-white'
                : 'bg-[#F3F4F6] text-[#64748b] hover:bg-[#e2e8f0]',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Records */}
      <div className="divide-y divide-[#f1f5f9]">
        {filtered.map((entry) => {
          const cfg = statusConfig[entry.status];
          const isDisputeOpen = expandedDispute === entry.id;

          return (
            <div key={entry.id} className="px-6 py-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-[#001c43] font-semibold text-sm">
                    {entry.code}: {entry.name}
                  </p>
                  <p className="text-[#94a3b8] text-xs mt-0.5">
                    {entry.date} &bull; {entry.room}
                  </p>

                  <div className="flex items-center gap-4 mt-2 text-xs text-[#64748b]">
                    <span>Start: {entry.startTime}</span>
                    <span>End: {entry.endTime ?? '—'}</span>
                    <span>Duration: {entry.duration ?? '—'}</span>
                    <Badge className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full border-0', modalityStyle[entry.modality])}>
                      {entry.modality}
                    </Badge>
                  </div>

                  {entry.canDispute && !isDisputeOpen && (
                    <button
                      className="mt-2 text-[#e50019] text-xs font-medium flex items-center gap-1 hover:underline"
                      onClick={() => handleOpenDispute(entry.id)}
                    >
                      <FileText className="w-3 h-3" />
                      File Dispute (within 72 hours)
                    </button>
                  )}
                </div>

                <Badge className={cn('shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border-0 flex items-center gap-1', cfg.bg, cfg.text)}>
                  <cfg.icon className="w-3.5 h-3.5" />
                  {cfg.label}
                </Badge>
              </div>

              {/* Expanded Dispute Form */}
              {isDisputeOpen && (
                <div className="mt-4 border-t border-[#e2e8f0] pt-4 flex flex-col gap-3">
                  <Select value={disputeReason} onValueChange={setDisputeReason}>
                    <SelectTrigger className="h-11 rounded-xl border-[#e2e8f0]">
                      <SelectValue placeholder="Select Reason.." />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {disputeReasons.map((r) => (
                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Textarea
                    placeholder="Explain why this record should be corrected (min 50 characters)..."
                    value={disputeExplanation}
                    onChange={(e) => setDisputeExplanation(e.target.value)}
                    className="rounded-xl border-[#e2e8f0] resize-none text-sm"
                    rows={3}
                  />
                  {disputeExplanation.length > 0 && disputeExplanation.length < 50 && (
                    <p className="text-[#94a3b8] text-xs">{50 - disputeExplanation.length} more characters needed</p>
                  )}

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={handleCancelDispute}
                      className="flex-1 h-10 rounded-xl border-[#e2e8f0] text-[#64748b] font-medium"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSubmitDispute}
                      disabled={!canSubmitDispute || submitting}
                      className="flex-1 h-10 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold disabled:opacity-40"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Dispute'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="px-6 py-12 text-center text-[#94a3b8] text-sm">
            No records match this filter
          </div>
        )}
      </div>
    </div>
  );
}

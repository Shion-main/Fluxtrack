'use client';

import { Activity, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type AttendanceStatus = 'completed' | 'early_dismissal' | 'ghosted' | 'dispute_approved';

const statusConfig: Record<AttendanceStatus, { label: string; icon: React.ElementType; bg: string; text: string }> = {
  completed:        { label: 'Completed',       icon: CheckCircle2,  bg: 'bg-[#ECFDF5]', text: 'text-[#22c55e]' },
  early_dismissal:  { label: 'Early Dismissal', icon: AlertTriangle, bg: 'bg-[#FFF7ED]', text: 'text-[#f97316]' },
  ghosted:          { label: 'Ghosted',         icon: XCircle,       bg: 'bg-[#FEF2F2]', text: 'text-[#e50019]' },
  dispute_approved: { label: 'Dispute Approved',icon: CheckCircle2,  bg: 'bg-[#EEF4FF]', text: 'text-[#2A7DE1]' },
};

const recentRecords: { id: number; code: string; name: string; date: string; duration: string | null; status: AttendanceStatus }[] = [
  { id: 1, code: 'AWS103', name: 'AWS Academy Cloud Architecting', date: 'Feb 24, 2026', duration: '1h 26m', status: 'completed' },
  { id: 2, code: 'IS114',  name: 'Business Intelligence',         date: 'Feb 24, 2026', duration: '1h 20m', status: 'completed' },
  { id: 3, code: 'IS134',  name: 'Evaluation of Business Performance', date: 'Feb 23, 2026', duration: '35m', status: 'early_dismissal' },
  { id: 4, code: 'IS200D-1', name: 'Capstone Project 1',          date: 'Feb 23, 2026', duration: null,     status: 'ghosted' },
];

export default function ActivityFeedCard({ onViewAll }: { onViewAll?: () => void }) {
  return (
    <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px]">
      <div className="h-[49.8px] px-5 flex items-center justify-between border-b border-[#e2e8f0]">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#64748b]" />
          <span className="text-sm font-semibold text-[#001c43]">Attendance History</span>
        </div>
        <button
          onClick={onViewAll}
          className="text-[#2A7DE1] text-xs cursor-pointer hover:underline"
        >
          View All
        </button>
      </div>

      <div className="flex flex-col divide-y divide-[#f1f5f9]">
        {recentRecords.map((record) => {
          const cfg = statusConfig[record.status];
          return (
            <div key={record.id} className="px-5 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[#001c43] text-xs font-semibold truncate">
                  {record.code}: {record.name}
                </p>
                <p className="text-[#94a3b8] text-[11px] mt-0.5">
                  {record.date} {record.duration ? `· ${record.duration}` : '· —'}
                </p>
              </div>
              <Badge className={cn('shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full border-0 flex items-center gap-1', cfg.bg, cfg.text)}>
                <cfg.icon className="w-3 h-3" />
                {cfg.label}
              </Badge>
            </div>
          );
        })}
      </div>
    </div>
  );
}

'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusMap: Record<string, { className: string; label: string }> = {
  'active-f2f':      { className: 'bg-[#1A7A4A] text-white',                                    label: 'ACTIVE - F2F' },
  'active-blended':  { className: 'bg-[#8a38f5] text-white',                                    label: 'ACTIVE - Blended' },
  'active-online':   { className: 'bg-[#50a6a7] text-white',                                    label: 'ACTIVE - Online' },
  'pending':         { className: 'bg-[#D97706] text-white',                                    label: 'PENDING' },
  'en-route':        { className: 'bg-[#f97316] text-white',                                    label: 'EN ROUTE' },
  'absent':          { className: 'bg-[#e50019] text-white',                                    label: 'ABSENT' },
  'early-end':       { className: 'bg-[#f97316] text-white',                                    label: 'EARLY END' },
  'overstay':        { className: 'bg-[#e50019] text-white',                                    label: 'OVERSTAY' },
  'completed':       { className: 'bg-gray-200 text-gray-600',                                  label: 'COMPLETED' },
  'ifo-booking':     { className: 'bg-[#8a38f5] text-white',                                    label: 'IFO BOOKING' },
  'checker-flagged': { className: 'bg-[#e50019] text-white',                                    label: 'CHECKER FLAGGED' },
  'soft-locked':     { className: 'bg-[#D97706] text-white',                                    label: 'SOFT LOCKED' },
  'hard-locked':     { className: 'bg-gray-700 text-white',                                     label: 'HARD LOCKED' },
  'dispute-pending': { className: 'bg-[#FFFBEB] text-[#D97706] border border-[#D97706]',       label: 'DISPUTE PENDING' },
  'upcoming':        { className: 'bg-[#EEF4FF] text-[#1A4B9C]',                                label: 'Upcoming' },
};

const fallback = { className: 'bg-gray-100 text-gray-600', label: '' };

export default function StatusBadge({
  status,
  pulse = false,
}: {
  status: string;
  pulse?: boolean;
}) {
  const { className, label } = statusMap[status] ?? { ...fallback, label: status.toUpperCase() };

  return (
    <Badge
      className={cn(
        'text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full',
        className,
      )}
    >
      {pulse && (
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-white animate-pulse mr-1.5" />
      )}
      {label}
    </Badge>
  );
}

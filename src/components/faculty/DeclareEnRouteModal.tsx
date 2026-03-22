'use client';

import { useState } from 'react';
import { Navigation, Clock, Minus, Plus, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { ScheduleItem } from '@/lib/mock-data';

const reasons = [
  { value: 'current_class', label: 'Still in current class' },
  { value: 'traffic', label: 'Traffic / commute delay' },
  { value: 'commute', label: 'Commuting to campus' },
  { value: 'other', label: 'Other' },
];

export default function DeclareEnRouteModal({
  open,
  onOpenChange,
  selectedClass,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedClass: ScheduleItem;
  onConfirm: (eta: number, reason: string) => void;
}) {
  const [eta, setEta] = useState(15);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = reason !== '' && eta >= 5;

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      onConfirm(eta, reason);
      setEta(15);
      setReason('');
    }, 1200);
  };

  const holdUntil = `ETA + 10 min grace = ${eta + 10} min hold`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[16px] border-[#e2e8f0] p-0 overflow-hidden">
        <DialogTitle className="sr-only">Declare En Route</DialogTitle>
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#e2e8f0] bg-[#FFF7ED]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#f97316]/20 rounded-full flex items-center justify-center shrink-0">
              <Navigation className="w-5 h-5 text-[#f97316]" />
            </div>
            <div>
              <h2 className="text-[#001c43] font-bold text-xl">Declare En Route</h2>
              <p className="text-[#64748b] text-sm">
                {selectedClass.code} — {selectedClass.room}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-5">
          {/* ETA Stepper */}
          <div>
            <label className="text-[#001c43] text-sm font-medium block mb-2">
              Estimated Time of Arrival
            </label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setEta((v) => Math.max(5, v - 5))}
                disabled={eta <= 5}
                className="w-10 h-10 rounded-xl border border-[#e2e8f0] flex items-center justify-center hover:bg-[#F3F4F6] disabled:opacity-30 transition-colors"
              >
                <Minus className="w-4 h-4 text-[#001c43]" />
              </button>

              <div className="flex-1 bg-[#F8FAFC] rounded-xl py-3 flex flex-col items-center">
                <span className="text-[#001c43] text-3xl font-bold">{eta}</span>
                <span className="text-[#94a3b8] text-xs">minutes</span>
              </div>

              <button
                onClick={() => setEta((v) => Math.min(60, v + 5))}
                disabled={eta >= 60}
                className="w-10 h-10 rounded-xl border border-[#e2e8f0] flex items-center justify-center hover:bg-[#F3F4F6] disabled:opacity-30 transition-colors"
              >
                <Plus className="w-4 h-4 text-[#001c43]" />
              </button>
            </div>
            <p className="text-[#94a3b8] text-xs text-center mt-2">5 – 60 minutes, in 5-minute steps</p>
          </div>

          {/* Reason Dropdown */}
          <div>
            <label className="text-[#001c43] text-sm font-medium block mb-2">
              Reason for delay
            </label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="h-11 rounded-xl border-[#e2e8f0]">
                <SelectValue placeholder="Select a reason..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {reasons.map((r) => (
                  <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Hold Info */}
          <div className="bg-[#FFF7ED] border border-[#f97316]/30 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-[#f97316] shrink-0 mt-0.5" />
              <div>
                <p className="text-[#92400e] text-sm font-medium">Room will be held</p>
                <p className="text-[#92400e]/80 text-xs mt-0.5">
                  {holdUntil}. If you don&apos;t arrive before the hold expires, you will be marked <strong>Absent</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 h-11 rounded-[14px] border-[#e2e8f0] text-[#64748b] font-medium"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="flex-1 h-11 rounded-[14px] bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Navigation className="w-4 h-4 mr-1" />
                Declare En Route
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

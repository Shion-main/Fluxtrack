'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { ScheduleItem } from '@/lib/mock-data';

export default function EndSessionModal({
  open,
  onOpenChange,
  selectedClass,
  elapsedMinutes,
  onConfirmEnd,
  hasNextClassSoon,
  onEndAndGoNext,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedClass: ScheduleItem;
  elapsedMinutes: number;
  onConfirmEnd: () => void;
}) {
  const [ending, setEnding] = useState(false);
  const isEarlyEnd = elapsedMinutes < 40;

  const handleEnd = () => {
    setEnding(true);
    setTimeout(() => {
      setEnding(false);
      onConfirmEnd();
    }, 1200);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[16px] border-[#e2e8f0] p-0 overflow-hidden">
        <DialogTitle className="sr-only">End Session</DialogTitle>
        {/* Header */}
        <div className={`px-6 pt-6 pb-4 border-b border-[#e2e8f0] ${isEarlyEnd ? 'bg-[#FFF7ED]' : 'bg-[#ECFDF5]'}`}>
          <div className="flex items-center gap-3">
            {isEarlyEnd ? (
              <div className="w-10 h-10 bg-[#f97316]/20 rounded-full flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-[#f97316]" />
              </div>
            ) : (
              <div className="w-10 h-10 bg-[#22c55e]/20 rounded-full flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-[#22c55e]" />
              </div>
            )}
            <div>
              <h2 className="text-[#001c43] font-bold text-xl">
                {isEarlyEnd ? 'Early End Warning' : 'End Session'}
              </h2>
              <p className="text-[#64748b] text-sm">
                {selectedClass.code} — {selectedClass.name}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {/* Duration display */}
          <div className="bg-[#F8FAFC] rounded-xl p-4 flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#64748b]" />
              <span className="text-sm text-[#64748b]">Session Duration</span>
            </div>
            <span className={`text-lg font-bold ${isEarlyEnd ? 'text-[#f97316]' : 'text-[#22c55e]'}`}>
              {elapsedMinutes} min
            </span>
          </div>

          {isEarlyEnd ? (
            <>
              <div className="bg-[#FFF7ED] border border-[#f97316]/30 rounded-xl p-4 mb-4">
                <p className="text-[#92400e] text-sm font-medium mb-1">
                  Session is under 40 minutes
                </p>
                <p className="text-[#92400e]/80 text-xs">
                  This session will be recorded as <strong>Early End</strong> in HR attendance records.
                  IFO Admin will be notified.
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="flex-1 h-11 rounded-[14px] border-[#e2e8f0] text-[#64748b] font-medium"
                >
                  Continue Session
                </Button>
                <Button
                  onClick={handleEnd}
                  disabled={ending}
                  className="flex-1 h-11 rounded-[14px] bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold"
                >
                  {ending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'End Anyway'}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="bg-[#ECFDF5] border border-[#22c55e]/30 rounded-xl p-4 mb-4">
                <p className="text-[#166534] text-sm font-medium mb-1">
                  Session completed successfully
                </p>
                <p className="text-[#166534]/80 text-xs">
                  Duration meets the 40-minute minimum. This will be recorded as <strong>Completed</strong>.
                </p>
              </div>

              <Button
                onClick={handleEnd}
                disabled={ending}
                className="w-full h-11 rounded-[14px] bg-[#22c55e] hover:bg-[#16a34a] text-white font-semibold"
              >
                {ending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm End Session'}
              </Button>
            </>
          )}

        </div>
      </DialogContent>
    </Dialog>
  );
}

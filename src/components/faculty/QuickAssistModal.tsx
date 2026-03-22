'use client';

import { useState } from 'react';
import { Bell, MapPin, CheckCircle2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const assistTypes = ['Room / Facility', 'Medical', 'IT Support', 'Security', 'Other'];

export default function QuickAssistModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const toggleType = (t: string) =>
    setSelectedTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const reset = () => {
    setSelectedTypes([]);
    setNote('');
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md rounded-[16px] border-[#e2e8f0] p-0 overflow-hidden">
          <div className="py-10 flex flex-col items-center gap-4 text-center px-6">
            <div className="w-16 h-16 bg-[#ECFDF5] rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-[#22c55e]" />
            </div>
            <h2 className="text-[#001c43] font-bold text-xl">Request Sent!</h2>
            <p className="text-[#64748b] text-sm">
              IFO Admin, Floor Guard, and Checkers notified.
            </p>
            <Button
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
              className="bg-[#001c43] hover:bg-[#0F2D5E] text-white rounded-[14px] px-8 h-10"
            >
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[16px] border-[#e2e8f0] p-0 overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#e2e8f0]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#FEF2F2] rounded-xl flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-[#e50019]" />
            </div>
            <h2 className="text-[#001c43] font-bold text-lg">Request Assistance</h2>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Location chip */}
          <div className="bg-[#F3F4F6] text-[#374151] text-xs px-3 py-2 rounded-lg flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            Room 302 - Floor 3 - 8:02 AM
          </div>

          {/* Assist type chips */}
          <div className="flex flex-wrap gap-2">
            {assistTypes.map((t) => {
              const selected = selectedTypes.includes(t);
              return (
                <button
                  key={t}
                  onClick={() => toggleType(t)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-sm font-medium border cursor-pointer transition-colors',
                    selected
                      ? 'bg-[#e50019] text-white border-[#e50019]'
                      : 'bg-white text-[#374151] border-[#e2e8f0] hover:border-[#e50019]',
                  )}
                >
                  {t}
                </button>
              );
            })}
          </div>

          {/* Note */}
          <Textarea
            rows={3}
            placeholder="Describe the issue (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="border-[#e2e8f0] focus-visible:ring-[#2A7DE1] resize-none text-sm"
          />

          {/* Recipients box */}
          <div className="bg-[#EEF4FF] border border-[#2A7DE1]/30 rounded-xl p-3 flex items-start gap-2">
            <Bell className="w-4 h-4 text-[#2A7DE1] shrink-0 mt-0.5" />
            <span className="text-xs text-[#1A4B9C]">
              Notifies: IFO Admin, Floor 3 Guard, Floor 3 Checkers on duty.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6">
          <Button
            onClick={() => {
              setSubmitted(true);
              toast.success('Assist request sent!');
            }}
            disabled={selectedTypes.length === 0}
            className="w-full h-11 rounded-[14px] bg-[#e50019] hover:bg-[#b91c1c] text-white font-semibold"
          >
            <Send className="w-4 h-4" />
            Send Assist Request
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

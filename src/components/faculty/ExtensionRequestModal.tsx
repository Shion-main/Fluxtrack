'use client';

import { useState, useEffect } from 'react';
import { Timer, Minus, Plus, Loader2, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { ScheduleItem } from '@/lib/mock-data';

const extensionReasons = [
  { value: 'unfinished_topic', label: 'Unfinished topic / discussion' },
  { value: 'exam_activity', label: 'Ongoing exam or activity' },
  { value: 'student_questions', label: 'Student Q&A ran over' },
  { value: 'late_start', label: 'Class started late' },
  { value: 'other', label: 'Other' },
];

type ExtensionState = 'request' | 'waiting' | 'approved' | 'denied' | 'auto_approved';

export default function ExtensionRequestModal({
  open,
  onOpenChange,
  selectedClass,
  hasIncomingSession,
  onResult,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedClass: ScheduleItem;
  hasIncomingSession: boolean;
  onResult: (status: 'approved' | 'denied' | 'auto_approved') => void;
}) {
  const maxMinutes = hasIncomingSession ? 20 : 30;
  const [minutes, setMinutes] = useState(15);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [state, setState] = useState<ExtensionState>('request');
  const [countdown, setCountdown] = useState(180); // 3-minute response window
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = reason !== '';

  // Reset on open
  useEffect(() => {
    if (open) {
      setState('request');
      setMinutes(15);
      setReason('');
      setNote('');
      setCountdown(180);
      setSubmitting(false);
    }
  }, [open]);

  // Countdown timer for waiting state
  useEffect(() => {
    if (state !== 'waiting') return;
    if (countdown <= 0) {
      setState('denied');
      return;
    }
    const id = setInterval(() => setCountdown((v) => v - 1), 1000);
    return () => clearInterval(id);
  }, [state, countdown]);

  // Simulate response after a random delay when waiting
  useEffect(() => {
    if (state !== 'waiting') return;
    const delay = 3000 + Math.random() * 4000; // 3-7 seconds for demo
    const id = setTimeout(() => {
      const approved = Math.random() > 0.3; // 70% approval rate for demo
      setState(approved ? 'approved' : 'denied');
    }, delay);
    return () => clearTimeout(id);
  }, [state]);

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      if (!hasIncomingSession) {
        setState('auto_approved');
      } else {
        setState('waiting');
      }
    }, 1000);
  };

  const handleClose = (result: 'approved' | 'denied' | 'auto_approved') => {
    onResult(result);
    onOpenChange(false);
  };

  const formatCountdown = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[16px] border-[#e2e8f0] p-0 overflow-hidden">
        <DialogTitle className="sr-only">Request Extension</DialogTitle>
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#e2e8f0] bg-[#EEF4FF]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#2A7DE1]/20 rounded-full flex items-center justify-center shrink-0">
              <Timer className="w-5 h-5 text-[#2A7DE1]" />
            </div>
            <div>
              <h2 className="text-[#001c43] font-bold text-xl">Request Extension</h2>
              <p className="text-[#64748b] text-sm">
                {selectedClass.code} — {selectedClass.room}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5">
          {/* Request Form */}
          {state === 'request' && (
            <div className="flex flex-col gap-5">
              <div>
                <label className="text-[#001c43] text-sm font-medium block mb-2">
                  Additional time needed
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setMinutes((v) => Math.max(5, v - 5))}
                    disabled={minutes <= 5}
                    className="w-10 h-10 rounded-xl border border-[#e2e8f0] flex items-center justify-center hover:bg-[#F3F4F6] disabled:opacity-30 transition-colors"
                  >
                    <Minus className="w-4 h-4 text-[#001c43]" />
                  </button>

                  <div className="flex-1 bg-[#F8FAFC] rounded-xl py-3 flex flex-col items-center">
                    <span className="text-[#001c43] text-3xl font-bold">+{minutes}</span>
                    <span className="text-[#94a3b8] text-xs">minutes</span>
                  </div>

                  <button
                    onClick={() => setMinutes((v) => Math.min(maxMinutes, v + 5))}
                    disabled={minutes >= maxMinutes}
                    className="w-10 h-10 rounded-xl border border-[#e2e8f0] flex items-center justify-center hover:bg-[#F3F4F6] disabled:opacity-30 transition-colors"
                  >
                    <Plus className="w-4 h-4 text-[#001c43]" />
                  </button>
                </div>
                <p className="text-[#94a3b8] text-xs text-center mt-2">
                  Max {maxMinutes} minutes{hasIncomingSession ? ' (incoming session exists, 10-min buffer preserved)' : ''}
                </p>
              </div>

              {/* Reason */}
              <div>
                <label className="text-[#001c43] text-sm font-medium block mb-2">
                  Reason for extension
                </label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger className="h-11 rounded-xl border-[#e2e8f0]">
                    <SelectValue placeholder="Select a reason..." />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {extensionReasons.map((r) => (
                      <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Optional note */}
              <div>
                <label className="text-[#001c43] text-sm font-medium block mb-2">
                  Note for incoming faculty <span className="text-[#94a3b8] font-normal">(optional)</span>
                </label>
                <Textarea
                  placeholder="e.g. We're wrapping up a group activity, should be done in 10 min..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="rounded-xl border-[#e2e8f0] resize-none text-sm"
                  rows={2}
                />
              </div>

              {hasIncomingSession ? (
                <div className="bg-[#FFFBEB] border border-[#D97706]/30 rounded-xl p-4">
                  <p className="text-[#92400e] text-sm font-medium">Incoming faculty approval required</p>
                  <p className="text-[#92400e]/80 text-xs mt-1">
                    The next faculty has 3 minutes to respond. No response = auto-denied.
                  </p>
                </div>
              ) : (
                <div className="bg-[#ECFDF5] border border-[#22c55e]/30 rounded-xl p-4">
                  <p className="text-[#166534] text-sm font-medium">No incoming session</p>
                  <p className="text-[#166534]/80 text-xs mt-1">
                    This extension will be auto-approved immediately.
                  </p>
                </div>
              )}

              <div className="flex gap-3">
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
                  className="flex-1 h-11 rounded-[14px] bg-[#2A7DE1] hover:bg-[#1A4B9C] text-white font-semibold"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Request Extension'}
                </Button>
              </div>
            </div>
          )}

          {/* Waiting for Response */}
          {state === 'waiting' && (
            <div className="flex flex-col items-center py-6 gap-4">
              <div className="w-16 h-16 bg-[#EEF4FF] rounded-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-[#2A7DE1] animate-spin" />
              </div>
              <div className="text-center">
                <p className="text-[#001c43] font-semibold text-lg">Waiting for response</p>
                <p className="text-[#64748b] text-sm mt-1">
                  Incoming faculty has been notified
                </p>
              </div>
              <div className="bg-[#F8FAFC] rounded-xl px-6 py-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#64748b]" />
                <span className="text-[#001c43] font-mono font-bold text-lg">
                  {formatCountdown(countdown)}
                </span>
                <span className="text-[#94a3b8] text-xs">remaining</span>
              </div>
              <p className="text-[#94a3b8] text-xs">Auto-denied if no response</p>
            </div>
          )}

          {/* Approved */}
          {(state === 'approved' || state === 'auto_approved') && (
            <div className="flex flex-col items-center py-6 gap-4">
              <div className="w-16 h-16 bg-[#ECFDF5] rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-[#22c55e]" />
              </div>
              <div className="text-center">
                <p className="text-[#001c43] font-semibold text-lg">Extension Approved</p>
                <p className="text-[#64748b] text-sm mt-1">
                  {state === 'auto_approved'
                    ? `Auto-approved — +${minutes} minutes added`
                    : `Incoming faculty approved — +${minutes} minutes added`}
                </p>
              </div>
              <Button
                onClick={() => handleClose(state === 'auto_approved' ? 'auto_approved' : 'approved')}
                className="h-11 px-8 rounded-[14px] bg-[#22c55e] hover:bg-[#16a34a] text-white font-semibold"
              >
                Got it
              </Button>
            </div>
          )}

          {/* Denied */}
          {state === 'denied' && (
            <div className="flex flex-col items-center py-6 gap-4">
              <div className="w-16 h-16 bg-[#FEF2F2] rounded-full flex items-center justify-center">
                <XCircle className="w-8 h-8 text-[#e50019]" />
              </div>
              <div className="text-center">
                <p className="text-[#001c43] font-semibold text-lg">Extension Denied</p>
                <p className="text-[#64748b] text-sm mt-1">
                  {countdown <= 0
                    ? 'Request timed out — no response from incoming faculty'
                    : 'Incoming faculty denied the request'}
                </p>
              </div>
              <div className="bg-[#FFF7ED] border border-[#f97316]/30 rounded-xl p-3 w-full">
                <p className="text-[#92400e] text-xs text-center">
                  You have a 5-minute courtesy window after your original end time.
                  After that, the session will be flagged as <strong>Overstay</strong>.
                </p>
              </div>
              <Button
                onClick={() => handleClose('denied')}
                className="h-11 px-8 rounded-[14px] bg-[#001c43] hover:bg-[#0F2D5E] text-white font-semibold"
              >
                Understood
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

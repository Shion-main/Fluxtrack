'use client';

import { useState, useEffect } from 'react';
import {
  Clock,
  MapPin,
  Users,
  UserCheck,
  StopCircle,
  Timer,
  ChevronRight,
  AlertTriangle,
  Navigation,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import ModalityBadge from '@/components/shared/ModalityBadge';
import type { ScheduleItem, Modality } from '@/lib/mock-data';

const modalityColors: Record<Modality, { border: string; bg: string; label: string }> = {
  f2f:     { border: 'border-l-[#22c55e]', bg: 'bg-[#22c55e]', label: 'ACTIVE — F2F' },
  blended: { border: 'border-l-[#8a38f5]', bg: 'bg-[#8a38f5]', label: 'ACTIVE — Blended' },
  online:  { border: 'border-l-[#50a6a7]', bg: 'bg-[#50a6a7]', label: 'ACTIVE — Online' },
};

export default function ActiveSessionPanel({
  selectedClass,
  modality,
  startedAt,
  onEndSession,
  onRequestExtension,
}: {
  selectedClass: ScheduleItem;
  modality: Modality;
  startedAt: number;
  onEndSession: () => void;
  onRequestExtension: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const colors = modalityColors[modality];

  // 90-minute total session duration
  const totalMinutes = 90;
  const extensionWindowMinutes = 30;

  useEffect(() => {
    const tick = () => setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const elapsedMinutes = Math.floor(elapsed / 60);
  const elapsedSeconds = elapsed % 60;
  const remainingMinutes = Math.max(0, totalMinutes - elapsedMinutes);
  const progressPercent = Math.min(100, (elapsedMinutes / totalMinutes) * 100);
  const fortyMinMark = (40 / totalMinutes) * 100;

  // Extension window: available for first 30 minutes
  const extensionAvailable = elapsedMinutes < extensionWindowMinutes;

  // Timer color: green if >=40 remaining, orange if >=20, slate if <20
  const timerColor =
    remainingMinutes >= 40 ? 'text-[#22c55e]' : remainingMinutes >= 20 ? 'text-[#f97316]' : 'text-[#64748b]';
  const progressColor =
    remainingMinutes >= 40 ? '[&>div]:bg-[#22c55e]' : remainingMinutes >= 20 ? '[&>div]:bg-[#f97316]' : '[&>div]:bg-[#64748b]';

  const formatTime = (min: number, sec: number) =>
    `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;

  return (
    <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px] flex flex-col">
      {/* Header */}
      <div className="h-[49.8px] px-5 flex items-center justify-between border-b border-[#e2e8f0]">
        <span className="text-[10px] font-bold tracking-widest text-[#64748b] uppercase">Active Session</span>
        <Badge className={`${colors.bg} text-white border-0 text-xs hover:opacity-90`}>
          {colors.label}
        </Badge>
      </div>

      {/* Body */}
      <div className="flex-1 px-6 py-5">
        <h2 className="text-[#001c43] font-bold text-3xl">{selectedClass.code}</h2>
        <p className="text-[#64748b] text-lg mt-1 mb-4">{selectedClass.name}</p>

        <div className="flex items-center gap-2 flex-wrap">
          {[
            { icon: MapPin, text: selectedClass.room },
            { icon: Users, text: selectedClass.section },
            { icon: UserCheck, text: `${selectedClass.students} students` },
            { icon: Clock, text: selectedClass.time },
          ].map((chip) => (
            <span key={chip.text} className="bg-[#F3F4F6] text-[#64748b] text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5">
              <chip.icon className="w-3.5 h-3.5" />
              {chip.text}
            </span>
          ))}
          <ModalityBadge modality={modality} />
        </div>

        {/* Timer Section */}
        <div className="border-t border-[#e2e8f0] mt-5 pt-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Timer className={`w-5 h-5 ${timerColor}`} />
              <span className={`text-2xl font-bold font-mono ${timerColor}`}>
                {formatTime(elapsedMinutes, elapsedSeconds)}
              </span>
              <span className="text-[#94a3b8] text-sm">elapsed</span>
            </div>
            <span className="text-[#64748b] text-sm">
              {remainingMinutes} min remaining
            </span>
          </div>

          {/* Progress bar with 40-min tick */}
          <div className="relative">
            <Progress value={progressPercent} className={`h-2.5 bg-[#F3F4F6] rounded-full ${progressColor}`} />
            {/* 40-min tick mark */}
            <div
              className="absolute top-0 h-2.5 w-0.5 bg-[#001c43]/30"
              style={{ left: `${fortyMinMark}%` }}
            />
            <div className="flex justify-between mt-1">
              <span className="text-[10px] text-[#94a3b8]">0 min</span>
              <span className="text-[10px] text-[#94a3b8]" style={{ position: 'absolute', left: `${fortyMinMark}%`, transform: 'translateX(-50%)' }}>
                40 min
              </span>
              <span className="text-[10px] text-[#94a3b8]">{totalMinutes} min</span>
            </div>
          </div>

          {/* Early end warning */}
          {elapsedMinutes < 40 && (
            <div className="bg-[#FFF7ED] border border-[#f97316]/30 rounded-xl p-3 mt-4 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[#f97316] shrink-0 mt-0.5" />
              <span className="text-xs text-[#92400e]">
                Ending before 40 minutes will be flagged as <strong>Early End</strong> in HR records.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Footer: Actions */}
      <div className="px-6 py-4 border-t border-[#e2e8f0] flex gap-3">
        <Button
          onClick={onEndSession}
          className="flex-1 h-12 bg-[#e50019] hover:bg-[#c7001a] text-white font-semibold rounded-[14px] flex items-center justify-center gap-2"
        >
          <StopCircle className="w-5 h-5" />
          End Session
        </Button>

        {extensionAvailable && (
          <Button
            onClick={onRequestExtension}
            variant="outline"
            className="flex-1 h-12 border-[#2A7DE1] text-[#2A7DE1] hover:bg-[#EEF4FF] hover:text-[#2A7DE1] font-semibold rounded-[14px] flex items-center justify-center gap-2"
          >
            <Timer className="w-5 h-5" />
            Request Extension
          </Button>
        )}

        {!extensionAvailable && (
          <div className="flex-1 h-12 bg-[#F3F4F6] text-[#94a3b8] font-medium rounded-[14px] flex items-center justify-center gap-2 text-sm">
            <Timer className="w-4 h-4" />
            Extension window closed
          </div>
        )}
      </div>
    </div>
  );
}

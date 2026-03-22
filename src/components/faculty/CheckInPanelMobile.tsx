'use client';

import { MapPin, Users, UserCheck, Monitor, Wifi, PlayCircle, ChevronRight, Navigation } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ScheduleItem, Modality } from '@/lib/mock-data';

const modalityConfig: Record<Modality, { icon: React.ElementType; label: string; activeClass: string; btnLabel: string }> = {
  f2f:     { icon: UserCheck, label: 'F2F',    activeClass: 'bg-white text-[#001c43]',   btnLabel: 'Start Face-to-Face Class' },
  blended: { icon: Monitor,   label: 'Hybrid', activeClass: 'bg-[#8a38f5] text-white',   btnLabel: 'Start Blended Class' },
  online:  { icon: Wifi,      label: 'Online', activeClass: 'bg-[#50a6a7] text-white',   btnLabel: 'Start Online Class' },
};

export default function CheckInPanelMobile({
  selectedClass,
  selectedModality,
  onModalityChange,
  onStartClass,
  onDeclareEnRoute,
}: {
  selectedClass: ScheduleItem;
  selectedModality: Modality;
  onModalityChange: (m: Modality) => void;
  onStartClass: () => void;
  onDeclareEnRoute?: () => void;
}) {
  return (
    <div className="bg-[#001c43] rounded-[20px] px-5 py-5">
      {/* Top row */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-white/60 text-[10px] font-bold tracking-widest uppercase">Check-In</span>
        <Badge className="bg-white/15 text-white border-0 text-xs hover:bg-white/15">Upcoming</Badge>
      </div>

      {/* Course info */}
      <h2 className="text-white font-bold text-2xl leading-snug mb-3">
        {selectedClass.code} — {selectedClass.name}
      </h2>
      <div className="flex items-center gap-4 text-white/60 text-xs">
        <span className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          {selectedClass.room}
        </span>
        <span className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5" />
          {selectedClass.section}
        </span>
        <span className="flex items-center gap-1">
          <UserCheck className="w-3.5 h-3.5" />
          {selectedClass.students}
        </span>
        <span className="text-white/40">{selectedClass.time}</span>
      </div>

      {/* Divider */}
      <div className="border-t border-white/10 my-4" />

      {/* Modality */}
      <span className="text-white/50 text-[10px] uppercase tracking-widest font-bold block mb-3">Class Modality</span>

      <div className="flex gap-2">
        {(['f2f', 'blended', 'online'] as Modality[]).map((m) => {
          const cfg = modalityConfig[m];
          const active = selectedModality === m;
          return (
            <button
              key={m}
              onClick={() => onModalityChange(m)}
              className={cn(
                'flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 transition-colors',
                active ? cfg.activeClass : 'bg-white/10 text-white/60 hover:bg-white/20',
              )}
            >
              <cfg.icon className="w-4 h-4" />
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Start button */}
      <button
        onClick={onStartClass}
        className="mt-4 w-full h-12 bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
      >
        <PlayCircle className="w-5 h-5" />
        {modalityConfig[selectedModality].btnLabel}
        <ChevronRight className="w-4 h-4" />
      </button>
      {onDeclareEnRoute && (
        <button
          onClick={onDeclareEnRoute}
          className="mt-2 w-full h-10 bg-transparent hover:bg-white/10 border border-[#f97316]/60 text-[#f97316] font-medium rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
        >
          <Navigation className="w-4 h-4" />
          Declare En Route / Late
        </button>
      )}
    </div>
  );
}

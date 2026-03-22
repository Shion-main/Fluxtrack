'use client';

import { MapPin, Users, UserCheck, Clock, Monitor, Wifi, PlayCircle, ChevronRight, Navigation } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { ScheduleItem, Modality } from '@/lib/mock-data';

const modalityConfig: Record<Modality, { icon: React.ElementType; label: string; activeClass: string; btnLabel: string }> = {
  f2f:     { icon: UserCheck, label: 'F2F',     activeClass: 'data-[state=active]:bg-[#001c43] data-[state=active]:text-white', btnLabel: 'Start Face-to-Face Class' },
  blended: { icon: Monitor,   label: 'Blended', activeClass: 'data-[state=active]:bg-[#8a38f5] data-[state=active]:text-white', btnLabel: 'Start Blended Class' },
  online:  { icon: Wifi,      label: 'Online',  activeClass: 'data-[state=active]:bg-[#50a6a7] data-[state=active]:text-white', btnLabel: 'Start Online Class' },
};

export default function CheckInPanel({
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
    <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px] flex flex-col">
      {/* Header */}
      <div className="h-[49.8px] px-5 flex items-center justify-between border-b border-[#e2e8f0]">
        <span className="text-[10px] font-bold tracking-widest text-[#64748b] uppercase">Check-In</span>
        <Badge className="bg-[#ECFDF5] text-[#1A7A4A] border-0 text-xs hover:bg-[#ECFDF5]">Upcoming</Badge>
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
        </div>

        <div className="border-t border-[#e2e8f0] mt-4 mb-4" />

        <span className="text-[10px] font-bold tracking-widest text-[#64748b] uppercase block mb-3">Class Modality</span>

        <Tabs value={selectedModality} onValueChange={(v) => onModalityChange(v as Modality)}>
          <TabsList className="bg-[#F3F4F6] p-1 rounded-xl w-full h-auto">
            {(['f2f', 'blended', 'online'] as Modality[]).map((m) => {
              const cfg = modalityConfig[m];
              return (
                <TabsTrigger
                  key={m}
                  value={m}
                  className={cn(
                    'flex-1 rounded-lg text-sm font-medium py-2 gap-1.5',
                    cfg.activeClass,
                  )}
                >
                  <cfg.icon className="w-4 h-4" />
                  {cfg.label}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-[#e2e8f0] flex flex-col gap-2">
        <Button
          onClick={onStartClass}
          className="w-full h-12 bg-[#001c43] hover:bg-[#0F2D5E] text-white font-semibold rounded-[14px] flex items-center justify-center gap-2"
        >
          <PlayCircle className="w-5 h-5" />
          {modalityConfig[selectedModality].btnLabel}
          <ChevronRight className="w-4 h-4" />
        </Button>
        {onDeclareEnRoute && (
          <Button
            onClick={onDeclareEnRoute}
            variant="outline"
            className="w-full h-10 border-[#f97316] text-[#f97316] hover:bg-[#FFF7ED] hover:text-[#f97316] font-medium rounded-[14px] flex items-center justify-center gap-2"
          >
            <Navigation className="w-4 h-4" />
            Declare En Route / Late
          </Button>
        )}
      </div>
    </div>
  );
}

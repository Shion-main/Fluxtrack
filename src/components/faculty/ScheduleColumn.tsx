'use client';

import { CalendarDays, MapPin, Users, UserCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import ModalityBadge from '@/components/shared/ModalityBadge';
import { cn } from '@/lib/utils';
import type { ScheduleItem } from '@/lib/mock-data';

export default function ScheduleColumn({
  schedule,
  selectedId,
  onSelect,
}: {
  schedule: ScheduleItem[];
  selectedId: number;
  onSelect: (item: ScheduleItem) => void;
}) {
  return (
    <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px] overflow-hidden">
      {/* Header */}
      <div className="h-[49.8px] px-5 flex items-center justify-between border-b border-[#e2e8f0] shrink-0">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[#64748b]" />
          <span className="text-sm font-semibold text-[#001c43]">Today&apos;s Schedule</span>
        </div>
        <Badge className="bg-[#EEF4FF] text-[#1A4B9C] border-0 text-xs hover:bg-[#EEF4FF]">
          {schedule.length} classes
        </Badge>
      </div>

      {/* Card list — scrollable */}
      <div className="flex flex-col gap-3 p-4 overflow-y-auto max-h-[calc(100vh-280px)]">
        {schedule.map((item) => {
          const isSelected = item.id === selectedId;

          if (isSelected) {
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item)}
                className="bg-[#001c43] rounded-2xl px-4 py-4 cursor-pointer text-left"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-white/70 text-[11px]">{item.time}</span>
                  <ModalityBadge modality={item.modality} dark />
                </div>
                <p className="text-white font-semibold text-sm">
                  {item.code}: {item.name}
                </p>
                <div className="flex items-center gap-3 text-white/60 text-[11px] mt-2">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {item.room}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {item.section}
                  </span>
                  <span className="flex items-center gap-1">
                    <UserCheck className="w-3 h-3" />
                    {item.students}
                  </span>
                </div>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className="bg-white border border-[#e2e8f0] rounded-2xl px-4 py-4 cursor-pointer text-left transition-colors hover:bg-[#F8FAFC]"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[#64748b] text-[11px]">{item.time}</span>
                <ModalityBadge modality={item.modality} />
              </div>
              <p className="text-[#001c43] font-semibold text-sm">
                {item.code}: {item.name}
              </p>
              <div className="flex items-center gap-3 text-[#94a3b8] text-[11px] mt-2">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {item.room}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {item.section}
                </span>
                <span className="flex items-center gap-1">
                  <UserCheck className="w-3 h-3" />
                  {item.students}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

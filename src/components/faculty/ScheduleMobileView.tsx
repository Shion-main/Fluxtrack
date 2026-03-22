'use client';

import { MapPin, Users, UserCheck } from 'lucide-react';
import ModalityBadge from '@/components/shared/ModalityBadge';
import type { ScheduleItem } from '@/lib/mock-data';

export default function ScheduleMobileView({
  schedule,
}: {
  schedule: ScheduleItem[];
}) {
  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <span className="text-[#001c43] font-bold text-xl">Today&apos;s Schedule</span>
        <span className="text-[#2A7DE1] text-sm font-medium cursor-pointer">View Calendar</span>
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-3">
        {schedule.map((item, idx) => {
          if (idx === 0) {
            return (
              <div key={item.id} className="bg-[#001c43] rounded-[14px] px-4 py-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white/70 text-xs">{item.time}</span>
                  <ModalityBadge modality={item.modality} dark />
                </div>
                <p className="text-white font-semibold text-base">
                  {item.code} — {item.name}
                </p>
                <div className="flex items-center gap-3 text-white/60 text-xs mt-1.5">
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
              </div>
            );
          }

          return (
            <div
              key={item.id}
              className="bg-white rounded-[14px] px-4 py-3 shadow-sm border border-[#e2e8f0]"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[#64748b] text-xs">{item.time}</span>
                <ModalityBadge modality={item.modality} />
              </div>
              <p className="text-[#001c43] font-semibold text-sm">{item.name}</p>
              <div className="flex items-center gap-3 text-[#94a3b8] text-xs mt-1.5">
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
            </div>
          );
        })}
      </div>
    </div>
  );
}

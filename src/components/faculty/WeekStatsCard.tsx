'use client';

import { Progress } from '@/components/ui/progress';
import { mockWeekStats } from '@/lib/mock-data';

export default function WeekStatsCard() {
  const pct = Math.round((mockWeekStats.classesHeld / mockWeekStats.totalClasses) * 100);

  return (
    <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px]">
      <div className="h-[49.8px] px-5 flex items-center border-b border-[#e2e8f0]">
        <span className="text-sm font-semibold text-[#001c43]">This Week</span>
      </div>

      <div className="px-5 py-4 flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[#64748b] text-sm">Classes Held</span>
            <span className="text-[#001c43] font-semibold text-sm">
              {mockWeekStats.classesHeld}/{mockWeekStats.totalClasses}
            </span>
          </div>
          <Progress value={pct} className="h-1.5 [&>div]:bg-[#22c55e]" />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[#64748b] text-sm">Hours Logged</span>
          <span className="text-[#001c43] font-semibold text-sm">{mockWeekStats.hoursLogged} hrs</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[#64748b] text-sm">On-time Rate</span>
          <span className="text-[#22c55e] font-semibold text-sm">{mockWeekStats.onTimeRate}%</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[#64748b] text-sm">Modality Match</span>
          <span className="text-[#001c43] font-semibold text-sm">{mockWeekStats.modalityMatch}%</span>
        </div>
      </div>
    </div>
  );
}

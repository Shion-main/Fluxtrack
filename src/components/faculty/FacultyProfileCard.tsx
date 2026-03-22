'use client';

import { mockFaculty, mockTodayStats } from '@/lib/mock-data';

export default function FacultyProfileCard({
  variant = 'desktop',
}: {
  variant?: 'desktop' | 'mobile';
}) {
  if (variant === 'mobile') {
    return (
      <div className="bg-[#001c43] rounded-[20px] px-5 py-5">
        {/* Profile row */}
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-[#2A7DE1] rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0">
            {mockFaculty.initials}
          </div>
          <div>
            <p className="text-white font-bold text-sm">{mockFaculty.name}</p>
            <p className="text-white/60 text-xs">{mockFaculty.id}</p>
          </div>
        </div>

        {/* Red divider */}
        <div className="border-b border-[#e50019]/60 mt-3 mb-4" />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white/10 rounded-xl py-3 flex flex-col items-center gap-1">
            <span className="text-white font-bold text-2xl">{mockTodayStats.today}</span>
            <span className="text-white/50 text-[10px] font-semibold tracking-wide">TODAY</span>
          </div>
          <div className="bg-white/10 rounded-xl py-3 flex flex-col items-center gap-1">
            <span className="text-[#22c55e] font-bold text-2xl">{mockTodayStats.onTimeRate}%</span>
            <span className="text-white/50 text-[10px] font-semibold tracking-wide">ON-TIME</span>
          </div>
          <div className="bg-white/10 rounded-xl py-3 flex flex-col items-center gap-1">
            <span className="text-white font-bold text-2xl">{mockTodayStats.absent}</span>
            <span className="text-white/50 text-[10px] font-semibold tracking-wide">GHOSTED</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#001c43] rounded-card overflow-hidden">
      {/* Profile row */}
      <div className="px-5 py-4 flex items-center gap-3 border-b border-white/10">
        <div className="w-10 h-10 bg-[#2A7DE1] rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0">
          {mockFaculty.initials}
        </div>
        <div>
          <p className="text-white font-semibold text-sm">{mockFaculty.name}</p>
          <p className="text-white/60 text-xs">{mockFaculty.id}</p>
        </div>
      </div>

      {/* Red divider */}
      <div className="border-b border-[#e50019]/60 mx-5" />

      {/* Stats */}
      <div className="px-5 py-4 grid grid-cols-3">
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-white font-bold text-xl">{mockTodayStats.today}</span>
          <span className="text-white/50 text-[10px] font-semibold tracking-wide">TODAY</span>
        </div>
        <div className="flex flex-col items-center gap-0.5 border-x border-white/10">
          <span className="text-[#22c55e] font-bold text-xl">{mockTodayStats.onTimeRate}%</span>
          <span className="text-white/50 text-[10px] font-semibold tracking-wide">ON-TIME</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-white font-bold text-xl">{mockTodayStats.absent}</span>
          <span className="text-white/50 text-[10px] font-semibold tracking-wide">ABSENT</span>
        </div>
      </div>
    </div>
  );
}

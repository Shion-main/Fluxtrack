'use client';

import { Clock, Building2, Bell } from 'lucide-react';
import WLANChip from '@/components/shared/WLANChip';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function TopBar({
  greeting,
  facultyName,
  department,
  wlanConnected,
  notificationCount = 0,
  currentTime,
  currentDate,
}: {
  greeting: string;
  facultyName: string;
  department: string;
  wlanConnected: boolean;
  notificationCount?: number;
  currentTime: string;
  currentDate: string;
}) {
  return (
    <header className="w-full h-16 bg-white border-b border-gray-200 px-6 hidden lg:flex items-center justify-between shadow-sm">
      <div>
        <p className="text-[#001c43] font-semibold text-lg">
          {greeting}, {facultyName}
        </p>
        <div className="flex items-center gap-3 text-[#64748b] text-xs mt-0.5">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {currentTime}
          </span>
          <span>&middot;</span>
          <span>{currentDate}</span>
          <span className="flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5" />
            {department}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <WLANChip connected={wlanConnected} />
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" aria-label="Notifications" className="relative p-2 rounded-lg hover:bg-gray-100">
                <Bell className="w-5 h-5 text-[#64748b]" />
                {notificationCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#e50019] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {notificationCount}
                  </span>
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent>Notifications</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </header>
  );
}

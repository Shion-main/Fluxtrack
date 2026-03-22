'use client';

import { Shield, Bell } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function MobileTopBar({
  title,
  notificationCount = 0,
}: {
  title: string;
  notificationCount?: number;
}) {
  return (
    <header className="w-full h-14 bg-white border-b border-gray-100 px-4 flex items-center justify-between lg:hidden">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-[#001c43] rounded-lg flex items-center justify-center">
          <Shield className="w-4 h-4 text-white" />
        </div>
      </div>

      <span className="text-[#001c43] font-semibold text-base">{title}</span>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" aria-label="Notifications" className="relative p-1.5 rounded-lg">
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
    </header>
  );
}

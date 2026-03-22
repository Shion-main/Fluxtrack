'use client';

import {
  Home,
  Calendar,
  Activity,
  Settings,
  ClipboardList,
  Map,
  Bell,
  Building2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type Tab = { key: string; icon: React.ElementType; label: string };

const tabsByRole: Record<string, Tab[]> = {
  faculty: [
    { key: 'home', icon: Home, label: 'Home' },
    { key: 'schedule', icon: Calendar, label: 'Schedule' },
    { key: 'activity', icon: Activity, label: 'History' },
    { key: 'settings', icon: Settings, label: 'Settings' },
  ],
  checker: [
    { key: 'checklist', icon: ClipboardList, label: 'Checklist' },
    { key: 'map', icon: Map, label: 'Map' },
    { key: 'assist', icon: Bell, label: 'Assist' },
  ],
  guard: [
    { key: 'rooms', icon: Building2, label: 'Rooms' },
    { key: 'notifications', icon: Bell, label: 'Alerts' },
  ],
};

export default function MobileBottomNav({
  activeTab,
  onTabChange,
  role,
}: {
  activeTab: string;
  onTabChange: (tab: string) => void;
  role: 'faculty' | 'checker' | 'guard';
}) {
  const tabs = tabsByRole[role] ?? tabsByRole.faculty;

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 flex items-center pb-[env(safe-area-inset-bottom)] lg:hidden z-50">
      {tabs.map((tab) => {
        const active = activeTab === tab.key;

        return (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2"
          >
            {active ? (
              <div className="w-12 h-12 bg-[#001c43] rounded-2xl flex items-center justify-center">
                <tab.icon className="w-5 h-5 text-white" />
              </div>
            ) : (
              <tab.icon className="w-5 h-5 text-[#9CA3AF]" />
            )}
            <span
              className={cn(
                'text-[10px]',
                active ? 'text-[#001c43] font-medium' : 'text-[#9CA3AF]',
              )}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

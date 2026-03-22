'use client';

import Image from 'next/image';
import {
  LayoutDashboard,
  Activity,
  Calendar,
  BookOpen,
  AlertCircle,
  Users,
  BarChart2,
  ClipboardList,
  Download,
  User,
  Settings,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

type NavItem = { label: string; icon: React.ElementType; key: string };

const navByRole: Record<string, NavItem[]> = {
  faculty: [
    { label: 'Dashboard', icon: LayoutDashboard, key: 'dashboard' },
    { label: 'Attendance History', icon: Activity, key: 'activity' },
    { label: 'Schedule', icon: Calendar, key: 'schedule' },
  ],
  ifo: [
    { label: 'Dashboard', icon: LayoutDashboard, key: 'dashboard' },
    { label: 'Bookings', icon: BookOpen, key: 'bookings' },
    { label: 'Disputes', icon: AlertCircle, key: 'disputes' },
    { label: 'Staff', icon: Users, key: 'staff' },
    { label: 'Reports', icon: BarChart2, key: 'reports' },
  ],
  hr: [
    { label: 'Attendance', icon: ClipboardList, key: 'attendance' },
    { label: 'Payroll Periods', icon: Calendar, key: 'payroll' },
    { label: 'Export History', icon: Download, key: 'exports' },
  ],
};

const settingsItems: NavItem[] = [
  { label: 'Profile', icon: User, key: 'profile' },
];

export default function Sidebar({
  activeItem,
  onNavigate,
  role = 'faculty',
}: {
  activeItem: string;
  onNavigate: (item: string) => void;
  role?: 'faculty' | 'ifo' | 'hr';
}) {
  const mainItems = navByRole[role] ?? navByRole.faculty;

  const renderItem = (item: NavItem) => {
    const active = activeItem === item.key;
    return (
      <button
        key={item.key}
        onClick={() => onNavigate(item.key)}
        className={cn(
          'w-full h-10 px-3 flex items-center gap-3 rounded-lg text-sm transition-colors cursor-pointer',
          active
            ? 'bg-[#001c43] text-white font-medium'
            : 'text-[#64748b] hover:bg-[#F1F5F9] hover:text-[#001c43]',
        )}
      >
        <item.icon className="w-4 h-4" />
        {item.label}
      </button>
    );
  };

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-56 bg-white z-40">
      {/* Logo */}
      <div className="px-4 pt-5 pb-4">
        <div className="flex items-center gap-2">
          <Image
            src="/Mapua favicon.png"
            alt="MMCM"
            width={32}
            height={32}
            className="w-8 h-8 rounded-lg"
          />
          <span className="text-[#2A7DE1] font-bold text-lg tracking-tight">FluxTrack</span>
        </div>
        <Separator className="border-gray-100 mt-4" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
        <span className="text-[10px] font-semibold text-[#94a3b8] uppercase tracking-widest mb-2 px-1">
          Main Menu
        </span>
        {mainItems.map(renderItem)}

        <Separator className="my-3" />

        <span className="text-[10px] font-semibold text-[#94a3b8] uppercase tracking-widest mb-2 px-1">
          Settings
        </span>
        {settingsItems.map(renderItem)}
      </nav>

      {/* Sign Out */}
      <div className="px-3 pb-5 border-t border-gray-100 pt-3">
        <button
          onClick={() => onNavigate('logout')}
          className="w-full h-10 px-3 flex items-center gap-3 rounded-lg text-sm text-[#e50019] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-[#e50019]" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

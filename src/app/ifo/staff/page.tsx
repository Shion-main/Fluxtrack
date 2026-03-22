'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileTopBar from '@/components/layout/MobileTopBar';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { mockIFOAdmin } from '@/lib/mock-data';

const ifoNavItems = [
  { href: '/ifo', label: 'Rooms' },
  { href: '/ifo/bookings', label: 'Bookings' },
  { href: '/ifo/disputes', label: 'Disputes' },
  { href: '/ifo/staff', label: 'Staff' },
  { href: '/ifo/reports', label: 'Reports' },
];

type StaffMember = {
  id: number;
  name: string;
  role: 'Checker' | 'Guard' | 'IFO';
  floor: string;
  shift: string;
  status: 'On Duty' | 'Off Duty';
  contact: string;
};

const staffData: StaffMember[] = [
  { id: 1, name: 'Alex Lim', role: 'Checker', floor: '3rd Floor', shift: '7:00 AM – 3:00 PM', status: 'On Duty', contact: 'alex.lim@mcm.edu' },
  { id: 2, name: 'Officer Cruz', role: 'Guard', floor: '3rd Floor', shift: '7:00 AM – 7:00 PM', status: 'On Duty', contact: 'o.cruz@mcm.edu' },
  { id: 3, name: 'Maria Santos', role: 'IFO', floor: 'Admin Office', shift: '8:00 AM – 5:00 PM', status: 'On Duty', contact: 'maria.santos@mcm.edu' },
  { id: 4, name: 'James Reyes', role: 'Checker', floor: '4th Floor', shift: '7:00 AM – 3:00 PM', status: 'On Duty', contact: 'j.reyes@mcm.edu' },
  { id: 5, name: 'Officer Mendoza', role: 'Guard', floor: '4th Floor', shift: '7:00 AM – 7:00 PM', status: 'On Duty', contact: 'o.mendoza@mcm.edu' },
  { id: 6, name: 'Patricia Lopez', role: 'IFO', floor: 'Admin Office', shift: '8:00 AM – 5:00 PM', status: 'Off Duty', contact: 'p.lopez@mcm.edu' },
  { id: 7, name: 'Daniel Garcia', role: 'Checker', floor: '5th Floor', shift: '3:00 PM – 11:00 PM', status: 'Off Duty', contact: 'd.garcia@mcm.edu' },
  { id: 8, name: 'Officer Tan', role: 'Guard', floor: '5th Floor', shift: '7:00 PM – 7:00 AM', status: 'Off Duty', contact: 'o.tan@mcm.edu' },
];

const statusFilters = ['All', 'On Duty', 'Off Duty'] as const;

export default function StaffPage() {
  const pathname = usePathname();
  const router = useRouter();
  const [filter, setFilter] = useState<string>('All');

  const filtered = filter === 'All'
    ? staffData
    : staffData.filter((s) => s.status === filter);

  return (
    <div className="flex h-screen bg-[#F3F4F6]">
      <Sidebar role="ifo" activeItem="staff" onNavigate={(item) => {
        switch (item) {
          case 'dashboard': router.push('/ifo'); break;
          case 'bookings': router.push('/ifo/bookings'); break;
          case 'disputes': router.push('/ifo/disputes'); break;
          case 'staff': router.push('/ifo/staff'); break;
          case 'reports': router.push('/ifo/reports'); break;
          case 'profile':
          case 'preferences': toast.info('Coming soon'); break;
          case 'logout': toast.info('Signed out of FluxTrack'); router.push('/login'); break;
        }
      }} />

      <div className="flex-1 lg:ml-56 flex flex-col overflow-hidden">
        <MobileTopBar title="Staff Directory" />

        <div className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white border-b border-gray-200 overflow-x-auto">
          {ifoNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap',
                pathname === item.href
                  ? 'bg-[#001c43] text-white'
                  : 'bg-[#F3F4F6] text-[#64748b]',
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <TopBar
          greeting="Good Morning"
          facultyName={mockIFOAdmin.name}
          department="IFO Administration"
          wlanConnected={true}
          notificationCount={0}
          currentTime="08:00:00 AM"
          currentDate="Tuesday, February 24, 2026"
        />

        <div className="p-5 flex flex-col gap-4 flex-1 overflow-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-[#001c43] font-bold text-xl">Staff Directory</h1>
            <span className="text-[#94a3b8] text-sm">
              Showing {filtered.length} of {staffData.length}
            </span>
          </div>

          {/* Filter pills */}
          <div className="flex items-center gap-2">
            {statusFilters.map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors',
                  filter === s ? 'bg-[#001c43] text-white' : 'bg-[#F3F4F6] text-[#64748b]',
                )}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Table */}
          <div className="bg-white rounded-card shadow-card border border-[#e2e8f0]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Floor Assignment</TableHead>
                  <TableHead>Shift</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Contact</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium text-[#374151]">{s.name}</TableCell>
                    <TableCell className="text-[#374151]">{s.role}</TableCell>
                    <TableCell className="text-[#374151]">{s.floor}</TableCell>
                    <TableCell className="text-[#374151]">{s.shift}</TableCell>
                    <TableCell>
                      <Badge className={cn(
                        'text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full',
                        s.status === 'On Duty'
                          ? 'bg-[#1A7A4A] text-white'
                          : 'bg-gray-200 text-gray-600',
                      )}>
                        {s.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[#64748b] text-sm">{s.contact}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileTopBar from '@/components/layout/MobileTopBar';
import { Card, CardContent } from '@/components/ui/card';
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

const stats = [
  { label: 'Total Sessions Today', value: '24' },
  { label: 'Avg Duration', value: '82 min' },
  { label: 'On-Time Rate', value: '91%' },
  { label: 'Rooms Active', value: '8/12' },
];

type SessionLog = {
  id: number;
  date: string;
  faculty: string;
  course: string;
  room: string;
  duration: string;
  status: 'completed' | 'early-end' | 'absent';
};

const sessionLogs: SessionLog[] = [
  { id: 1, date: 'Feb 24, 2026', faculty: 'Dr. Dellosa', course: 'AWS103', room: '302', duration: '88 min', status: 'completed' },
  { id: 2, date: 'Feb 24, 2026', faculty: 'Prof. Santos', course: 'IS114', room: '304', duration: '90 min', status: 'completed' },
  { id: 3, date: 'Feb 24, 2026', faculty: 'Prof. Cruz', course: 'IS134', room: '303', duration: '22 min', status: 'early-end' },
  { id: 4, date: 'Feb 24, 2026', faculty: 'Dr. Reyes', course: 'CS101', room: '405', duration: '85 min', status: 'completed' },
  { id: 5, date: 'Feb 24, 2026', faculty: 'Prof. Lopez', course: 'IT301', room: '402', duration: '0 min', status: 'absent' },
  { id: 6, date: 'Feb 24, 2026', faculty: 'Dr. Tan', course: 'CS301', room: '405', duration: '88 min', status: 'completed' },
  { id: 7, date: 'Feb 24, 2026', faculty: 'Prof. Garcia', course: 'IS201', room: '401', duration: '90 min', status: 'completed' },
  { id: 8, date: 'Feb 24, 2026', faculty: 'Dr. Mendoza', course: 'CS201', room: '402', duration: '96 min', status: 'completed' },
  { id: 9, date: 'Feb 24, 2026', faculty: 'Prof. Rivera', course: 'IT201', room: '301', duration: '45 min', status: 'early-end' },
  { id: 10, date: 'Feb 24, 2026', faculty: 'Dr. Aquino', course: 'CS401', room: '406', duration: '88 min', status: 'completed' },
];

const statusColors: Record<string, string> = {
  completed: 'bg-gray-200 text-gray-600',
  'early-end': 'bg-[#f97316] text-white',
  absent: 'bg-[#e50019] text-white',
};

const statusLabels: Record<string, string> = {
  completed: 'COMPLETED',
  'early-end': 'EARLY END',
  absent: 'ABSENT',
};

export default function ReportsPage() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="flex h-screen bg-[#F3F4F6]">
      <Sidebar role="ifo" activeItem="reports" onNavigate={(item) => {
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
        <MobileTopBar title="Reports" />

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
          <h1 className="text-[#001c43] font-bold text-xl">Reports Dashboard</h1>

          {/* Stats cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <Card key={stat.label} className="border border-[#e2e8f0] shadow-card rounded-card">
                <CardContent className="p-5">
                  <p className="text-[#001c43] text-3xl font-bold">{stat.value}</p>
                  <p className="text-[#64748b] text-sm mt-1">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Session Log */}
          <div className="flex items-center justify-between">
            <h2 className="text-[#001c43] font-semibold text-lg">Today&apos;s Session Log</h2>
            <span className="text-[#94a3b8] text-sm">{sessionLogs.length} sessions</span>
          </div>

          <div className="bg-white rounded-card shadow-card border border-[#e2e8f0]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Faculty</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessionLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-[#374151] text-sm">{log.date}</TableCell>
                    <TableCell className="text-[#374151] text-sm font-medium">{log.faculty}</TableCell>
                    <TableCell className="text-[#374151] text-sm">{log.course}</TableCell>
                    <TableCell className="text-[#374151] text-sm">{log.room}</TableCell>
                    <TableCell className="text-[#374151] text-sm">{log.duration}</TableCell>
                    <TableCell>
                      <Badge className={cn(
                        'text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full',
                        statusColors[log.status],
                      )}>
                        {statusLabels[log.status]}
                      </Badge>
                    </TableCell>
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

'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileTopBar from '@/components/layout/MobileTopBar';
import StatusBadge from '@/components/shared/StatusBadge';
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table';
import { mockHRAdmin } from '@/lib/mock-data';

type PayrollPeriod = {
  id: number;
  period: string;
  records: number;
  status: 'open' | 'soft-locked' | 'hard-locked';
  exported: string;
  lastModified: string;
};

const payrollPeriods: PayrollPeriod[] = [
  { id: 1, period: 'Feb 16–28, 2026', records: 148, status: 'open', exported: '—', lastModified: 'Feb 24, 2026' },
  { id: 2, period: 'Feb 1–15, 2026', records: 156, status: 'soft-locked', exported: 'CSV', lastModified: 'Feb 18, 2026' },
  { id: 3, period: 'Jan 16–31, 2026', records: 162, status: 'hard-locked', exported: 'CSV, PDF', lastModified: 'Feb 3, 2026' },
  { id: 4, period: 'Jan 1–15, 2026', records: 144, status: 'hard-locked', exported: 'CSV, PDF', lastModified: 'Jan 19, 2026' },
  { id: 5, period: 'Dec 16–31, 2025', records: 130, status: 'hard-locked', exported: 'CSV', lastModified: 'Jan 5, 2026' },
  { id: 6, period: 'Dec 1–15, 2025', records: 138, status: 'hard-locked', exported: 'CSV, PDF', lastModified: 'Dec 19, 2025' },
];

const statusKey: Record<string, string> = {
  open: 'upcoming',
  'soft-locked': 'soft-locked',
  'hard-locked': 'hard-locked',
};

export default function PayrollPage() {
  const router = useRouter();

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden">
      <Sidebar role="hr" activeItem="payroll" onNavigate={(item) => {
        switch (item) {
          case 'attendance': router.push('/hr'); break;
          case 'payroll': router.push('/hr/payroll'); break;
          case 'exports': router.push('/hr/exports'); break;
          case 'profile':
          case 'preferences': toast.info('Coming soon'); break;
          case 'logout': toast.info('Signed out of FluxTrack'); router.push('/login'); break;
        }
      }} />

      <div className="flex-1 lg:ml-56 flex flex-col overflow-hidden">
        <MobileTopBar title="Payroll Periods" />
        <TopBar
          greeting="Good Morning"
          facultyName={mockHRAdmin.name}
          department="Human Resources"
          wlanConnected={true}
          notificationCount={0}
          currentTime="08:00:00 AM"
          currentDate="Tuesday, February 24, 2026"
        />

        <div className="p-5 flex flex-col gap-4 flex-1 overflow-auto">
          <h1 className="text-[#001c43] font-bold text-xl">Payroll Periods</h1>

          <div className="bg-white rounded-card shadow-card border border-[#e2e8f0]">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#e2e8f0]">
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Period</TableHead>
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Records</TableHead>
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Status</TableHead>
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Exported</TableHead>
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Last Modified</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payrollPeriods.map((p) => (
                  <TableRow key={p.id} className="border-b border-[#f1f5f9] hover:bg-gray-50">
                    <TableCell className="text-[#374151] text-sm px-4 py-3 font-medium">{p.period}</TableCell>
                    <TableCell className="text-[#374151] text-sm px-4 py-3">{p.records}</TableCell>
                    <TableCell className="px-4 py-3">
                      <StatusBadge status={statusKey[p.status]} />
                    </TableCell>
                    <TableCell className="text-[#374151] text-sm px-4 py-3">{p.exported}</TableCell>
                    <TableCell className="text-[#64748b] text-sm px-4 py-3">{p.lastModified}</TableCell>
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

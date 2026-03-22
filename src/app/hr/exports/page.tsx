'use client';

import { useRouter } from 'next/navigation';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileTopBar from '@/components/layout/MobileTopBar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { mockHRAdmin } from '@/lib/mock-data';

type ExportRecord = {
  id: number;
  date: string;
  exportedBy: string;
  period: string;
  format: 'CSV' | 'PDF';
  scope: string;
  records: number;
};

const exportHistory: ExportRecord[] = [
  { id: 1, date: 'Feb 18, 2026', exportedBy: 'Maria Cruz', period: 'Feb 1–15, 2026', format: 'CSV', scope: 'Full period', records: 156 },
  { id: 2, date: 'Feb 3, 2026', exportedBy: 'Maria Cruz', period: 'Jan 16–31, 2026', format: 'CSV', scope: 'Full period', records: 162 },
  { id: 3, date: 'Feb 3, 2026', exportedBy: 'Maria Cruz', period: 'Jan 16–31, 2026', format: 'PDF', scope: 'Full period', records: 162 },
  { id: 4, date: 'Jan 19, 2026', exportedBy: 'Juan Reyes', period: 'Jan 1–15, 2026', format: 'CSV', scope: 'IT Dept only', records: 48 },
  { id: 5, date: 'Jan 5, 2026', exportedBy: 'Maria Cruz', period: 'Dec 16–31, 2025', format: 'CSV', scope: 'Full period', records: 130 },
];

const formatColors: Record<string, string> = {
  CSV: 'bg-[#EEF4FF] text-[#1A4B9C]',
  PDF: 'bg-[#FEF2F2] text-[#e50019]',
};

export default function ExportsPage() {
  const router = useRouter();

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden">
      <Sidebar role="hr" activeItem="exports" onNavigate={(item) => {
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
        <MobileTopBar title="Export History" />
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
          <div className="flex items-center justify-between">
            <h1 className="text-[#001c43] font-bold text-xl">Export History</h1>
            <Button
              onClick={() => toast.info('Export modal coming soon')}
              className="bg-[#001c43] hover:bg-[#0F2D5E] text-white"
            >
              <Download className="w-4 h-4" />
              New Export
            </Button>
          </div>

          <div className="bg-white rounded-card shadow-card border border-[#e2e8f0]">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#e2e8f0]">
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Date</TableHead>
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Exported By</TableHead>
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Period</TableHead>
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Format</TableHead>
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Scope</TableHead>
                  <TableHead className="text-[#64748b] text-xs font-semibold uppercase tracking-wide h-10 px-4">Records</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exportHistory.map((e) => (
                  <TableRow key={e.id} className="border-b border-[#f1f5f9] hover:bg-gray-50">
                    <TableCell className="text-[#374151] text-sm px-4 py-3">{e.date}</TableCell>
                    <TableCell className="text-[#374151] text-sm px-4 py-3 font-medium">{e.exportedBy}</TableCell>
                    <TableCell className="text-[#374151] text-sm px-4 py-3">{e.period}</TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge className={cn(
                        'text-[11px] font-semibold tracking-wide px-2.5 py-1 rounded-full',
                        formatColors[e.format],
                      )}>
                        {e.format}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[#374151] text-sm px-4 py-3">{e.scope}</TableCell>
                    <TableCell className="text-[#374151] text-sm px-4 py-3">{e.records}</TableCell>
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

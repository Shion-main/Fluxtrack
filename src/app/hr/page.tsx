'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Download, X, Search, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileTopBar from '@/components/layout/MobileTopBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
  mockHRAdmin,
  mockAttendanceRecords,
  type AttendanceRecord,
  type LockStage,
} from '@/lib/mock-data';

const statusFilters = ['all', 'completed', 'early-end', 'absent', 'checker-flagged'];
const statusLabels: Record<string, string> = {
  all: 'All', completed: 'Completed', 'early-end': 'Early End',
  absent: 'Absent', 'checker-flagged': 'Flagged',
};
const depts = ['all', 'IT', 'CS', 'IS'];

const hrStatusStyle: Record<string, { dot: string; text: string; border: string; bg: string; label: string }> = {
  'completed':       { dot: 'bg-[#22c55e]', text: 'text-[#22c55e]', border: 'border-[#22c55e]/40', bg: 'bg-white', label: 'Completed' },
  'early-end':       { dot: 'bg-[#f97316]', text: 'text-[#f97316]', border: 'border-[#f97316]/40', bg: 'bg-white', label: 'Early End' },
  'absent':          { dot: 'bg-[#e50019]', text: 'text-[#e50019]', border: 'border-[#e50019]/40', bg: 'bg-white', label: 'Absent' },
  'checker-flagged': { dot: 'bg-[#e50019]', text: 'text-[#e50019]', border: 'border-[#e50019]/40', bg: 'bg-white', label: 'Flagged' },
};
const hrStatusFallback = { dot: 'bg-[#94a3b8]', text: 'text-[#94a3b8]', border: 'border-[#94a3b8]/40', bg: 'bg-white', label: 'Unknown' };

function HRStatusBadge({ status }: { status: string }) {
  const s = hrStatusStyle[status] ?? hrStatusFallback;
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border', s.border, s.text, s.bg)}>
      <span className={cn('w-2 h-2 rounded-full shrink-0', s.dot)} />
      {s.label}
    </span>
  );
}

export default function HRPage() {
  const router = useRouter();
  const [records] = useState<AttendanceRecord[]>(mockAttendanceRecords);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDept, setFilterDept] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [lockStage, setLockStage] = useState<LockStage>('unlocked');
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAmendModal, setShowAmendModal] = useState(false);
  const [amendJustification, setAmendJustification] = useState('');
  const [showHardLockModal, setShowHardLockModal] = useState(false);
  const [hardLockChecks, setHardLockChecks] = useState({ disputes: false, amendments: false, export: false });
  const softLockExpiry = 'Feb 26, 10:00 AM';

  const filtered = records.filter((r) => {
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (filterDept !== 'all' && r.dept !== filterDept) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!r.faculty.toLowerCase().includes(q) && !r.code.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const completed = records.filter((r) => r.status === 'completed').length;
  const earlyEnd = records.filter((r) => r.status === 'early-end').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const flagged = records.filter((r) => r.status === 'checker-flagged').length;
  const allHardChecked = hardLockChecks.disputes && hardLockChecks.amendments && hardLockChecks.export;

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden">
      <Sidebar role="hr" activeItem="attendance" onNavigate={(item) => {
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
        <MobileTopBar title="Attendance Records" />
        <TopBar
          greeting="Good Morning"
          facultyName={mockHRAdmin.name}
          department="Human Resources"
          wlanConnected={true}
          notificationCount={0}
          currentTime="08:00:00 AM"
          currentDate="Tuesday, February 24, 2026"
        />

        {/* Lock banner */}
        {lockStage === 'soft-locked' && (
          <div className="bg-[#FFFBEB] border-b border-[#D97706] px-6 py-2.5 flex items-center gap-3 text-sm shrink-0">
            <Lock className="w-4 h-4 text-[#D97706]" />
            <span className="text-[#92400E]">Soft Lock Active – Expires {softLockExpiry}</span>
            <span className="text-[#2A7DE1] text-xs ml-auto cursor-pointer hover:underline">View Payroll Periods</span>
          </div>
        )}
        {lockStage === 'hard-locked' && (
          <div className="bg-[#1F2937] text-white px-6 py-2.5 flex items-center gap-3 text-sm shrink-0">
            <Lock className="w-4 h-4" />
            Hard Locked – Finalized Mar 1, 2026 – No edits possible.
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-auto p-5">
          <div className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-[#001c43] font-bold text-lg">Attendance Records</h2>
                <div className="flex items-center gap-4 mt-1.5">
                  <span className="text-[#001c43] text-xs font-semibold">{records.length} total</span>
                  <span className="flex items-center gap-1 text-xs text-[#64748b]"><span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />{completed}</span>
                  <span className="flex items-center gap-1 text-xs text-[#64748b]"><span className="w-1.5 h-1.5 rounded-full bg-[#f97316]" />{earlyEnd}</span>
                  <span className="flex items-center gap-1 text-xs text-[#64748b]"><span className="w-1.5 h-1.5 rounded-full bg-[#e50019]" />{absent}</span>
                  <span className="flex items-center gap-1 text-xs text-[#64748b]"><span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />{flagged}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {lockStage === 'soft-locked' && (
                  <Button variant="destructive" size="sm" className="rounded-lg" onClick={() => setShowHardLockModal(true)}>
                    Finalize
                  </Button>
                )}
                <Button variant="outline" size="sm" className="rounded-lg" onClick={() => setShowExportModal(true)}>
                  <Download className="w-4 h-4" />
                  Export
                </Button>
              </div>
            </div>

            {/* Filters */}
            <div className="px-6 py-3 border-b border-[#e2e8f0] flex items-center gap-2 flex-wrap">
              {statusFilters.map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
                    filterStatus === s ? 'bg-[#001c43] text-white' : 'bg-[#F3F4F6] text-[#64748b] hover:bg-[#e2e8f0]',
                  )}
                >
                  {statusLabels[s]}
                </button>
              ))}
              <div className="w-px h-5 bg-[#e2e8f0] mx-1" />
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="border border-[#e2e8f0] rounded-full text-xs h-auto px-3 py-1.5 text-[#374151] bg-white w-auto">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Depts</SelectItem>
                  <SelectItem value="IT">IT</SelectItem>
                  <SelectItem value="CS">CS</SelectItem>
                  <SelectItem value="IS">IS</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative ml-auto">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94a3b8]" />
                <Input
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-44 h-8 text-xs pl-8 rounded-full border-[#e2e8f0]"
                />
              </div>
              <span className="text-[#94a3b8] text-[10px]">
                {filtered.length} of {records.length}
              </span>
            </div>

            {/* Table */}
            <div className="overflow-auto max-h-[calc(100vh-320px)]">
              <Table>
                <TableHeader className="sticky top-0 bg-white z-10">
                  <TableRow className="border-b border-[#e2e8f0]">
                    <TableHead className="text-[#94a3b8] text-[10px] font-semibold uppercase tracking-wider h-9 px-5">Date</TableHead>
                    <TableHead className="text-[#94a3b8] text-[10px] font-semibold uppercase tracking-wider h-9 px-5">Faculty</TableHead>
                    <TableHead className="text-[#94a3b8] text-[10px] font-semibold uppercase tracking-wider h-9 px-5">Course</TableHead>
                    <TableHead className="text-[#94a3b8] text-[10px] font-semibold uppercase tracking-wider h-9 px-5">Room</TableHead>
                    <TableHead className="text-[#94a3b8] text-[10px] font-semibold uppercase tracking-wider h-9 px-5">Duration</TableHead>
                    <TableHead className="text-[#94a3b8] text-[10px] font-semibold uppercase tracking-wider h-9 px-5">Modality</TableHead>
                    <TableHead className="text-[#94a3b8] text-[10px] font-semibold uppercase tracking-wider h-9 px-5">Status</TableHead>
                    {lockStage === 'soft-locked' && (
                      <TableHead className="text-[#94a3b8] text-[10px] font-semibold uppercase tracking-wider h-9 px-5" />
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r) => (
                    <TableRow
                      key={r.id}
                      onClick={() => setSelectedRecord(r)}
                      className={cn(
                        'hover:bg-[#F8FAFC] cursor-pointer border-b border-[#f1f5f9] transition-colors',
                        selectedRecord?.id === r.id && 'bg-[#F8FAFC]',
                      )}
                    >
                      <TableCell className="text-[#374151] text-sm px-5 py-3.5">{r.date}</TableCell>
                      <TableCell className="px-5 py-3.5">
                        <div>
                          <p className="text-[#001c43] text-sm font-medium">{r.faculty}</p>
                          <p className="text-[#94a3b8] text-[10px]">{r.dept}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-[#374151] text-sm px-5 py-3.5">{r.code}</TableCell>
                      <TableCell className="text-[#374151] text-sm px-5 py-3.5">{r.room}</TableCell>
                      <TableCell className="text-[#374151] text-sm px-5 py-3.5">{r.duration}</TableCell>
                      <TableCell className="px-5 py-3.5">
                        <span className={cn(
                          'text-[10px] font-medium px-2 py-0.5 rounded-full uppercase',
                          r.modality === 'f2f' && 'bg-[#001c43] text-white',
                          r.modality === 'blended' && 'bg-[#8a38f5] text-white',
                          r.modality === 'online' && 'bg-[#50a6a7] text-white',
                        )}>
                          {r.modality}
                        </span>
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <HRStatusBadge status={r.status} />
                          {r.hasDispute && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border border-[#D97706]/40 text-[#D97706]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                              Dispute
                            </span>
                          )}
                        </div>
                      </TableCell>
                      {lockStage === 'soft-locked' && (
                        <TableCell className="px-5 py-3.5">
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-[#D97706] text-[#D97706] hover:bg-[#FFFBEB] hover:text-[#D97706] rounded-lg text-xs"
                            onClick={(e) => { e.stopPropagation(); setSelectedRecord(r); setShowAmendModal(true); }}
                          >
                            Amend
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        {/* Detail Slide-over */}
        {selectedRecord && (
          <div className="fixed inset-y-0 right-0 w-full lg:w-[400px] bg-white shadow-2xl border-l border-[#e2e8f0] z-50 overflow-auto">
            <div className="px-6 py-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <button type="button" onClick={() => setSelectedRecord(null)} className="lg:hidden text-sm text-[#2A7DE1] hover:underline">
                  &larr; Back
                </button>
                <span className="text-[#001c43] font-bold text-base">Record Detail</span>
                <button type="button" onClick={() => setSelectedRecord(null)} className="p-1.5 hover:bg-[#F3F4F6] rounded-lg transition-colors hidden lg:block">
                  <X className="w-4 h-4 text-[#64748b]" />
                </button>
              </div>

              {/* Faculty + Status */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[#001c43] font-semibold text-lg">{selectedRecord.faculty}</p>
                  <p className="text-[#64748b] text-xs">{selectedRecord.code} &middot; {selectedRecord.dept}</p>
                </div>
                <HRStatusBadge status={selectedRecord.status} />
              </div>

              {selectedRecord.modality !== selectedRecord.scheduledModality && (
                <div className="bg-[#FFFBEB] border border-[#D97706]/30 rounded-xl p-3 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span className="text-xs text-[#92400E]">
                    Override: scheduled {selectedRecord.scheduledModality.toUpperCase()}, actual {selectedRecord.modality.toUpperCase()}
                  </span>
                </div>
              )}

              {/* Info grid */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: 'Date', value: selectedRecord.date },
                  { label: 'Room', value: selectedRecord.room },
                  { label: 'Duration', value: selectedRecord.duration },
                  { label: 'Modality', value: selectedRecord.modality.toUpperCase() },
                ].map((item) => (
                  <div key={item.label} className="bg-[#F8FAFC] rounded-xl p-3">
                    <span className="text-[#94a3b8] text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
                    <p className="text-[#001c43] text-sm font-medium mt-0.5">{item.value}</p>
                  </div>
                ))}
              </div>

              {/* Timeline */}
              <p className="text-[#001c43] text-sm font-semibold mb-3">Session Timeline</p>
              <div className="flex flex-col gap-3 border-l-2 border-[#e2e8f0] ml-2 pl-4 mb-5">
                {[
                  { color: 'bg-[#22c55e]', label: 'Scheduled Start', time: '8:00 AM' },
                  { color: 'bg-[#2A7DE1]', label: 'Actual Start', time: '8:02 AM' },
                  { color: 'bg-[#64748b]', label: 'End', time: '9:30 AM' },
                ].map((t) => (
                  <div key={t.label} className="relative">
                    <span className={cn('absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full', t.color)} />
                    <p className="text-[#94a3b8] text-[10px]">{t.label}</p>
                    <p className="text-[#001c43] text-sm font-medium">{t.time}</p>
                  </div>
                ))}
              </div>

              {/* Lock stage */}
              <div className="mb-5">
                <span className={cn(
                  'inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium border',
                  lockStage === 'unlocked' && 'border-gray-200 text-gray-500 bg-white',
                  lockStage === 'soft-locked' && 'border-[#D97706]/40 text-[#D97706] bg-white',
                  lockStage === 'hard-locked' && 'border-gray-700 text-white bg-[#1F2937]',
                )}>
                  <span className={cn('w-1.5 h-1.5 rounded-full', lockStage === 'unlocked' ? 'bg-gray-400' : lockStage === 'soft-locked' ? 'bg-[#D97706]' : 'bg-white')} />
                  {lockStage === 'unlocked' ? 'Unlocked' : lockStage === 'soft-locked' ? 'Soft Locked' : 'Hard Locked'}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2">
                {(selectedRecord.modality === 'f2f' || selectedRecord.modality === 'blended') && (
                  <Button variant="outline" size="sm" className="justify-start rounded-xl border-[#e2e8f0] text-[#64748b]" onClick={() => toast.info('Photo viewer coming soon')}>
                    View Photo
                  </Button>
                )}
                <Button variant="outline" size="sm" className="justify-start rounded-xl border-[#f97316]/40 text-[#f97316] hover:bg-[#FFF7ED] hover:text-[#f97316]" onClick={() => toast.success('Record flagged for IFO review')}>
                  Flag for IFO Review
                </Button>
                {lockStage === 'soft-locked' && (
                  <Button size="sm" className="justify-start rounded-xl bg-[#D97706] hover:bg-[#b45309] text-white" onClick={() => setShowAmendModal(true)}>
                    Request Amendment
                  </Button>
                )}
                {lockStage === 'hard-locked' && (
                  <p className="text-[#94a3b8] text-xs mt-1">No edits possible — record is finalized.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Export Modal */}
      <Dialog open={showExportModal} onOpenChange={setShowExportModal}>
        <DialogContent className="sm:max-w-md rounded-[16px] p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-[#e2e8f0]">
            <DialogTitle>Export Attendance Records</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-5 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-[#374151] mb-1 block">From</label>
                <Input type="date" defaultValue="2026-02-01" />
              </div>
              <div>
                <label className="text-sm font-medium text-[#374151] mb-1 block">To</label>
                <Input type="date" defaultValue="2026-02-28" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-[#374151] mb-2">Scope</p>
              <div className="flex gap-3">
                <label className="flex items-center gap-2 text-sm text-[#374151]">
                  <input type="radio" name="scope" defaultChecked className="accent-[#001c43]" /> Full period
                </label>
                <label className="flex items-center gap-2 text-sm text-[#374151]">
                  <input type="radio" name="scope" className="accent-[#001c43]" /> Filtered view
                </label>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-[#374151] mb-2">Format</p>
              <div className="flex gap-3">
                <label className="flex items-center gap-2 text-sm text-[#374151]">
                  <input type="radio" name="format" defaultChecked className="accent-[#001c43]" /> CSV
                </label>
                <label className="flex items-center gap-2 text-sm text-[#374151]">
                  <input type="radio" name="format" className="accent-[#001c43]" /> PDF
                </label>
              </div>
            </div>
            <div className="bg-[#FFFBEB] border border-[#D97706]/30 rounded-xl p-3 flex items-start gap-2">
              <Lock className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <span className="text-xs text-[#92400E]">
                Exporting applies a Soft Lock. You have 48 hours to make amendments.
              </span>
            </div>
          </div>
          <div className="px-6 pb-6 flex gap-2">
            <Button
              className="flex-1 bg-[#001c43] hover:bg-[#0F2D5E] text-white"
              onClick={() => { setLockStage('soft-locked'); setShowExportModal(false); toast.success('Records exported and soft-locked'); }}
            >
              Export &amp; Lock
            </Button>
            <Button variant="ghost" onClick={() => setShowExportModal(false)}>Cancel</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Amend Modal */}
      <Dialog open={showAmendModal} onOpenChange={setShowAmendModal}>
        <DialogContent className="sm:max-w-md rounded-[16px] p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-[#e2e8f0]">
            <DialogTitle>Request Amendment</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-5 flex flex-col gap-4">
            {selectedRecord && (
              <div className="bg-[#F3F4F6] rounded-xl p-3 text-sm">
                <p className="font-medium text-[#001c43]">{selectedRecord.faculty}</p>
                <p className="text-[#64748b] text-xs">{selectedRecord.code} &middot; {selectedRecord.date} &middot; {selectedRecord.duration}</p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-[#374151] mb-1 block">Amendment Type</label>
              <Select defaultValue="Change Status">
                <SelectTrigger className="w-full border border-gray-200 rounded-lg text-sm px-3 py-2 text-[#374151] bg-white h-auto">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Change Status">Change Status</SelectItem>
                  <SelectItem value="Correct Modality">Correct Modality</SelectItem>
                  <SelectItem value="Add Note">Add Note</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-[#374151] mb-1 block">
                Justification (required — permanently attached to record)
              </label>
              <Textarea
                rows={4}
                value={amendJustification}
                onChange={(e) => setAmendJustification(e.target.value)}
                placeholder="Explain the amendment..."
                className="resize-none"
              />
            </div>
          </div>
          <div className="px-6 pb-6 flex gap-2">
            <Button
              className="flex-1 bg-[#D97706] hover:bg-[#b45309] text-white"
              disabled={!amendJustification.trim()}
              onClick={() => { setShowAmendModal(false); setAmendJustification(''); toast.success('Amendment attached to record'); }}
            >
              Submit Amendment
            </Button>
            <Button variant="ghost" onClick={() => { setShowAmendModal(false); setAmendJustification(''); }}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Hard Lock Modal */}
      <Dialog open={showHardLockModal} onOpenChange={setShowHardLockModal}>
        <DialogContent className="sm:max-w-md rounded-[16px] p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-[#e2e8f0]">
            <DialogTitle>Finalize Payroll Period</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-5 flex flex-col gap-4">
            <div className="bg-[#FEF2F2] border border-[#e50019]/30 rounded-xl p-4">
              <p className="text-sm text-[#e50019] font-semibold">
                This action is IRREVERSIBLE. Hard-locked records cannot be edited by anyone.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={hardLockChecks.disputes}
                  onCheckedChange={(v) => setHardLockChecks((p) => ({ ...p, disputes: v === true }))}
                />
                <span className="text-sm text-[#374151]">All disputes resolved (0 open)</span>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={hardLockChecks.amendments}
                  onCheckedChange={(v) => setHardLockChecks((p) => ({ ...p, amendments: v === true }))}
                />
                <span className="text-sm text-[#374151]">All amendments applied and reviewed</span>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={hardLockChecks.export}
                  onCheckedChange={(v) => setHardLockChecks((p) => ({ ...p, export: v === true }))}
                />
                <span className="text-sm text-[#374151]">Payroll export archived</span>
              </div>
            </div>
          </div>
          <div className="px-6 pb-6 flex gap-2">
            <Button
              className="flex-1 bg-[#e50019] hover:bg-[#b91c1c] text-white"
              disabled={!allHardChecked}
              onClick={() => { setLockStage('hard-locked'); setShowHardLockModal(false); toast.error('Payroll period finalized - Hard Lock applied'); }}
            >
              Finalize &amp; Hard Lock
            </Button>
            <Button variant="ghost" onClick={() => setShowHardLockModal(false)}>Cancel</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

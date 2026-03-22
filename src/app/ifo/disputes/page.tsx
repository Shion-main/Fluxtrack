'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  FileText,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  ChevronLeft,
  Image as ImageIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileTopBar from '@/components/layout/MobileTopBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { mockDisputes, mockIFOAdmin } from '@/lib/mock-data';

const ifoNavItems = [
  { href: '/ifo', label: 'Rooms' },
  { href: '/ifo/bookings', label: 'Bookings' },
  { href: '/ifo/disputes', label: 'Disputes' },
  { href: '/ifo/staff', label: 'Staff' },
  { href: '/ifo/reports', label: 'Reports' },
];

type Dispute = (typeof mockDisputes)[number];
type Resolution = 'approved' | 'denied' | 'escalated';


const statusStyle: Record<string, { bg: string; text: string; label: string }> = {
  'early-end': { bg: 'bg-[#FFF7ED]', text: 'text-[#f97316]', label: 'Early End' },
  'absent':    { bg: 'bg-[#FEF2F2]', text: 'text-[#e50019]', label: 'Absent' },
};

export default function DisputesPage() {
  const pathname = usePathname();
  const router = useRouter();
  const [disputes] = useState<Dispute[]>([...mockDisputes]);
  const [selected, setSelected] = useState<Dispute>(mockDisputes[0]);
  const [resolutions, setResolutions] = useState<Record<number, Resolution>>({});
  const [showMobileDetail, setShowMobileDetail] = useState(false);
  const [denyMode, setDenyMode] = useState(false);
  const [denyReason, setDenyReason] = useState('');

  const openCount = disputes.filter((d) => !resolutions[d.id]).length;
  const isResolved = !!resolutions[selected.id];

  const resolve = (type: Resolution) => {
    setResolutions((prev) => ({ ...prev, [selected.id]: type }));
    setDenyMode(false);
    setDenyReason('');
    const msgs: Record<Resolution, string> = {
      approved: 'Dispute approved — record amended',
      denied: 'Dispute denied',
      escalated: 'Dispute escalated to Dean\'s Office',
    };
    toast[type === 'approved' ? 'success' : type === 'denied' ? 'error' : 'info'](msgs[type]);
  };

  const handleSelect = (d: Dispute) => {
    setSelected(d);
    setDenyMode(false);
    setDenyReason('');
    setShowMobileDetail(true);
  };

  const status = statusStyle[selected.originalStatus] ?? statusStyle['early-end'];

  return (
    <div className="flex h-screen bg-[#F3F4F6]">
      <Sidebar role="ifo" activeItem="disputes" onNavigate={(item) => {
        switch (item) {
          case 'dashboard': router.push('/ifo'); break;
          case 'bookings': router.push('/ifo/bookings'); break;
          case 'disputes': router.push('/ifo/disputes'); break;
          case 'staff': router.push('/ifo/staff'); break;
          case 'reports': router.push('/ifo/reports'); break;
          case 'profile': toast.info('Coming soon'); break;
          case 'logout': toast.info('Signed out of FluxTrack'); router.push('/login'); break;
        }
      }} />

      <div className="flex-1 lg:ml-56 flex flex-col overflow-hidden">
        <MobileTopBar title="Disputes" />

        <div className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white border-b border-gray-200 overflow-x-auto">
          {ifoNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap',
                pathname === item.href ? 'bg-[#001c43] text-white' : 'bg-[#F3F4F6] text-[#64748b]',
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

        <div className="flex flex-1 overflow-hidden">
          {/* ── Left: Dispute List ── */}
          <div className={cn(
            'w-full lg:w-[340px] bg-white border-r border-[#e2e8f0] flex flex-col overflow-hidden',
            showMobileDetail ? 'hidden lg:flex' : 'flex',
          )}>
            <div className="px-5 py-4 border-b border-[#e2e8f0] shrink-0">
              <div className="flex items-center justify-between">
                <h2 className="text-[#001c43] font-bold text-base">Disputes</h2>
                <Badge className="bg-[#FEF2F2] text-[#e50019] border-0 text-xs">{openCount} open</Badge>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {disputes.map((d) => {
                const active = selected.id === d.id;
                const resolved = !!resolutions[d.id];
                const st = statusStyle[d.originalStatus] ?? statusStyle['early-end'];

                return (
                  <button
                    key={d.id}
                    onClick={() => handleSelect(d)}
                    className={cn(
                      'w-full text-left px-5 py-4 border-b border-[#f1f5f9] transition-colors',
                      active ? 'bg-[#F8FAFC]' : 'hover:bg-[#FAFBFC]',
                      resolved && 'opacity-40',
                    )}
                  >
                    <div className="mb-1.5">
                      <span className="text-[#001c43] font-semibold text-sm">{d.faculty}</span>
                    </div>
                    <p className="text-[#64748b] text-xs">{d.code} — {d.name}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full border-0', st.bg, st.text)}>
                        {st.label}
                      </Badge>
                      <span className="text-[#94a3b8] text-[10px]">Filed {d.filed}</span>
                    </div>
                    {resolved && (
                      <Badge className="mt-1.5 bg-[#F3F4F6] text-[#64748b] border-0 text-[10px]">
                        {resolutions[d.id] === 'approved' ? 'Approved' : resolutions[d.id] === 'denied' ? 'Denied' : 'Escalated'}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Right: Dispute Detail ── */}
          <div className={cn(
            'flex-1 overflow-y-auto bg-[#F3F4F6]',
            showMobileDetail ? 'block' : 'hidden lg:block',
          )}>
            <div className="max-w-2xl mx-auto p-6">
              {/* Mobile back */}
              <button
                onClick={() => setShowMobileDetail(false)}
                className="lg:hidden flex items-center gap-1 text-[#2A7DE1] text-sm font-medium mb-4 hover:underline"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to list
              </button>

              {/* Header Card */}
              <div className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden">
                {/* Top bar */}
                <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#64748b]" />
                    <span className="text-[#94a3b8] text-xs">Dispute #{selected.id} &middot; Filed {selected.filed}</span>
                  </div>
                </div>

                {/* Course + Status */}
                <div className="px-6 py-5">
                  <h2 className="text-[#001c43] font-bold text-xl">{selected.code} — {selected.name}</h2>
                  <p className="text-[#64748b] text-sm mt-1">Filed by {selected.faculty}</p>
                </div>
              </div>

              {/* Record Details */}
              <div className="bg-white rounded-2xl border border-[#e2e8f0] mt-4 px-6 py-5">
                <p className="text-[#001c43] text-sm font-semibold mb-4">Session Record</p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#F8FAFC] rounded-xl p-3">
                    <span className="text-[#94a3b8] text-[10px] font-medium uppercase tracking-wider">Date</span>
                    <p className="text-[#001c43] text-sm font-medium mt-1">{selected.filed}</p>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-xl p-3">
                    <span className="text-[#94a3b8] text-[10px] font-medium uppercase tracking-wider">Room</span>
                    <p className="text-[#001c43] text-sm font-medium mt-1">Room 302</p>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-xl p-3">
                    <span className="text-[#94a3b8] text-[10px] font-medium uppercase tracking-wider">Duration</span>
                    <p className="text-[#001c43] text-sm font-medium mt-1">{selected.duration}</p>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-xl p-3">
                    <span className="text-[#94a3b8] text-[10px] font-medium uppercase tracking-wider">Status</span>
                    <Badge className={cn('mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full border-0', status.bg, status.text)}>
                      {status.label}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Faculty Explanation */}
              <div className="bg-white rounded-2xl border border-[#e2e8f0] mt-4 px-6 py-5">
                <p className="text-[#001c43] text-sm font-semibold mb-3">Faculty Explanation</p>

                <Badge className="bg-[#FFFBEB] text-[#D97706] border-0 text-xs font-medium mb-3">
                  {selected.reason}
                </Badge>

                <div className="bg-[#F8FAFC] rounded-xl p-4 text-sm text-[#374151] leading-relaxed">
                  {selected.explanation}
                </div>

                {/* Evidence */}
                <div className="mt-4">
                  {selected.evidence ? (
                    <button
                      onClick={() => toast.info('Evidence viewer coming soon')}
                      className="flex items-center gap-3 bg-[#F8FAFC] hover:bg-[#EEF4FF] rounded-xl p-3 transition-colors w-full text-left"
                    >
                      <div className="w-12 h-12 bg-[#e2e8f0] rounded-lg flex items-center justify-center shrink-0">
                        <ImageIcon className="w-5 h-5 text-[#94a3b8]" />
                      </div>
                      <div>
                        <p className="text-[#001c43] text-sm font-medium">Evidence attached</p>
                        <p className="text-[#2A7DE1] text-xs">Click to view</p>
                      </div>
                    </button>
                  ) : (
                    <p className="text-[#94a3b8] text-xs">No evidence attached</p>
                  )}
                </div>
              </div>

              {/* Actions */}
              {!isResolved && !denyMode && (
                <div className="bg-white rounded-2xl border border-[#e2e8f0] mt-4 px-6 py-5">
                  <p className="text-[#001c43] text-sm font-semibold mb-4">Decision</p>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => resolve('approved')}
                      className="flex-1 h-11 bg-[#22c55e] hover:bg-[#16a34a] text-white font-semibold rounded-xl"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => setDenyMode(true)}
                      variant="outline"
                      className="flex-1 h-11 border-[#e50019] text-[#e50019] hover:bg-[#FEF2F2] hover:text-[#e50019] font-semibold rounded-xl"
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Deny
                    </Button>
                    <Button
                      onClick={() => resolve('escalated')}
                      variant="outline"
                      className="flex-1 h-11 border-[#e2e8f0] text-[#64748b] hover:bg-[#F3F4F6] font-medium rounded-xl"
                    >
                      <ArrowUpRight className="w-4 h-4 mr-1" />
                      Escalate
                    </Button>
                  </div>
                </div>
              )}

              {/* Deny Form */}
              {denyMode && !isResolved && (
                <div className="bg-white rounded-2xl border border-[#e2e8f0] mt-4 px-6 py-5">
                  <p className="text-[#001c43] text-sm font-semibold mb-3">Denial Reason</p>
                  <p className="text-[#64748b] text-xs mb-3">The faculty will see this reason.</p>
                  <Textarea
                    value={denyReason}
                    onChange={(e) => setDenyReason(e.target.value)}
                    rows={3}
                    placeholder="Explain the reason for denial..."
                    className="rounded-xl border-[#e2e8f0] resize-none text-sm"
                  />
                  <div className="flex gap-3 mt-4">
                    <Button
                      variant="outline"
                      onClick={() => { setDenyMode(false); setDenyReason(''); }}
                      className="flex-1 h-10 rounded-xl border-[#e2e8f0] text-[#64748b] font-medium"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => resolve('denied')}
                      disabled={!denyReason.trim()}
                      className="flex-1 h-10 rounded-xl bg-[#e50019] hover:bg-[#b91c1c] text-white font-semibold"
                    >
                      Confirm Denial
                    </Button>
                  </div>
                </div>
              )}

              {/* Resolved */}
              {isResolved && (
                <div className="bg-white rounded-2xl border border-[#e2e8f0] mt-4 px-6 py-5 flex items-center gap-3">
                  <CheckCircle2 className={cn(
                    'w-5 h-5',
                    resolutions[selected.id] === 'approved' ? 'text-[#22c55e]' : resolutions[selected.id] === 'denied' ? 'text-[#e50019]' : 'text-[#2A7DE1]',
                  )} />
                  <div>
                    <p className="text-[#001c43] text-sm font-semibold">
                      Dispute {resolutions[selected.id] === 'approved' ? 'Approved' : resolutions[selected.id] === 'denied' ? 'Denied' : 'Escalated'}
                    </p>
                    <p className="text-[#64748b] text-xs">Decision has been recorded and faculty notified.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

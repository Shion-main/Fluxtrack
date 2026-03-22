'use client';

import { useState } from 'react';
import { Shield, Bell, CheckCircle2, PersonStanding } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { mockGuard, mockGuardRooms, mockGuardNotifications } from '@/lib/mock-data';

const roomDotColor: Record<string, string> = {
  'active-f2f': 'bg-[#22c55e]',
  'active-blended': 'bg-[#8a38f5]',
  'active-online': 'bg-[#50a6a7]',
  'en-route': 'bg-[#f97316] animate-pulse',
  'available': 'bg-gray-300',
};

const resolutionOptions = [
  'Resolved on-site',
  'Referred to maintenance',
  'Escalated',
  'No action needed',
];

type IncidentForm = { text: string; resolution: string; submitted: boolean };

export default function GuardPage() {
  const [activeTab, setActiveTab] = useState('rooms');
  const [notifications] = useState(mockGuardNotifications.map((n) => ({ ...n })));
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<number>>(new Set());
  const [incidentForms, setIncidentForms] = useState<Record<number, IncidentForm>>({});

  const unacknowledgedCount = notifications.filter(
    (n) => n.type === 'assist' && !acknowledgedIds.has(n.id),
  ).length;

  const acknowledge = (id: number) => {
    setAcknowledgedIds((prev) => new Set(prev).add(id));
    setIncidentForms((prev) => ({
      ...prev,
      [id]: { text: '', resolution: resolutionOptions[0], submitted: false },
    }));
    toast.info('Assist acknowledged');
  };

  const updateForm = (id: number, field: keyof IncidentForm, value: string | boolean) =>
    setIncidentForms((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));

  const submitLog = (id: number) => {
    updateForm(id, 'submitted', true);
    toast.success('Incident log submitted');
  };

  const skipLog = (id: number) => {
    updateForm(id, 'submitted', true);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center">
      <div className="w-full max-w-sm min-h-screen bg-gray-50 relative flex flex-col">
        {/* Custom purple top bar */}
        <header className="h-14 bg-[#5b21b6] px-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-white" />
            <span className="text-white font-bold text-base">FluxTrack</span>
          </div>
          <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full">
            Floor {mockGuard.floor} Guard
          </span>
          <button type="button" aria-label="Notifications" className="relative" onClick={() => setActiveTab('notifications')}>
            <Bell className="w-5 h-5 text-white" />
            {unacknowledgedCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#e50019] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unacknowledgedCount}
              </span>
            )}
          </button>
        </header>

        {/* Shift indicator */}
        <div className="bg-[#5b21b6]/10 border-b border-purple-200 px-4 py-2 flex justify-between text-xs text-[#5b21b6]">
          <span>Shift: {mockGuard.shift}</span>
          <span>Floor {mockGuard.floor} assigned</span>
        </div>

        {/* Tabs row */}
        <div className="bg-white border-b border-gray-200 flex shrink-0">
          <button
            onClick={() => setActiveTab('rooms')}
            className={cn(
              'flex-1 py-3 text-center text-sm cursor-pointer transition-colors',
              activeTab === 'rooms'
                ? 'text-[#5b21b6] border-b-2 border-[#5b21b6] font-semibold'
                : 'text-[#94a3b8]',
            )}
          >
            Room Status
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={cn(
              'flex-1 py-3 text-center text-sm cursor-pointer transition-colors',
              activeTab === 'notifications'
                ? 'text-[#5b21b6] border-b-2 border-[#5b21b6] font-semibold'
                : 'text-[#94a3b8]',
            )}
          >
            Notifications ({unacknowledgedCount})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto pb-4">
          {/* ── Room Status ── */}
          {activeTab === 'rooms' && (
            <div className="relative p-4">
              <span className="absolute top-2 right-4 bg-gray-100 text-gray-400 text-[10px] px-2 py-1 rounded-full">
                View Only
              </span>

              <div className="grid grid-cols-2 gap-3 mt-4">
                {mockGuardRooms.map((room) => (
                  <div key={room.id} className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
                    <div className="flex items-center gap-2">
                      <span className={cn('w-3 h-3 rounded-full shrink-0', roomDotColor[room.status] ?? 'bg-gray-300')} />
                      <span className="text-[#001c43] font-bold text-sm">Room {room.roomCode}</span>
                    </div>
                    <p className="text-[#64748b] text-xs mt-1">{room.label}</p>
                    {room.detail && <p className="text-[#94a3b8] text-[11px]">{room.detail}</p>}
                  </div>
                ))}

                {/* Checker info */}
                <div className="col-span-2 bg-[#FFF7ED] rounded-xl p-3 text-xs text-[#f97316]">
                  Floor {mockGuard.floor} Checker: Alex Lim (CHK-0012) – Shift active since 7:35 AM
                </div>
              </div>
            </div>
          )}

          {/* ── Notifications ── */}
          {activeTab === 'notifications' && (
            <div className="p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#5b21b6] mb-2 px-1">
                New
              </p>

              {notifications.map((n) => {
                if (n.type === 'assist') {
                  const acked = acknowledgedIds.has(n.id);
                  const form = incidentForms[n.id];

                  return (
                    <div key={n.id} className="bg-white rounded-[14px] border-l-4 border-[#e50019] shadow-sm p-4 mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="w-4 h-4 text-[#e50019]" />
                        <span className="text-[#e50019] font-semibold text-sm">Assist Request</span>
                        {n.escalated && (
                          <span className="bg-[#e50019] text-white text-[10px] px-2 py-0.5 rounded-full ml-auto font-medium">
                            ESCALATED
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="bg-[#F3F4F6] text-[#374151] text-xs px-2 py-0.5 rounded-full">
                          Room {n.room}
                        </span>
                        <span className="bg-[#F3F4F6] text-[#374151] text-xs px-2 py-0.5 rounded-full">
                          Floor {n.floor}
                        </span>
                      </div>
                      <p className="text-[#001c43] text-sm font-medium">{n.faculty}</p>
                      <span className="inline-block bg-[#FEF2F2] text-[#e50019] text-xs rounded-full px-2 py-0.5 mt-1">
                        {n.assistType}
                      </span>
                      <p className="text-[#374151] text-sm mt-1.5">{n.note}</p>
                      <p className="text-[#94a3b8] text-xs mt-1">{n.time}</p>

                      {!acked && (
                        <Button
                          className="w-full h-10 bg-[#5b21b6] hover:bg-purple-800 text-white rounded-xl mt-3"
                          onClick={() => acknowledge(n.id)}
                        >
                          Acknowledge
                        </Button>
                      )}

                      {acked && form && !form.submitted && (
                        <>
                          <div className="flex items-center gap-1.5 mt-3 text-[#22c55e] text-xs font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledged
                          </div>

                          <p className="text-sm font-semibold text-[#374151] mt-3">
                            Log Incident (Optional)
                          </p>
                          <Textarea
                            rows={3}
                            placeholder="Describe what happened..."
                            className="border-gray-200 rounded-lg text-sm w-full mt-2 resize-none"
                            value={form.text}
                            onChange={(e) => updateForm(n.id, 'text', e.target.value)}
                          />
                          <Select value={form.resolution} onValueChange={(v) => updateForm(n.id, 'resolution', v)}>
                            <SelectTrigger className="w-full mt-2 border border-gray-200 rounded-lg text-sm px-3 py-2 text-[#374151] bg-white h-auto">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {resolutionOptions.map((o) => (
                                <SelectItem key={o} value={o}>{o}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex gap-2 mt-3">
                            <Button
                              className="flex-1 bg-[#5b21b6] hover:bg-purple-800 text-white text-sm"
                              size="sm"
                              onClick={() => submitLog(n.id)}
                            >
                              Submit Log
                            </Button>
                            <Button
                              variant="ghost"
                              className="flex-1 text-sm"
                              size="sm"
                              onClick={() => skipLog(n.id)}
                            >
                              Skip
                            </Button>
                          </div>
                        </>
                      )}

                      {acked && form && form.submitted && (
                        <div className="flex items-center gap-1.5 mt-3 text-[#22c55e] text-xs font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledged &amp; logged
                        </div>
                      )}
                    </div>
                  );
                }

                // En-route notification
                return (
                  <div key={n.id} className="bg-white rounded-[14px] border-l-4 border-[#f97316] shadow-sm p-4 mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <PersonStanding className="w-4 h-4 text-[#f97316]" />
                      <span className="text-[#f97316] font-semibold text-sm">Faculty En Route</span>
                    </div>
                    <p className="text-[#001c43] text-sm font-medium">{n.faculty}</p>
                    <p className="text-[#64748b] text-xs">{n.course} &middot; Room {n.room}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="bg-[#FFF7ED] text-[#f97316] text-xs px-2 py-0.5 rounded-full font-medium">
                        ETA: {n.eta}
                      </span>
                      <span className="bg-[#FFF7ED] text-[#f97316] text-xs px-2 py-0.5 rounded-full font-medium">
                        Hold until {n.holdUntil}
                      </span>
                    </div>
                    <p className="text-[#94a3b8] text-xs italic mt-2">
                      No action needed unless security concern.
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

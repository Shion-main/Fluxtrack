'use client';

import { useState } from 'react';
import { Clock, Shield, CheckCircle2, XCircle, Map as MapIcon, X } from 'lucide-react';
import { toast } from 'sonner';
import MobileTopBar from '@/components/layout/MobileTopBar';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { mockChecker, mockCheckerRooms, mockCheckerAssists } from '@/lib/mock-data';

type CardState = 'idle' | 'confirming-verify' | 'verified' | 'confirming-flag' | 'flagged' | 'skipped';
type Room = (typeof mockCheckerRooms)[number] & { cardState: CardState };

export default function CheckerPage() {
  const [shiftStarted, setShiftStarted] = useState(false);
  const [activeTab, setActiveTab] = useState('checklist');
  const [rooms, setRooms] = useState<Room[]>(
    mockCheckerRooms.map((r) => ({ ...r, cardState: 'idle' as CardState })),
  );
  const [assists, setAssists] = useState(mockCheckerAssists.map((a) => ({ ...a })));
  const [noteInputs, setNoteInputs] = useState<Record<number, string>>({});
  const [showPushBanner, setShowPushBanner] = useState(true);

  const validated = rooms.filter((r) => r.cardState === 'verified').length;
  const pending = rooms.filter((r) => r.cardState === 'idle' && r.status === 'pending').length;
  const unackAssists = assists.filter((a) => !a.acknowledged).length;

  const updateCard = (id: number, state: CardState) =>
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, cardState: state } : r)));

  const sortedRooms = [...rooms].sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (b.status === 'pending' && a.status !== 'pending') return 1;
    return (a.timeRemaining ?? 999) - (b.timeRemaining ?? 999);
  });

  // ── Shift start screen ──
  if (!shiftStarted) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center">
        <div className="w-full max-w-sm flex flex-col items-center justify-center min-h-screen px-6">
          <div className="bg-white rounded-[20px] p-8 shadow-lg text-center w-full">
            <Clock className="w-12 h-12 text-[#f97316] mx-auto" />
            <h1 className="text-[#f97316] font-bold text-2xl mt-3">Your Shift Today</h1>
            <span className="inline-block bg-[#f97316] text-white px-4 py-1.5 rounded-full text-sm font-semibold mt-2">
              Floor {mockChecker.floor}
            </span>
            <p className="text-[#64748b] text-sm mt-4">7:30 AM – 4:00 PM</p>
            <p className="text-[#94a3b8] text-xs mt-1">{mockCheckerRooms.length} rooms assigned</p>
            <p className="text-[#94a3b8] text-xs">Assigned by: Maria Santos (IFO)</p>
            <Button
              onClick={() => setShiftStarted(true)}
              className="mt-6 w-full h-12 bg-[#f97316] hover:bg-orange-700 text-white rounded-xl font-semibold"
            >
              Start My Shift
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main app ──
  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center">
      <div className="w-full max-w-sm flex flex-col min-h-screen bg-[#F3F4F6] relative">
        <MobileTopBar title={`Checker - Floor ${mockChecker.floor}`} />

        {/* Progress */}
        <div className="bg-[#FFF7ED] px-4 py-3">
          <p className="text-[#f97316] font-semibold text-sm">
            Progress: {validated} of {rooms.length} validated
          </p>
          <div className="w-full h-2 bg-orange-200 rounded-full mt-1">
            <div
              className="h-full bg-[#f97316] rounded-full transition-all"
              style={{ width: `${(validated / rooms.length) * 100}%` }}
            />
          </div>
          <p className="text-[#f97316] text-xs mt-1">{pending} pending</p>
        </div>

        {/* Push notification banner */}
        {showPushBanner && assists.some((a) => !a.acknowledged) && (
          <div className="mx-4 mt-2 bg-white rounded-xl shadow-lg border-l-4 border-[#e50019] p-3 flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#e50019] shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#001c43]">Assist – Room 302 – Room/Facility</p>
              <p className="text-xs text-[#94a3b8]">Dr. Dellosa – Just now</p>
            </div>
            <Button
              size="sm"
              className="bg-[#e50019] text-white text-xs px-3 py-1.5 rounded-lg h-auto shrink-0"
              onClick={() => { setActiveTab('assist'); setShowPushBanner(false); }}
            >
              View
            </Button>
            <button onClick={() => setShowPushBanner(false)} className="text-[#94a3b8] hover:text-[#64748b] shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-auto pb-20 px-4 pt-3">
          {/* ── Checklist tab ── */}
          {activeTab === 'checklist' && (
            <>
              {sortedRooms.some((r) => r.status === 'pending' && r.cardState === 'idle') && (
                <p className="text-[#f97316] text-[10px] font-bold uppercase tracking-wider mb-2">
                  Needs Attention
                </p>
              )}

              {sortedRooms.map((room) => {
                const isPending = room.status === 'pending';
                const urgent = room.timeRemaining === null || (typeof room.timeRemaining === 'number' && room.timeRemaining < 5);
                const warn = typeof room.timeRemaining === 'number' && room.timeRemaining >= 5 && room.timeRemaining <= 15;

                let borderColor = 'border-[#22c55e]';
                let bgExtra = '';
                if (isPending || room.cardState === 'idle') borderColor = 'border-[#D97706]';
                if (room.cardState === 'verified') { borderColor = 'border-[#22c55e]'; bgExtra = 'bg-[#ECFDF5]/30'; }
                if (room.cardState === 'flagged') { borderColor = 'border-[#e50019]'; bgExtra = 'bg-[#FEF2F2]/30'; }

                return (
                  <div
                    key={room.id}
                    className={cn(
                      'bg-white rounded-[14px] border border-[#e2e8f0] p-4 mb-3 shadow-sm border-l-4',
                      borderColor,
                      bgExtra,
                    )}
                  >
                    {/* Top row */}
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[#001c43] font-bold text-sm">Room {room.roomCode}</span>
                      {urgent ? (
                        <span className="bg-[#FEF2F2] text-[#e50019] text-xs px-2 py-0.5 rounded-full font-medium animate-pulse">
                          URGENT
                        </span>
                      ) : warn ? (
                        <span className="bg-[#FFFBEB] text-[#D97706] text-xs px-2 py-0.5 rounded-full font-medium">
                          {room.timeRemaining} min
                        </span>
                      ) : room.timeRemaining ? (
                        <span className="bg-[#ECFDF5] text-[#1A7A4A] text-xs px-2 py-0.5 rounded-full font-medium">
                          {room.timeRemaining} min
                        </span>
                      ) : null}
                    </div>
                    <p className="text-[#374151] text-sm">{room.facultyName}</p>
                    <p className="text-[#94a3b8] text-xs">{room.courseName}</p>

                    {/* Idle — action buttons */}
                    {room.cardState === 'idle' && (
                      <div className="flex gap-2 mt-3">
                        <Button
                          size="sm"
                          className="flex-1 h-9 bg-[#001c43] hover:bg-[#0F2D5E] text-white text-xs rounded-lg"
                          onClick={() => updateCard(room.id, 'confirming-verify')}
                        >
                          Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 h-9 border-[#e50019] text-[#e50019] hover:bg-[#FEF2F2] hover:text-[#e50019] text-xs rounded-lg"
                          onClick={() => updateCard(room.id, 'confirming-flag')}
                        >
                          Flag Absent
                        </Button>
                      </div>
                    )}

                    {/* Confirming verify */}
                    {room.cardState === 'confirming-verify' && (
                      <div className="mt-3">
                        <p className="text-sm text-[#001c43] font-medium mb-2">
                          Confirm verify Room {room.roomCode}?
                        </p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1 h-9 bg-[#1A7A4A] hover:bg-[#15633b] text-white text-xs rounded-lg"
                            onClick={() => { updateCard(room.id, 'verified'); toast.success(`Room ${room.roomCode} verified!`); }}
                          >
                            Confirm Verify
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="flex-1 h-9 text-xs"
                            onClick={() => updateCard(room.id, 'idle')}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Confirming flag */}
                    {room.cardState === 'confirming-flag' && (
                      <div className="mt-3">
                        <Textarea
                          placeholder="Required: describe what you observed (min 10 chars)"
                          rows={2}
                          className="border-[#e50019] text-sm resize-none mb-2"
                          value={noteInputs[room.id] ?? ''}
                          onChange={(e) => setNoteInputs((p) => ({ ...p, [room.id]: e.target.value }))}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1 h-9 bg-[#e50019] hover:bg-[#b91c1c] text-white text-xs rounded-lg"
                            disabled={!noteInputs[room.id] || noteInputs[room.id].length < 10}
                            onClick={() => { updateCard(room.id, 'flagged'); toast.error(`Room ${room.roomCode} flagged as absent`); }}
                          >
                            Confirm Flag
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="flex-1 h-9 text-xs"
                            onClick={() => updateCard(room.id, 'idle')}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Verified */}
                    {room.cardState === 'verified' && (
                      <div className="flex items-center gap-2 mt-2">
                        <CheckCircle2 className="w-4 h-4 text-[#22c55e]" />
                        <span className="text-[#22c55e] text-sm font-medium">Checker Verified</span>
                      </div>
                    )}

                    {/* Flagged */}
                    {room.cardState === 'flagged' && (
                      <div className="flex items-center gap-2 mt-2">
                        <XCircle className="w-4 h-4 text-[#e50019]" />
                        <span className="text-[#e50019] text-sm font-medium">Checker Flagged</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {/* ── Assist tab ── */}
          {activeTab === 'assist' && (
            <>
              {assists.map((a) => (
                <div key={a.id} className="bg-white rounded-[14px] border-l-4 border-[#e50019] p-4 mb-3 shadow-sm">
                  <p className="text-[#e50019] font-semibold text-sm">Assist Request</p>
                  <p className="text-[#001c43] font-medium text-sm mt-1">Room {a.room} &middot; {a.faculty}</p>
                  <span className="inline-block bg-[#FEF2F2] text-[#e50019] text-[10px] font-medium px-2 py-0.5 rounded-full mt-1">
                    {a.type}
                  </span>
                  <p className="text-[#374151] text-xs mt-1.5">{a.note}</p>
                  <p className="text-[#94a3b8] text-[10px] mt-1">{a.time}</p>

                  {!a.acknowledged ? (
                    <Button
                      className="w-full mt-3 bg-[#e50019] hover:bg-[#b91c1c] text-white"
                      size="sm"
                      onClick={() => {
                        setAssists((prev) =>
                          prev.map((x) => (x.id === a.id ? { ...x, acknowledged: true } : x)),
                        );
                        toast.info('Assist acknowledged');
                      }}
                    >
                      Acknowledge
                    </Button>
                  ) : (
                    <p className="text-[#22c55e] text-sm font-medium mt-3 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledged
                    </p>
                  )}
                </div>
              ))}
              {assists.length === 0 && (
                <p className="text-center text-[#94a3b8] py-10">No assist requests</p>
              )}
            </>
          )}

          {/* ── Map tab ── */}
          {activeTab === 'map' && (
            <div className="bg-gray-100 rounded-xl p-8 text-center text-[#94a3b8]">
              <MapIcon className="w-10 h-10 mx-auto mb-2" />
              <p className="text-lg font-semibold">Floor Map</p>
              <p className="text-sm">Coming in v2</p>
            </div>
          )}
        </div>

        <MobileBottomNav role="checker" activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  );
}

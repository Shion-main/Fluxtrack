'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { X, Clock, Camera, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileTopBar from '@/components/layout/MobileTopBar';
import StatusBadge from '@/components/shared/StatusBadge';
import RoomCard from '@/components/ifo/RoomCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import {
  mockIFOAdmin,
  mockRooms,
  mockEnRoute,
  mockAssists as initialAssists,
  type RoomItem,
} from '@/lib/mock-data';

const floors: (number | 'all')[] = ['all', 3, 4];
const floorLabels: Record<string, string> = { all: 'All Floors', '3': 'Floor 3', '4': 'Floor 4' };

const statusFilters = ['all', 'active', 'pending', 'en-route', 'absent', 'available'];
const statusLabels: Record<string, string> = {
  all: 'All', active: 'Active', pending: 'Pending',
  'en-route': 'En Route', absent: 'Absent', available: 'Available',
};

const ifoNavItems = [
  { href: '/ifo', label: 'Rooms' },
  { href: '/ifo/bookings', label: 'Bookings' },
  { href: '/ifo/disputes', label: 'Disputes' },
  { href: '/ifo/staff', label: 'Staff' },
  { href: '/ifo/reports', label: 'Reports' },
];

export default function IFOPage() {
  const pathname = usePathname();
  const router = useRouter();
  const [selectedRoom, setSelectedRoom] = useState<RoomItem | null>(null);
  const [filterFloor, setFilterFloor] = useState<number | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [pollingAge, setPollingAge] = useState(0);
  const [assists, setAssists] = useState(initialAssists.map((a) => ({ ...a })));

  useEffect(() => {
    const id = setInterval(() => setPollingAge((p) => (p >= 8 ? 0 : p + 1)), 1000);
    return () => clearInterval(id);
  }, []);

  const filteredRooms = mockRooms.filter((r) => {
    if (filterFloor !== 'all' && r.floor !== filterFloor) return false;
    if (filterStatus === 'all') return true;
    if (filterStatus === 'active') return r.status.startsWith('active');
    return r.status === filterStatus;
  });

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden">
      <Sidebar role="ifo" activeItem="dashboard" onNavigate={(item) => {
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

      <div className="flex flex-col flex-1 lg:ml-56 overflow-hidden">
        <MobileTopBar title="Room Monitor" notificationCount={assists.filter((a) => !a.acknowledged).length} />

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
          notificationCount={1}
          currentTime="08:00:00 AM"
          currentDate="Tuesday, February 24, 2026"
        />

        {/* Filter bar */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 flex-wrap">
          {floors.map((f) => (
            <button
              key={String(f)}
              onClick={() => setFilterFloor(f)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm cursor-pointer border transition-colors',
                filterFloor === f
                  ? 'bg-[#001c43] text-white border-[#001c43]'
                  : 'bg-white text-[#64748b] border-[#e2e8f0] hover:border-[#001c43]',
              )}
            >
              {floorLabels[String(f)]}
            </button>
          ))}

          <div className="w-px h-6 bg-gray-200 mx-1" />

          {statusFilters.map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors',
                filterStatus === s
                  ? 'bg-[#001c43] text-white'
                  : 'bg-[#F3F4F6] text-[#64748b]',
              )}
            >
              {statusLabels[s]}
            </button>
          ))}

          <div className="ml-auto bg-[#F3F4F6] text-[#64748b] text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
            Updated {pollingAge}s ago
          </div>
        </div>

        {/* Room grid + side panels */}
        <div className="flex flex-1 overflow-hidden">
          {/* Room grid */}
          <div className="flex-1 overflow-auto p-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 content-start">
              {filteredRooms.map((room) => (
                <RoomCard key={room.id} room={room} onClick={() => setSelectedRoom(room)} />
              ))}
              {filteredRooms.length === 0 && (
                <p className="col-span-full text-center text-gray-400 text-sm py-10">
                  No rooms match filters
                </p>
              )}
            </div>
          </div>

          {/* Right panel — En Route + Assists */}
          <div className="w-72 bg-white border-l border-gray-200 hidden lg:flex flex-col overflow-hidden">
            {/* En Route */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[#001c43] font-semibold text-sm">En Route</span>
                <Badge className="bg-[#FFF7ED] text-[#f97316] border-0 text-xs hover:bg-[#FFF7ED]">
                  {mockEnRoute.length}
                </Badge>
              </div>
              {mockEnRoute.length === 0 ? (
                <p className="text-gray-400 text-sm">No active holds</p>
              ) : (
                mockEnRoute.map((er) => (
                  <div key={er.id} className="bg-[#FFF7ED] border border-[#f97316]/30 rounded-xl p-3 text-sm mb-2">
                    <p className="text-[#001c43] font-semibold text-xs">
                      {er.faculty} &middot; {er.room}
                    </p>
                    <p className="text-[#64748b] text-xs mt-1">
                      ETA: {er.eta} &middot; {er.reason}
                    </p>
                    <span className="inline-block bg-[#f97316]/10 text-[#f97316] text-[10px] font-medium px-2 py-0.5 rounded-full mt-1.5">
                      Hold until {er.holdUntil}
                    </span>
                    <span className="inline-block bg-[#f97316]/10 text-[#f97316] text-[10px] font-medium px-2 py-0.5 rounded-full mt-1.5 ml-1">
                      Expires in {er.expiresIn}
                    </span>
                    <button
                      type="button"
                      className="block text-[#2A7DE1] text-xs cursor-pointer mt-2 hover:underline"
                      onClick={() => {
                        const room = mockRooms.find((r) => r.roomCode === er.room);
                        if (room) setSelectedRoom(room);
                      }}
                    >
                      View Room
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Assist Requests */}
            <div className="p-4 flex-1 overflow-auto">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[#001c43] font-semibold text-sm">Assist Requests</span>
                <Badge className="bg-[#FEF2F2] text-[#e50019] border-0 text-xs hover:bg-[#FEF2F2]">
                  {assists.filter((a) => !a.acknowledged).length}
                </Badge>
              </div>
              {assists.map((a) => (
                <div
                  key={a.id}
                  className="border border-[#e2e8f0] bg-white rounded-lg p-3 shadow-sm mb-2"
                >
                  <p className="text-[#001c43] font-semibold text-xs">
                    {a.room} &middot; Floor {a.floor}
                  </p>
                  <p className="text-[#64748b] text-xs mt-0.5">{a.faculty}</p>
                  <span className="inline-block bg-[#FEF2F2] text-[#e50019] text-[10px] font-medium px-2 py-0.5 rounded-full mt-1">
                    {a.type}
                  </span>
                  <p className="text-[#374151] text-xs mt-1.5">{a.note}</p>
                  <p className="text-[#94a3b8] text-[10px] mt-1">{a.time}</p>
                  {!a.acknowledged && (
                    <Button
                      variant="destructive"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() =>
                        setAssists((prev) =>
                          prev.map((x) => (x.id === a.id ? { ...x, acknowledged: true } : x)),
                        )
                      }
                    >
                      Acknowledge
                    </Button>
                  )}
                  {a.acknowledged && (
                    <p className="text-[#22c55e] text-[10px] font-medium mt-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Acknowledged
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Room Detail Slide-over */}
      {selectedRoom && (
        <div className="fixed inset-y-0 right-0 w-full lg:w-96 bg-white shadow-2xl border-l z-50 overflow-auto">
          <div className="p-6">
            <button
              onClick={() => setSelectedRoom(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-[#64748b]" />
            </button>

            <h2 className="text-[#001c43] font-bold text-2xl mb-2">{selectedRoom.roomCode}</h2>
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-[#F3F4F6] text-[#64748b] text-xs px-2.5 py-1 rounded-full">
                Floor {selectedRoom.floor}
              </span>
              <StatusBadge status={selectedRoom.status} />
            </div>

            <Tabs defaultValue="current">
              <TabsList className="w-full mb-4">
                <TabsTrigger value="current" className="flex-1">Current Session</TabsTrigger>
                <TabsTrigger value="history" className="flex-1">History</TabsTrigger>
              </TabsList>

              <TabsContent value="current">
                {selectedRoom.facultyName ? (
                  <div className="flex flex-col gap-3">
                    <div className="bg-[#F8FAFC] rounded-xl p-4">
                      <p className="text-[#001c43] font-semibold text-sm">{selectedRoom.facultyName}</p>
                      {selectedRoom.courseCode && (
                        <p className="text-[#64748b] text-xs mt-0.5">{selectedRoom.courseCode}</p>
                      )}
                      {selectedRoom.timeRemaining && (
                        <div className="flex items-center gap-1.5 mt-2 text-[#64748b] text-xs">
                          <Clock className="w-3.5 h-3.5" />
                          {selectedRoom.timeRemaining} remaining
                        </div>
                      )}
                      {selectedRoom.modality && (
                        <span className="inline-block bg-[#EEF4FF] text-[#1A4B9C] text-[10px] font-medium px-2 py-0.5 rounded-full mt-2">
                          {selectedRoom.modality.toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[#22c55e] text-xs">
                      <Camera className="w-3.5 h-3.5" />
                      Photo Submitted 8:02 AM
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>

                    <div className="flex gap-2 mt-2">
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => toast.info('Photo viewer coming soon')}>
                        View Photo
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-[#e50019] border-[#e50019] hover:bg-[#FEF2F2] hover:text-[#e50019]"
                        onClick={() => { toast.error('Session force-ended'); setSelectedRoom(null); }}
                      >
                        Force End
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm text-center py-6">No active session</p>
                )}
              </TabsContent>

              <TabsContent value="history">
                <div className="flex flex-col gap-2">
                  {[
                    { date: 'Feb 24, 8:00 AM', course: 'AWS103', status: 'completed', duration: '88 min' },
                    { date: 'Feb 23, 10:00 AM', course: 'IS114', status: 'completed', duration: '90 min' },
                    { date: 'Feb 23, 1:00 PM', course: 'CS101', status: 'early-end', duration: '45 min' },
                  ].map((h, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-[#f1f5f9] last:border-0">
                      <div>
                        <p className="text-[#001c43] text-xs font-medium">{h.course}</p>
                        <p className="text-[#94a3b8] text-[10px]">{h.date}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#64748b] text-[10px]">{h.duration}</span>
                        <StatusBadge status={h.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      )}
    </div>
  );
}

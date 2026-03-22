'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, CheckCircle2, ArrowLeft, Clock } from 'lucide-react';
import { toast } from 'sonner';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileTopBar from '@/components/layout/MobileTopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { mockBookings, mockIFOAdmin, mockRooms } from '@/lib/mock-data';

const ifoNavItems = [
  { href: '/ifo', label: 'Rooms' },
  { href: '/ifo/bookings', label: 'Bookings' },
  { href: '/ifo/disputes', label: 'Disputes' },
  { href: '/ifo/staff', label: 'Staff' },
  { href: '/ifo/reports', label: 'Reports' },
];

type Booking = (typeof mockBookings)[number];

// Mock available time slots per room
const roomAvailability: Record<string, { from: string; to: string }[]> = {
  'Room 301': [{ from: '14:00', to: '17:00' }],
  'Room 302': [{ from: '12:00', to: '13:00' }, { from: '16:30', to: '18:00' }],
  'Room 303': [{ from: '13:00', to: '17:00' }],
  'Room 304': [{ from: '08:00', to: '10:00' }, { from: '14:00', to: '17:00' }],
  'Room 305': [{ from: '11:00', to: '17:00' }],
  'Room 306': [{ from: '08:00', to: '18:00' }],
  'Room 401': [{ from: '08:00', to: '18:00' }],
  'Room 402': [{ from: '14:00', to: '18:00' }],
  'Room 403': [],
  'Room 404': [{ from: '08:00', to: '18:00' }],
  'Room 405': [{ from: '13:00', to: '18:00' }],
  'Room 406': [{ from: '08:00', to: '18:00' }],
};

const formatTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 || 12;
  return `${hr}:${m.toString().padStart(2, '0')} ${ampm}`;
};

export default function BookingsPage() {
  const pathname = usePathname();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([...mockBookings]);
  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState<'select-room' | 'fill-details'>('select-room');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [defaultFrom, setDefaultFrom] = useState('');
  const [defaultTo, setDefaultTo] = useState('');
  const [form, setForm] = useState({ occupant: '', purpose: '', from: '', to: '', contact: '' });

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const availableRooms = Object.entries(roomAvailability)
    .filter(([, slots]) => slots.length > 0)
    .map(([room, slots]) => ({ room, slots }));

  const handleSelectRoom = (room: string, from: string, to: string) => {
    setSelectedRoom(room);
    setDefaultFrom(from);
    setDefaultTo(to);
    setForm({ occupant: '', purpose: '', from, to, contact: '' });
    setStep('fill-details');
  };

  const handleOpenForm = () => {
    setStep('select-room');
    setSelectedRoom('');
    setForm({ occupant: '', purpose: '', from: '', to: '', contact: '' });
    setShowForm(true);
  };

  const canSave = form.occupant.trim() !== '' && form.from !== '' && form.to !== '';

  const handleSave = () => {
    setBookings((prev) => [...prev, {
      id: prev.length + 1,
      room: selectedRoom.replace('Room ', ''),
      occupant: form.occupant,
      purpose: form.purpose || 'General',
      from: form.from,
      to: form.to,
      contact: form.contact || '—',
    }]);
    toast.success('Room booking saved!', { description: `${selectedRoom} booked for ${form.occupant}` });
    setShowForm(false);
  };

  return (
    <div className="flex h-screen bg-[#F3F4F6]">
      <Sidebar role="ifo" activeItem="bookings" onNavigate={(item) => {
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
        <MobileTopBar title="Bookings" />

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
            <h1 className="text-[#001c43] font-bold text-xl">Room Bookings</h1>
            <Button
              onClick={handleOpenForm}
              className="bg-[#001c43] hover:bg-[#0F2D5E] text-white"
            >
              <Plus className="w-4 h-4" />
              Log Room Booking
            </Button>
          </div>

          <div className="bg-white rounded-card shadow-card border border-[#e2e8f0]">
            {bookings.length === 0 ? (
              <p className="text-center text-[#94a3b8] py-12">No bookings yet</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Room</TableHead>
                    <TableHead>Occupant</TableHead>
                    <TableHead>Purpose</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.room}</TableCell>
                      <TableCell>{b.occupant}</TableCell>
                      <TableCell>{b.purpose}</TableCell>
                      <TableCell>{b.from} – {b.to}</TableCell>
                      <TableCell>{b.contact}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[#e50019] hover:text-[#e50019] hover:bg-[#FEF2F2]"
                          onClick={() => {
                            setBookings((prev) => prev.filter((x) => x.id !== b.id));
                            toast.error('Booking cancelled');
                          }}
                        >
                          Cancel
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>

      {/* Booking Form Sheet */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
          <SheetHeader className="px-6 pt-6 pb-4 border-b border-[#e2e8f0]">
            <SheetTitle className="text-[#001c43]">
              {step === 'select-room' ? 'Select Available Room' : `Book ${selectedRoom}`}
            </SheetTitle>
          </SheetHeader>

          {/* Step 1: Select Room */}
          {step === 'select-room' && (
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <p className="text-[#64748b] text-sm mb-4">
                Choose a room with available time slots
              </p>
              <div className="flex flex-col gap-3">
                {availableRooms.map(({ room, slots }) => (
                  <div
                    key={room}
                    className="border border-[#e2e8f0] rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[#001c43] font-semibold text-sm">{room}</span>
                      <Badge className="bg-[#ECFDF5] text-[#22c55e] border-0 text-[10px]">
                        Available
                      </Badge>
                    </div>
                    <div className="flex flex-col gap-2">
                      {slots.map((slot, i) => (
                        <button
                          key={i}
                          onClick={() => handleSelectRoom(room, slot.from, slot.to)}
                          className="flex items-center justify-between bg-[#F8FAFC] hover:bg-[#EEF4FF] rounded-lg px-3 py-2.5 transition-colors text-left"
                        >
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-[#64748b]" />
                            <span className="text-[#001c43] text-sm font-medium">
                              {formatTime(slot.from)} – {formatTime(slot.to)}
                            </span>
                          </div>
                          <span className="text-[#2A7DE1] text-xs font-medium">Select</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Rooms with no availability */}
                {Object.entries(roomAvailability)
                  .filter(([, slots]) => slots.length === 0)
                  .map(([room]) => (
                    <div key={room} className="border border-[#e2e8f0] rounded-xl p-4 opacity-50">
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748b] font-semibold text-sm">{room}</span>
                        <Badge className="bg-[#FEF2F2] text-[#e50019] border-0 text-[10px]">
                          Fully Booked
                        </Badge>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Step 2: Fill Details */}
          {step === 'fill-details' && (
            <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4">
              <button
                onClick={() => setStep('select-room')}
                className="flex items-center gap-1.5 text-[#2A7DE1] text-sm font-medium hover:underline self-start"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Change room
              </button>

              {/* Selected room + time */}
              <div className="bg-[#EEF4FF] rounded-xl p-4">
                <p className="text-[#1A4B9C] text-sm font-semibold">{selectedRoom}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Clock className="w-3.5 h-3.5 text-[#1A4B9C]" />
                  <span className="text-[#1A4B9C] text-xs">
                    Available: {formatTime(defaultFrom)} – {formatTime(defaultTo)}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-[#374151] mb-1.5 block">
                  Occupant Name <span className="text-[#e50019]">*</span>
                </label>
                <Input
                  placeholder="e.g. Student Council"
                  value={form.occupant}
                  onChange={(e) => update('occupant', e.target.value)}
                  className="rounded-xl border-[#e2e8f0]"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[#374151] mb-1.5 block">
                  Purpose <span className="text-[#94a3b8] font-normal">(optional)</span>
                </label>
                <Input
                  placeholder="e.g. General Assembly"
                  value={form.purpose}
                  onChange={(e) => update('purpose', e.target.value)}
                  className="rounded-xl border-[#e2e8f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-[#374151] mb-1.5 block">From</label>
                  <Input
                    type="time"
                    value={form.from}
                    onChange={(e) => update('from', e.target.value)}
                    className="rounded-xl border-[#e2e8f0]"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-[#374151] mb-1.5 block">To</label>
                  <Input
                    type="time"
                    value={form.to}
                    onChange={(e) => update('to', e.target.value)}
                    className="rounded-xl border-[#e2e8f0]"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-[#374151] mb-1.5 block">
                  Contact Person <span className="text-[#94a3b8] font-normal">(optional)</span>
                </label>
                <Input
                  placeholder="e.g. J. Dela Cruz"
                  value={form.contact}
                  onChange={(e) => update('contact', e.target.value)}
                  className="rounded-xl border-[#e2e8f0]"
                />
              </div>

              <Button
                onClick={handleSave}
                disabled={!canSave}
                className="w-full h-11 bg-[#001c43] hover:bg-[#0F2D5E] text-white rounded-[14px] font-semibold mt-2"
              >
                Save Booking
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

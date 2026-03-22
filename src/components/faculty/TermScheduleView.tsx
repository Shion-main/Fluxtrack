'use client';

import { useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
  UserCheck,
  Clock,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import ModalityBadge from '@/components/shared/ModalityBadge';
import { cn } from '@/lib/utils';
import { mockTermSchedule, mockAcademicTerm, type DayOfWeek } from '@/lib/mock-data';

const days: { key: DayOfWeek; label: string; short: string }[] = [
  { key: 'mon', label: 'Monday',    short: 'Mon' },
  { key: 'tue', label: 'Tuesday',   short: 'Tue' },
  { key: 'wed', label: 'Wednesday', short: 'Wed' },
  { key: 'thu', label: 'Thursday',  short: 'Thu' },
  { key: 'fri', label: 'Friday',    short: 'Fri' },
  { key: 'sat', label: 'Saturday',  short: 'Sat' },
];

function getTodayDay(): DayOfWeek {
  const jsDay = new Date().getDay(); // 0=Sun,1=Mon...6=Sat
  const map: Record<number, DayOfWeek> = { 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat' };
  return map[jsDay] ?? 'mon';
}

function getWeekDates(offset: number) {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset + offset * 7);

  const saturday = new Date(monday);
  saturday.setDate(monday.getDate() + 5);

  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const year = monday.getFullYear();

  return {
    monday,
    saturday,
    label: `${fmt(monday)} – ${fmt(saturday)}, ${year}`,
  };
}

function getDayDate(day: DayOfWeek, weekOffset: number) {
  const dayIndex: Record<DayOfWeek, number> = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5 };
  const { monday } = getWeekDates(weekOffset);
  const d = new Date(monday);
  d.setDate(monday.getDate() + dayIndex[day]);
  return d;
}

export default function TermScheduleView() {
  const today = getTodayDay();
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(today);
  const [weekOffset, setWeekOffset] = useState(0);

  const daySchedule = mockTermSchedule
    .filter((s) => s.day_of_week === selectedDay);

  const classCountByDay = (day: DayOfWeek) =>
    mockTermSchedule.filter((s) => s.day_of_week === day).length;

  const selectedDate = getDayDate(selectedDay, weekOffset);
  const dayLabel = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const weekDates = getWeekDates(weekOffset);
  const isCurrentWeek = weekOffset === 0;

  return (
    <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-[#e2e8f0] flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-[#001c43] font-bold text-xl flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#64748b]" />
            Term Schedule
          </h2>
          <p className="text-[#64748b] text-sm mt-0.5">{mockAcademicTerm.label}</p>
        </div>

        {/* Week Navigator */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekOffset((v) => v - 1)}
            className="w-8 h-8 rounded-lg border border-[#e2e8f0] flex items-center justify-center hover:bg-[#F3F4F6] transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-[#64748b]" />
          </button>
          <span className="text-[#001c43] text-sm font-medium min-w-[180px] text-center">
            {weekDates.label}
          </span>
          <button
            onClick={() => setWeekOffset((v) => v + 1)}
            className="w-8 h-8 rounded-lg border border-[#e2e8f0] flex items-center justify-center hover:bg-[#F3F4F6] transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-[#64748b]" />
          </button>
          {weekOffset !== 0 && (
            <button
              onClick={() => setWeekOffset(0)}
              className="text-[#2A7DE1] text-xs font-medium hover:underline ml-1"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* Day Selector */}
      <div className="px-6 py-3 border-b border-[#e2e8f0] flex items-center gap-2 overflow-x-auto">
        {days.map((d) => {
          const isSelected = selectedDay === d.key;
          const isToday = d.key === today && isCurrentWeek;
          const count = classCountByDay(d.key);

          return (
            <button
              key={d.key}
              onClick={() => setSelectedDay(d.key)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1.5',
                isSelected && isToday && 'bg-[#001c43] text-white ring-2 ring-[#2A7DE1]/30 ring-offset-2',
                isSelected && !isToday && 'bg-[#001c43] text-white',
                !isSelected && isToday && 'bg-[#EEF4FF] text-[#1A4B9C] font-semibold',
                !isSelected && !isToday && 'bg-[#F3F4F6] text-[#64748b] hover:bg-[#e2e8f0]',
              )}
            >
              {d.short}
              <span className={cn(
                'text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center',
                isSelected ? 'bg-white/20 text-white' : 'bg-black/5 text-inherit',
              )}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Day Label */}
      <div className="px-6 py-3 border-b border-[#e2e8f0] flex items-center justify-between">
        <span className="text-[#001c43] font-semibold text-sm">{dayLabel}</span>
        <span className="text-[#64748b] text-xs">
          {daySchedule.length} {daySchedule.length === 1 ? 'class' : 'classes'}
        </span>
      </div>

      {/* Class Cards */}
      <div className="flex flex-col gap-3 p-4">
        {daySchedule.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-[#e2e8f0] rounded-2xl px-4 py-4"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[#64748b] text-[11px]">{item.time}</span>
              <ModalityBadge modality={item.modality} />
            </div>
            <p className="text-[#001c43] font-semibold text-sm">
              {item.code}: {item.name}
            </p>
            <div className="flex items-center gap-3 text-[#94a3b8] text-[11px] mt-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {item.room}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {item.section}
              </span>
              <span className="flex items-center gap-1">
                <UserCheck className="w-3 h-3" />
                {item.students}
              </span>
            </div>
          </div>
        ))}

        {daySchedule.length === 0 && (
          <div className="py-12 text-center">
            <CalendarDays className="w-10 h-10 text-[#e2e8f0] mx-auto mb-3" />
            <p className="text-[#94a3b8] text-sm">No classes scheduled</p>
          </div>
        )}
      </div>
    </div>
  );
}

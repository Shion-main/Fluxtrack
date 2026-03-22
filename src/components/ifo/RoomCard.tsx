'use client';

import StatusBadge from '@/components/shared/StatusBadge';
import { cn } from '@/lib/utils';
import type { RoomItem } from '@/lib/mock-data';

export default function RoomCard({
  room,
  onClick,
}: {
  room: RoomItem;
  onClick: () => void;
}) {
  const isOccupied = room.facultyName || room.occupant;
  const isOverstay = room.status === 'overstay';

  return (
    <button
      onClick={onClick}
      className={cn(
        'bg-white rounded-[14px] border border-[#e2e8f0] cursor-pointer hover:shadow-md p-3 text-left relative transition-shadow',
        isOverstay && 'animate-pulse',
      )}
    >
      {isOverstay && (
        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#e50019] animate-pulse" />
      )}

      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[#001c43] font-bold text-sm">{room.roomCode}</span>
        <StatusBadge status={room.status} />
      </div>

      {isOccupied ? (
        <>
          <p className="text-gray-700 text-xs">{room.facultyName ?? room.occupant}</p>
          {room.courseCode && (
            <span className="inline-block bg-[#F3F4F6] text-[#64748b] text-[10px] px-1.5 py-0.5 rounded mt-1">
              {room.courseCode}
            </span>
          )}
        </>
      ) : (
        <p className="text-gray-400 text-xs">Available</p>
      )}

      {(room.timeRemaining || room.holdUntil) && (
        <p className="text-gray-400 text-xs mt-1.5">
          {room.timeRemaining ?? room.holdUntil}
        </p>
      )}
    </button>
  );
}

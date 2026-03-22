'use client';

import { Bell, Headphones, Users, Shield, ChevronRight } from 'lucide-react';

export default function QuickAssistCard({
  onContactIFO,
  onContactHR,
  onContactGuard,
}: {
  onContactIFO: () => void;
  onContactHR: () => void;
  onContactGuard: () => void;
}) {
  const buttons = [
    { icon: Headphones, label: 'Contact IFO', onClick: onContactIFO },
    { icon: Users, label: 'Contact HR', onClick: onContactHR },
    { icon: Shield, label: 'Contact Guard', onClick: onContactGuard },
  ];

  return (
    <div className="bg-[#e50019] rounded-card overflow-hidden">
      <div className="px-5 py-4 flex items-center gap-3">
        <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-sm">Quick Assistance</p>
          <p className="text-white/70 text-xs">Immediate support for faculty</p>
        </div>
      </div>

      <div className="px-4 pb-4 flex flex-col gap-2">
        {buttons.map((btn) => (
          <button
            key={btn.label}
            onClick={btn.onClick}
            className="w-full h-10 bg-white text-[#e50019] hover:bg-white/90 font-semibold text-sm rounded-xl shadow-sm flex items-center justify-between px-4 transition-colors"
          >
            <span className="flex items-center gap-2">
              <btn.icon className="w-4 h-4" />
              {btn.label}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ))}
      </div>
    </div>
  );
}

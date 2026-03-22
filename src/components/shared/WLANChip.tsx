'use client';

import { Wifi, WifiOff } from 'lucide-react';

export default function WLANChip({ connected }: { connected: boolean }) {
  if (connected) {
    return (
      <div className="flex flex-col gap-0.5 border border-[#22c55e] bg-[#ECFDF5] rounded-full px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-[#22c55e] rounded-full animate-pulse" />
          <Wifi className="w-3.5 h-3.5 text-[#22c55e]" />
          <span className="text-[#1A7A4A] text-xs font-medium">WLAN Connected</span>
        </div>
        <span className="text-[10px] text-[#1A7A4A]/70 pl-2">Campus Wi-Fi (MCM DOMAIN)</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5 border border-[#f97316] bg-[#FFF7ED] rounded-full px-3 py-1.5">
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 bg-[#f97316] rounded-full animate-pulse" />
        <WifiOff className="w-3.5 h-3.5 text-[#f97316]" />
        <span className="text-[#f97316] text-xs font-medium">WLAN Disconnected</span>
      </div>
      <span className="text-[10px] text-[#f97316]/70 pl-2">Off Campus / Personal Network</span>
    </div>
  );
}

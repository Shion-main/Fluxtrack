'use client';

import { Building2, Wifi, WifiOff } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { mockWlan } from '@/lib/mock-data';

export default function WlanStatusCard({
  connected,
  onToggle,
}: {
  connected: boolean;
  onToggle: () => void;
}) {
  const details = [
    { label: 'Network SSID', value: mockWlan.ssid, color: '' },
    { label: 'Signal Strength', value: mockWlan.signal, color: 'text-[#22c55e]' },
    { label: 'F2F Check-in', value: 'Enabled', color: 'text-[#22c55e]' },
    { label: 'Blended Check-in', value: 'Enabled', color: 'text-[#22c55e]' },
    { label: 'Online Check-in', value: 'Enabled', color: 'text-[#22c55e]' },
  ];

  return (
    <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px]">
      <div className="h-[49.8px] px-5 flex items-center justify-between border-b border-[#e2e8f0]">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#64748b]" />
          <span className="text-sm font-semibold text-[#001c43]">WLAN Geo-fence Status</span>
        </div>
        <Switch checked={connected} onCheckedChange={onToggle} />
      </div>

      <div className="px-5 py-4">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${connected ? 'bg-[#ECFDF5]' : 'bg-[#FFF7ED]'}`}>
            {connected
              ? <Wifi className="w-5 h-5 text-[#22c55e]" />
              : <WifiOff className="w-5 h-5 text-[#f97316]" />}
          </div>
          <div>
            <p className="text-[#001c43] font-semibold text-sm">
              {connected ? 'On Campus' : 'Off Campus'}
            </p>
            <p className="text-[#64748b] text-xs">
              {connected ? 'Connected to MCM DOMAIN network' : 'Not connected to campus network'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-y-2.5">
          {details.map((d) => (
            <div key={d.label} className="contents">
              <span className="text-[#94a3b8] text-xs">{d.label}</span>
              <span className={`text-xs font-medium text-right ${d.color || 'text-[#001c43]'}`}>
                {d.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

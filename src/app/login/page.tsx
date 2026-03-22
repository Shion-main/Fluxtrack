'use client';

import { useRouter } from 'next/navigation';
import {
  Shield,
  ShieldCheck,
  Wifi,
  Monitor,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex">
      {/* ── Desktop Left Panel ─────────────────────────────────────── */}
      <div className="hidden lg:flex flex-[0_0_55%] relative overflow-hidden bg-[#001c43]">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(#2A7DE1 1px, transparent 1px), linear-gradient(90deg, #2A7DE1 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#001c43]/95 via-[#001c43]/85 to-[#0F2D5E]/90" />

        {/* Content */}
        <div className="absolute bottom-16 left-12 right-12 z-10">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mb-8">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-white font-bold text-[40px] leading-[1.15] mb-4">
            Smart attendance for MMCM faculty.
          </h1>
          <p className="text-white/70 text-base leading-relaxed mb-8 max-w-md">
            FluxTrack enables real-time class verification, room monitoring,
            and automated attendance records — all in one place.
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            {[
              { icon: ShieldCheck, label: 'WLAN Geo-fenced' },
              { icon: Wifi, label: 'Offline-First' },
              { icon: Monitor, label: 'Multimodal Support' },
            ].map((f) => (
              <span
                key={f.label}
                className="bg-white/10 border border-white/20 text-white/90 text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5"
              >
                <f.icon className="w-3.5 h-3.5" />
                {f.label}
              </span>
            ))}
          </div>

          <p className="text-white/30 text-[11px] mt-10">
            © 2026 Faculty Attendance Monitoring System
          </p>
        </div>
      </div>

      {/* ── Right Panel / Mobile Full Page ─────────────────────────── */}
      <div className="flex-1 bg-white flex flex-col items-center justify-between py-10 px-6 lg:px-12 min-h-screen lg:min-h-0">
        {/* Top — Logo */}
        <div className="flex flex-col items-center mb-8 lg:mb-0">
          <img
            src="/Mapua Logo primary logo.png"
            alt="Mapúa Malayan Colleges Mindanao"
            className="h-24 lg:h-28 w-auto"
          />
        </div>

        {/* Middle — Form */}
        <div className="flex-1 flex flex-col justify-center w-full max-w-sm">
          <h2 className="text-[#001c43] font-bold text-2xl lg:text-3xl mb-1 text-center lg:text-left">
            Welcome back
          </h2>
          <p className="text-[#64748b] text-sm mb-6 text-center lg:text-left">
            Sign in with your institutional account to continue
          </p>

          {/* Microsoft SSO */}
          <Button
            onClick={() => router.push('/select-role')}
            variant="outline"
            className="w-full h-12 border-gray-200 hover:bg-gray-50 shadow-sm rounded-xl flex items-center justify-center gap-3 text-[#001c43] font-medium text-sm"
          >
            <div className="grid grid-cols-2 gap-[2px]">
              <div className="w-[7px] h-[7px] bg-[#F25022]" />
              <div className="w-[7px] h-[7px] bg-[#7FBA00]" />
              <div className="w-[7px] h-[7px] bg-[#00A4EF]" />
              <div className="w-[7px] h-[7px] bg-[#FFB900]" />
            </div>
            Continue with Microsoft Account
          </Button>
          <p className="text-[#94a3b8] text-xs text-center mt-2">
            Use your institutional Office 365
          </p>
        </div>

        {/* Bottom */}
        <div className="flex flex-col items-center mt-8">
          <div className="flex items-center gap-4 text-xs text-[#94a3b8]">
            <span className="hover:underline cursor-pointer">Privacy Policy</span>
            <span>|</span>
            <span className="hover:underline cursor-pointer">Terms of Use</span>
            <span>|</span>
            <span className="hover:underline cursor-pointer">Help &amp; Support</span>
          </div>
          <span className="text-[10px] text-[#cbd5e1] mt-1">v1.0</span>
        </div>
      </div>
    </div>
  );
}

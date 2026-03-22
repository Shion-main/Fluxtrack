'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Settings,
  Mail,
  Briefcase,
  Clock,
  Building2,
  Shield,
  LogOut,
  Bell,
  BellRing,
  Timer,
  HelpCircle,
  MailCheck,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { mockFaculty } from '@/lib/mock-data';

const preferenceItems = [
  {
    key: 'push',
    label: 'Push Notifications',
    description: 'Session start/end alerts, assist requests, disputes',
    icon: Bell,
    defaultValue: true,
  },
  {
    key: 'email',
    label: 'Email Summaries',
    description: 'Daily attendance summary email',
    icon: MailCheck,
    defaultValue: false,
  },
  {
    key: 'checkin_reminder',
    label: 'Auto Check-in Reminder',
    description: 'Remind 5 minutes before scheduled class',
    icon: BellRing,
    defaultValue: true,
  },
  {
    key: 'extension_alerts',
    label: 'Extension Alerts',
    description: 'Notify when incoming faculty requests extension',
    icon: Timer,
    defaultValue: true,
  },
  {
    key: 'assist_confirm',
    label: 'Quick Assist Confirmation',
    description: 'Confirm before sending Quick Assist request',
    icon: HelpCircle,
    defaultValue: true,
  },
];

export default function ProfileSettingsView() {
  const router = useRouter();
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(preferenceItems.map((p) => [p.key, p.defaultValue])),
  );

  const togglePref = (key: string) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      toast.success(next[key] ? 'Enabled' : 'Disabled', {
        description: preferenceItems.find((p) => p.key === key)?.label,
      });
      return next;
    });
  };

  const profileFields = [
    { label: 'Department', value: mockFaculty.department, icon: Building2 },
    { label: 'Role', value: mockFaculty.role, icon: User },
    {
      label: 'Status',
      value: 'Active',
      icon: Shield,
      valueClass: 'text-[#22c55e] font-semibold',
      dot: true,
    },
    { label: 'Email', value: mockFaculty.email, icon: Mail },
    { label: 'Employment', value: mockFaculty.employmentType, icon: Briefcase },
    { label: 'Last Login', value: mockFaculty.lastLogin, icon: Clock },
  ];

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      {/* Header */}
      <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px] overflow-hidden">
        <div className="h-[49.8px] px-6 flex items-center gap-2 border-b border-[#e2e8f0]">
          <Settings className="w-4 h-4 text-[#64748b]" />
          <span className="text-sm font-semibold text-[#001c43]">Profile &amp; Settings</span>
        </div>

        {/* Profile Info */}
        <div className="px-6 py-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-[#2A7DE1] rounded-2xl text-white font-bold text-2xl flex items-center justify-center shrink-0">
              {mockFaculty.initials}
            </div>
            <div>
              <p className="text-[#001c43] font-bold text-xl">{mockFaculty.name}</p>
              <p className="text-[#64748b] text-sm">{mockFaculty.id}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {profileFields.map((field) => (
              <div key={field.label} className="bg-[#F8FAFC] rounded-xl p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <field.icon className="w-3.5 h-3.5 text-[#94a3b8]" />
                  <span className="text-[#94a3b8] text-xs font-medium">{field.label}</span>
                </div>
                <p className={`text-sm font-medium ${field.valueClass ?? 'text-[#001c43]'} flex items-center gap-1.5`}>
                  {field.dot && (
                    <span className="w-2 h-2 rounded-full bg-[#22c55e] shrink-0" />
                  )}
                  {field.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px] overflow-hidden">
        <div className="h-[49.8px] px-6 flex items-center gap-2 border-b border-[#e2e8f0]">
          <Bell className="w-4 h-4 text-[#64748b]" />
          <span className="text-sm font-semibold text-[#001c43]">Notification Preferences</span>
        </div>

        <div className="divide-y divide-[#f1f5f9]">
          {preferenceItems.map((item) => (
            <div key={item.key} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 bg-[#F3F4F6] rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                  <item.icon className="w-4 h-4 text-[#64748b]" />
                </div>
                <div>
                  <p className="text-[#001c43] text-sm font-medium">{item.label}</p>
                  <p className="text-[#94a3b8] text-xs mt-0.5">{item.description}</p>
                </div>
              </div>
              <Switch
                checked={prefs[item.key]}
                onCheckedChange={() => togglePref(item.key)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Account */}
      <div className="bg-white rounded-card shadow-card border border-[#e2e8f0] border-[0.8px] overflow-hidden">
        <div className="h-[49.8px] px-6 flex items-center gap-2 border-b border-[#e2e8f0]">
          <Shield className="w-4 h-4 text-[#64748b]" />
          <span className="text-sm font-semibold text-[#001c43]">Account</span>
        </div>

        <div className="px-6 py-5">
          <div className="bg-[#F8FAFC] rounded-xl p-4 mb-4">
            <p className="text-[#001c43] text-sm font-medium">Authentication</p>
            <p className="text-[#64748b] text-xs mt-1">
              Microsoft Entra ID (SSO) — Managed by your institution
            </p>
          </div>

          <Button
            variant="outline"
            className="w-full border-[#e50019] text-[#e50019] hover:bg-[#FEF2F2] hover:text-[#e50019] rounded-[14px] h-12 font-semibold"
            onClick={() => {
              toast.info('Signed out of FluxTrack');
              router.push('/login');
            }}
          >
            <LogOut className="w-4 h-4 mr-1" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}

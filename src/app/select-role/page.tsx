'use client';

import { useRouter } from 'next/navigation';
import {
  Shield,
  User,
  Building2,
  ClipboardList,
  FileText,
  ChevronRight,
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  User, Building2, ClipboardList, Shield, FileText,
};

const roles = [
  { id: 'faculty', label: 'Faculty', desc: 'Class check-in, schedule, quick assist',
    href: '/dashboard', color: '#001c43', icon: 'User' },
  { id: 'ifo', label: 'IFO Admin', desc: 'Room monitoring, bookings, disputes',
    href: '/ifo', color: '#2A7DE1', icon: 'Building2' },
  { id: 'checker', label: 'Checker', desc: 'Floor checklist, shift management',
    href: '/checker', color: '#f97316', icon: 'ClipboardList' },
  { id: 'guard', label: 'Guard', desc: 'Room status, assist notifications',
    href: '/guard', color: '#5b21b6', icon: 'Shield' },
  { id: 'hr', label: 'HR Admin', desc: 'Attendance records, payroll export',
    href: '/hr', color: '#1A7A4A', icon: 'FileText' },
];

export default function SelectRolePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center justify-center px-6 py-12">
      <div className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 bg-[#001c43] rounded-lg flex items-center justify-center">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <span className="text-[#2A7DE1] font-bold text-2xl">FluxTrack</span>
      </div>

      <h1 className="text-[#001c43] font-bold text-2xl mb-2 text-center">Select Role to Preview</h1>
      <p className="text-[#64748b] text-sm text-center mb-8">
        This is a prototype demo — choose a role to explore
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-2xl">
        {roles.map((role) => {
          const Icon = iconMap[role.icon] ?? User;
          return (
            <button
              key={role.id}
              onClick={() => router.push(role.href)}
              className="bg-white rounded-[20px] border border-[#e2e8f0] shadow-card p-6 cursor-pointer hover:shadow-md transition-all text-left"
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = role.color)}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e2e8f0')}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ backgroundColor: `${role.color}20` }}
              >
                <Icon className="w-6 h-6" style={{ color: role.color }} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#001c43] font-bold text-lg">{role.label}</p>
                  <p className="text-[#64748b] text-sm mt-1">{role.desc}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-[#94a3b8] shrink-0 ml-2" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

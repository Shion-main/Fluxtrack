'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileTopBar from '@/components/layout/MobileTopBar';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import FacultyProfileCard from '@/components/faculty/FacultyProfileCard';
import ScheduleColumn from '@/components/faculty/ScheduleColumn';
import ScheduleMobileView from '@/components/faculty/ScheduleMobileView';
import CheckInPanel from '@/components/faculty/CheckInPanel';
import CheckInPanelMobile from '@/components/faculty/CheckInPanelMobile';
import ActiveSessionPanel from '@/components/faculty/ActiveSessionPanel';
import QuickAssistCard from '@/components/faculty/QuickAssistCard';
import WlanStatusCard from '@/components/faculty/WlanStatusCard';
import ActivityFeedCard from '@/components/faculty/ActivityFeedCard';
import AttendanceHistoryView from '@/components/faculty/AttendanceHistoryView';
import TermScheduleView from '@/components/faculty/TermScheduleView';
import ProfileSettingsView from '@/components/faculty/ProfileSettingsView';
import WeekStatsCard from '@/components/faculty/WeekStatsCard';
import CheckInModal from '@/components/faculty/CheckInModal';
import EndSessionModal from '@/components/faculty/EndSessionModal';
import DeclareEnRouteModal from '@/components/faculty/DeclareEnRouteModal';
import ExtensionRequestModal from '@/components/faculty/ExtensionRequestModal';
import QuickAssistModal from '@/components/faculty/QuickAssistModal';
import { mockFaculty, mockSchedule } from '@/lib/mock-data';

type SessionState = 'upcoming' | 'active' | 'en_route' | 'completed' | 'early_end' | 'absent';

export default function DashboardPage() {
  const router = useRouter();
  const [wlanConnected, setWlanConnected] = useState(true);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showAssistModal, setShowAssistModal] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [showEnRouteModal, setShowEnRouteModal] = useState(false);
  const [showExtensionModal, setShowExtensionModal] = useState(false);
  const [selectedModality, setSelectedModality] = useState<'f2f' | 'blended' | 'online'>('f2f');
  const [selectedClassId, setSelectedClassId] = useState(1);
  const [mobileTab, setMobileTab] = useState('home');
  const [desktopView, setDesktopView] = useState<'dashboard' | 'history' | 'schedule' | 'profile'>('dashboard');
  const [currentTime, setCurrentTime] = useState('');

  // Session lifecycle state
  const [sessionState, setSessionState] = useState<SessionState>('upcoming');
  const [sessionStartedAt, setSessionStartedAt] = useState<number>(0);

  const selectedClass = mockSchedule.find((s) => s.id === selectedClassId) ?? mockSchedule[0];
  const elapsedMinutes = sessionStartedAt ? Math.floor((Date.now() - sessionStartedAt) / 1000 / 60) : 0;

  // Check if next class is within 15 minutes (mock: class at index+1)
  const currentIdx = mockSchedule.findIndex((s) => s.id === selectedClassId);
  const hasNextClassSoon = currentIdx < mockSchedule.length - 1;

  useEffect(() => {
    const tick = () =>
      setCurrentTime(
        new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  // ── Session lifecycle handlers ──

  const handleSessionStart = () => {
    setSessionState('active');
    setSessionStartedAt(Date.now());
  };

  const handleEndSession = () => {
    setShowEndModal(false);
    const wasEarly = elapsedMinutes < 40;
    setSessionState(wasEarly ? 'early_end' : 'completed');
    toast.success(wasEarly ? 'Session ended early' : 'Session completed', {
      description: `${selectedClass.code} — ${wasEarly ? 'Early End recorded' : 'Completed successfully'}`,
    });
    // Reset after showing result briefly
    setTimeout(() => {
      setSessionState('upcoming');
      setSessionStartedAt(0);
    }, 3000);
  };

  const handleDeclareEnRoute = (eta: number, reason: string) => {
    setShowEnRouteModal(false);
    setSessionState('en_route');
    toast.info(`En Route declared — ${eta} min ETA`, {
      description: `Room ${selectedClass.room} held for ${eta + 10} minutes`,
    });
    // Simulate arriving after a few seconds (for demo)
    setTimeout(() => {
      toast.success('Arrived! You can now start your class.');
      setSessionState('upcoming');
    }, 8000);
  };

  const handleExtensionResult = (status: 'approved' | 'denied' | 'auto_approved') => {
    if (status === 'approved' || status === 'auto_approved') {
      toast.success('Extension approved!');
    } else {
      toast.warning('Extension denied — 5-min courtesy window started');
    }
  };

  // ── Render helpers ──

  const renderCenterPanel = () => {
    if (sessionState === 'active') {
      return (
        <ActiveSessionPanel
          selectedClass={selectedClass}
          modality={selectedModality}
          startedAt={sessionStartedAt}
          onEndSession={() => setShowEndModal(true)}
          onRequestExtension={() => setShowExtensionModal(true)}
        />
      );
    }

    return (
      <CheckInPanel
        selectedClass={selectedClass}
        selectedModality={selectedModality}
        onModalityChange={setSelectedModality}
        onStartClass={() => setShowCheckInModal(true)}
        onDeclareEnRoute={() => setShowEnRouteModal(true)}
      />
    );
  };

  const renderMobileCenter = () => {
    if (sessionState === 'active') {
      return (
        <ActiveSessionPanel
          selectedClass={selectedClass}
          modality={selectedModality}
          startedAt={sessionStartedAt}
          onEndSession={() => setShowEndModal(true)}
          onRequestExtension={() => setShowExtensionModal(true)}
        />
      );
    }

    return (
      <CheckInPanelMobile
        selectedClass={selectedClass}
        selectedModality={selectedModality}
        onModalityChange={setSelectedModality}
        onStartClass={() => setShowCheckInModal(true)}
        onDeclareEnRoute={() => setShowEnRouteModal(true)}
      />
    );
  };

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden">
      <Sidebar role="faculty" activeItem={desktopView === 'history' ? 'activity' : desktopView === 'schedule' ? 'schedule' : desktopView === 'profile' ? 'profile' : 'dashboard'} onNavigate={(item) => {
        switch (item) {
          case 'dashboard': setDesktopView('dashboard'); setMobileTab('home'); break;
          case 'activity': setDesktopView('history'); setMobileTab('activity'); break;
          case 'schedule': setDesktopView('schedule'); setMobileTab('schedule'); break;
          case 'profile':
          case 'preferences': setDesktopView('profile'); break;
          case 'logout': toast.info('Signed out of FluxTrack'); router.push('/login'); break;
        }
      }} />

      <div className="flex flex-col flex-1 lg:ml-56 overflow-hidden">
        <MobileTopBar title={sessionState === 'active' ? 'Active Session' : 'Quick Check-in'} notificationCount={3} />

        <TopBar
          greeting={greeting}
          facultyName={mockFaculty.name}
          department={mockFaculty.department}
          wlanConnected={wlanConnected}
          notificationCount={3}
          currentTime={currentTime}
          currentDate="Tuesday, February 24, 2026"
        />

        <div className="flex-1 overflow-y-auto pb-16 lg:pb-0">
          {/* ── Mobile View ──────────────────────────────────── */}
          <div className="lg:hidden flex flex-col gap-3 px-4 pt-4">
            {mobileTab === 'home' && (
              <>
                <FacultyProfileCard variant="mobile" />
                {renderMobileCenter()}
              </>
            )}

            {mobileTab === 'schedule' && (
              <TermScheduleView />
            )}

            {mobileTab === 'activity' && <AttendanceHistoryView />}

            {mobileTab === 'settings' && (
              <div className="flex flex-col gap-3">
                <div className="bg-white rounded-[20px] px-5 py-5 shadow-sm border border-[#e2e8f0]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-[#2A7DE1] rounded-full text-white font-bold text-lg flex items-center justify-center shrink-0">
                      {mockFaculty.initials}
                    </div>
                    <div>
                      <p className="text-[#001c43] font-bold text-sm">{mockFaculty.name}</p>
                      <p className="text-[#64748b] text-xs">{mockFaculty.id}</p>
                      <p className="text-[#94a3b8] text-xs">{mockFaculty.department}</p>
                    </div>
                  </div>
                  <div className="border-t border-gray-100 pt-3 grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-[#94a3b8] text-xs block">Role</span><span className="text-[#001c43] font-medium">Faculty</span></div>
                    <div><span className="text-[#94a3b8] text-xs block">Status</span><span className="text-[#22c55e] font-medium">Active</span></div>
                  </div>
                </div>
                <div className="bg-white rounded-[20px] px-5 py-5 shadow-sm border border-[#e2e8f0]">
                  <p className="text-[#001c43] font-bold text-sm mb-3">Preferences</p>
                  <div className="flex items-center justify-between py-2.5 border-b border-gray-100">
                    <span className="text-sm text-[#374151]">Push Notifications</span>
                    <Switch checked={true} />
                  </div>
                  <div className="flex items-center justify-between py-2.5 border-b border-gray-100">
                    <span className="text-sm text-[#374151]">Email Summaries</span>
                    <Switch checked={false} />
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-sm text-[#374151]">Auto Check-in Reminder</span>
                    <Switch checked={true} />
                  </div>
                </div>
                <Button variant="outline" className="w-full border-[#e50019] text-[#e50019] hover:bg-[#FEF2F2] hover:text-[#e50019] rounded-[14px] h-12" onClick={() => { toast.info('Signed out of FluxTrack'); router.push('/login'); }}>
                  Sign Out
                </Button>
              </div>
            )}
          </div>

          {/* ── Desktop View ─────────────────────────────────── */}
          <div className="hidden lg:block lg:px-5 lg:py-5">
            {desktopView === 'history' ? (
              <AttendanceHistoryView />
            ) : desktopView === 'schedule' ? (
              <TermScheduleView />
            ) : desktopView === 'profile' ? (
              <ProfileSettingsView />
            ) : (
              <div className="grid grid-cols-[300px_1fr_280px] gap-4 h-full">
                {/* Left column */}
                <div className="flex flex-col gap-4">
                  <ScheduleColumn
                    schedule={mockSchedule}
                    selectedId={selectedClassId}
                    onSelect={(item) => {
                      if (sessionState !== 'active') {
                        setSelectedClassId(item.id);
                      }
                    }}
                  />
                  <FacultyProfileCard variant="desktop" />
                </div>

                {/* Center column */}
                <div className="flex flex-col gap-4">
                  {renderCenterPanel()}

                  <WeekStatsCard />
                </div>

                {/* Right column */}
                <div className="flex flex-col gap-4">
                  <QuickAssistCard
                    onContactIFO={() => setShowAssistModal(true)}
                    onContactHR={() => setShowAssistModal(true)}
                    onContactGuard={() => setShowAssistModal(true)}
                  />
                  <WlanStatusCard
                    connected={wlanConnected}
                    onToggle={() => setWlanConnected((v) => !v)}
                  />
                  <ActivityFeedCard onViewAll={() => setDesktopView('history')} />
                </div>
              </div>
            )}
          </div>
        </div>

        <MobileBottomNav role="faculty" activeTab={mobileTab} onTabChange={setMobileTab} />
      </div>

      {/* ── Modals ── */}
      <CheckInModal
        open={showCheckInModal}
        onOpenChange={setShowCheckInModal}
        selectedClass={selectedClass}
        modality={selectedModality}
        isOffCampus={!wlanConnected}
        onSessionStart={handleSessionStart}
      />
      <EndSessionModal
        open={showEndModal}
        onOpenChange={setShowEndModal}
        selectedClass={selectedClass}
        elapsedMinutes={elapsedMinutes}
        onConfirmEnd={handleEndSession}
      />
      <DeclareEnRouteModal
        open={showEnRouteModal}
        onOpenChange={setShowEnRouteModal}
        selectedClass={selectedClass}
        onConfirm={handleDeclareEnRoute}
      />
      <ExtensionRequestModal
        open={showExtensionModal}
        onOpenChange={setShowExtensionModal}
        selectedClass={selectedClass}
        hasIncomingSession={hasNextClassSoon}
        onResult={handleExtensionResult}
      />
      <QuickAssistModal
        open={showAssistModal}
        onOpenChange={setShowAssistModal}
      />
    </div>
  );
}

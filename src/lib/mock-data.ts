// ── Types ──────────────────────────────────────────────────────────────
export type Modality = 'f2f' | 'blended' | 'online';
export type SessionStatus = 'upcoming' | 'active' | 'completed' | 'absent' | 'early-end';
export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';
export type RoomStatus = 'available' | 'active-f2f' | 'active-blended' | 'active-online'
  | 'pending' | 'en-route' | 'absent' | 'overstay' | 'ifo-booking';
export type LockStage = 'unlocked' | 'soft-locked' | 'hard-locked';

export type ScheduleItem = {
  id: number; code: string; name: string; time: string;
  room: string; section: string; students: number;
  modality: Modality; status: SessionStatus;
  day_of_week?: DayOfWeek;
};

export type RoomItem = {
  id: number; roomCode: string; floor: number;
  status: RoomStatus; facultyName?: string; courseCode?: string;
  modality?: Modality; timeRemaining?: string; holdUntil?: string; occupant?: string;
};

export type AttendanceRecord = {
  id: number; date: string; faculty: string; dept: string;
  code: string; room: string; modality: Modality;
  scheduledModality: Modality; duration: string;
  status: SessionStatus | 'checker-flagged';
  lockStage: LockStage; hasDispute: boolean;
};

// ── Faculty Mock Data ──────────────────────────────────────────────────
export const mockFaculty = {
  name: 'Christopher Josh L. Dellosa', firstName: 'Christopher',
  id: 'FAC-2024-0847', initials: 'CJ',
  department: 'College of Computer and Information Science', role: 'Faculty',
  email: 'cjdellosa@mcm.edu.ph',
  employmentType: 'Full-time',
  lastLogin: 'Mar 23, 2026, 7:15 AM',
};

export const mockSchedule: ScheduleItem[] = [
  { id: 1, code: 'AWS103', name: 'AWS Academy Cloud Architecting',
    time: '8:00 - 9:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming' },
  { id: 2, code: 'IS114', name: 'Business Intelligence',
    time: '10:00 - 11:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'blended', status: 'upcoming' },
  { id: 3, code: 'IS134', name: 'Evaluation of Business Performance',
    time: '10:00 - 11:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'online', status: 'upcoming' },
  { id: 4, code: 'IS200D-1', name: 'Capstone Project 1',
    time: '1:00 - 2:30 PM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming' },
  { id: 5, code: 'IS135', name: 'IT Audit and Controls',
    time: '2:30 - 4:30 PM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming' },
];

export const mockAcademicTerm = {
  code: '2025-2026-T2',
  label: '2nd Semester 2025–2026',
  startDate: '2026-01-12',
  endDate: '2026-05-15',
};

export const mockTermSchedule: (ScheduleItem & { day_of_week: DayOfWeek })[] = [
  // Monday — 3 classes
  { id: 101, code: 'AWS103', name: 'AWS Academy Cloud Architecting',
    time: '8:00 - 9:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'mon' },
  { id: 102, code: 'IS200D-1', name: 'Capstone Project 1',
    time: '10:00 - 11:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'mon' },
  { id: 103, code: 'IS135', name: 'IT Audit and Controls',
    time: '1:00 - 3:00 PM', room: 'Room 405', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'mon' },
  // Tuesday — 5 classes
  { id: 104, code: 'AWS103', name: 'AWS Academy Cloud Architecting',
    time: '8:00 - 9:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'tue' },
  { id: 105, code: 'IS114', name: 'Business Intelligence',
    time: '10:00 - 11:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'blended', status: 'upcoming', day_of_week: 'tue' },
  { id: 106, code: 'IS134', name: 'Evaluation of Business Performance',
    time: '10:00 - 11:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'online', status: 'upcoming', day_of_week: 'tue' },
  { id: 107, code: 'IS200D-1', name: 'Capstone Project 1',
    time: '1:00 - 2:30 PM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'tue' },
  { id: 108, code: 'IS135', name: 'IT Audit and Controls',
    time: '2:30 - 4:30 PM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'tue' },
  // Wednesday — 3 classes
  { id: 109, code: 'AWS103', name: 'AWS Academy Cloud Architecting',
    time: '8:00 - 9:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'wed' },
  { id: 110, code: 'IS114', name: 'Business Intelligence',
    time: '10:00 - 11:30 AM', room: 'Room 305', section: 'A323', students: 38, modality: 'blended', status: 'upcoming', day_of_week: 'wed' },
  { id: 111, code: 'IS134', name: 'Evaluation of Business Performance',
    time: '1:00 - 2:30 PM', room: 'Room 302', section: 'A323', students: 38, modality: 'online', status: 'upcoming', day_of_week: 'wed' },
  // Thursday — 4 classes
  { id: 112, code: 'IS114', name: 'Business Intelligence',
    time: '8:00 - 9:30 AM', room: 'Room 305', section: 'A323', students: 38, modality: 'blended', status: 'upcoming', day_of_week: 'thu' },
  { id: 113, code: 'IS134', name: 'Evaluation of Business Performance',
    time: '10:00 - 11:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'online', status: 'upcoming', day_of_week: 'thu' },
  { id: 114, code: 'IS200D-1', name: 'Capstone Project 1',
    time: '1:00 - 2:30 PM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'thu' },
  { id: 115, code: 'IS135', name: 'IT Audit and Controls',
    time: '2:30 - 4:30 PM', room: 'Room 405', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'thu' },
  // Friday — 2 classes
  { id: 116, code: 'AWS103', name: 'AWS Academy Cloud Architecting',
    time: '8:00 - 9:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'fri' },
  { id: 117, code: 'IS200D-1', name: 'Capstone Project 1',
    time: '10:00 - 11:30 AM', room: 'Room 302', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'fri' },
  // Saturday — 1 class
  { id: 118, code: 'IS135', name: 'IT Audit and Controls',
    time: '9:00 - 11:00 AM', room: 'Room 405', section: 'A323', students: 38, modality: 'f2f', status: 'upcoming', day_of_week: 'sat' },
];

export const mockActivity = [
  { id: 1, type: 'checkin', label: 'Checked in to CS-101', time: 'Yesterday, 8:02 AM' },
  { id: 2, type: 'heartbeat', label: 'Heartbeat confirmed (Room 302)', time: 'Yesterday, 8:45 AM' },
  { id: 3, type: 'end', label: 'Class ended CS-101', time: 'Yesterday, 9:30 AM' },
  { id: 4, type: 'checkin', label: 'Checked in to CS-202 (Online)', time: 'Yesterday, 10:05 AM' },
  { id: 5, type: 'checkin', label: 'Checked in to IS134 (Blended)', time: 'Yesterday, 1:10 PM' },
];

export const mockWeekStats = { classesHeld: 12, totalClasses: 16, hoursLogged: 18.5, onTimeRate: 92, modalityMatch: 100 };
export const mockTodayStats = { today: 4, onTimeRate: 92, absent: 0 };
export const mockWlan = { connected: true, ssid: 'MCM DOMAIN', signal: 'Excellent', location: 'Academic building' };

// ── IFO Admin Mock Data ────────────────────────────────────────────────
export const mockIFOAdmin = { name: 'Maria Santos', id: 'IFO-2024-0012', initials: 'MS' };

export const mockRooms: RoomItem[] = [
  { id: 1, roomCode: 'Room 301', floor: 3, status: 'active-f2f', facultyName: 'Dr. Dellosa', courseCode: 'AWS103', modality: 'f2f', timeRemaining: '48 min' },
  { id: 2, roomCode: 'Room 302', floor: 3, status: 'active-blended', facultyName: 'Prof. Santos', courseCode: 'IS114', modality: 'blended', timeRemaining: '62 min' },
  { id: 3, roomCode: 'Room 303', floor: 3, status: 'active-online', facultyName: 'Prof. Cruz', courseCode: 'IS134', modality: 'online', timeRemaining: '30 min' },
  { id: 4, roomCode: 'Room 304', floor: 3, status: 'pending', facultyName: 'Dr. Reyes', courseCode: 'CS101', timeRemaining: '—' },
  { id: 5, roomCode: 'Room 305', floor: 3, status: 'en-route', facultyName: 'Prof. Lopez', courseCode: 'IT301', holdUntil: '10:35 AM' },
  { id: 6, roomCode: 'Room 306', floor: 3, status: 'available' },
  { id: 7, roomCode: 'Room 401', floor: 4, status: 'absent', facultyName: 'Prof. Garcia', courseCode: 'IS201' },
  { id: 8, roomCode: 'Room 402', floor: 4, status: 'overstay', facultyName: 'Dr. Mendoza', courseCode: 'CS201', timeRemaining: '6 min over' },
  { id: 9, roomCode: 'Room 403', floor: 4, status: 'ifo-booking', occupant: 'Student Council', holdUntil: '2:00 - 5:00 PM' },
  { id: 10, roomCode: 'Room 404', floor: 4, status: 'available' },
  { id: 11, roomCode: 'Room 405', floor: 4, status: 'active-f2f', facultyName: 'Dr. Tan', courseCode: 'CS301', modality: 'f2f', timeRemaining: '20 min' },
  { id: 12, roomCode: 'Room 406', floor: 4, status: 'available' },
];

export const mockEnRoute = [
  { id: 1, faculty: 'Prof. Lopez', room: 'Room 305', floor: 3, holdUntil: '10:35 AM', eta: '20 min', reason: 'Still in current class', expiresIn: '28 min' },
];

export const mockAssists = [
  { id: 1, room: 'Room 302', floor: 3, faculty: 'Prof. Santos', type: 'Room/Facility',
    note: 'Projector not working', time: '8:42 AM', acknowledged: false },
];

export const mockDisputes = [
  { id: 1, faculty: 'Dr. Dellosa', code: 'IT301', name: 'Intro to Programming',
    originalStatus: 'early-end', duration: '22 min', reason: 'Facility Issue',
    explanation: 'The air conditioning system broke down at 8:22 AM. I had to dismiss the class early.',
    evidence: true, slaHours: 4, filed: 'Feb 24, 2026' },
  { id: 2, faculty: 'Prof. Cruz', code: 'IS201', name: 'Information Management',
    originalStatus: 'absent', duration: '0 min', reason: 'Technical Issue',
    explanation: 'My Entra ID account was locked and I could not check in.',
    evidence: false, slaHours: 18, filed: 'Feb 23, 2026' },
];

// ── Checker Mock Data ──────────────────────────────────────────────────
export const mockChecker = { name: 'Alex Lim', id: 'CHK-0012', floor: 3 };

export const mockCheckerRooms = [
  { id: 1, roomCode: '302', facultyName: 'Dr. Dellosa', courseName: 'AWS103', status: 'pending', timeRemaining: null },
  { id: 2, roomCode: '310', facultyName: 'Prof. Reyes', courseName: 'CS101', status: 'active', timeRemaining: 8 },
  { id: 3, roomCode: '304', facultyName: 'Prof. Santos', courseName: 'IS114', status: 'active', timeRemaining: 14 },
  { id: 4, roomCode: '306', facultyName: 'Dr. Cruz', courseName: 'IT301', status: 'active', timeRemaining: 38 },
  { id: 5, roomCode: '305', facultyName: 'Prof. Lopez', courseName: 'CS201', status: 'active', timeRemaining: 45 },
];

export const mockCheckerAssists = [
  { id: 1, room: '302', faculty: 'Dr. Dellosa', type: 'Room/Facility',
    note: 'Air conditioning not working', time: 'Just now', acknowledged: false },
];

// ── Guard Mock Data ────────────────────────────────────────────────────
export const mockGuard = { name: 'Officer Cruz', floor: 3, shift: '7:00 AM - 7:00 PM' };

export const mockGuardRooms = [
  { id: 1, roomCode: '302', status: 'active-f2f', label: 'Dr. Dellosa - F2F', detail: 'Ends 9:30 AM' },
  { id: 2, roomCode: '304', status: 'active-blended', label: 'Prof. Santos - Blended', detail: 'Ends 11:30 AM' },
  { id: 3, roomCode: '306', status: 'active-online', label: 'Online - Room Released', detail: '' },
  { id: 4, roomCode: '308', status: 'available', label: 'Available', detail: 'Next: 10:00 AM' },
  { id: 5, roomCode: '310', status: 'en-route', label: 'EN ROUTE - Hold 10:35', detail: 'Prof. Lopez' },
  { id: 6, roomCode: '312', status: 'available', label: 'No class today', detail: '' },
];

export const mockGuardNotifications = [
  { id: 1, type: 'assist', room: '302', floor: 3, faculty: 'Dr. Dellosa', assistType: 'Room/Facility',
    note: 'Air conditioning not working', time: '8:22 AM', acknowledged: false, escalated: false },
  { id: 2, type: 'en-route', room: '310', floor: 3, faculty: 'Prof. Lopez',
    course: 'IT301', eta: '20 min', holdUntil: '10:35 AM', reason: 'Still in current class', time: '10:05 AM' },
];

// ── HR Admin Mock Data ─────────────────────────────────────────────────
export const mockHRAdmin = { name: 'Maria Cruz', id: 'HR-2024-0003', initials: 'MC' };

export const mockAttendanceRecords: AttendanceRecord[] = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  date: `Mar ${Math.max(1, 28 - i)}, 2026`,
  faculty: ['Dr. Dellosa', 'Prof. Santos', 'Dr. Cruz', 'Prof. Reyes', 'Prof. Lopez'][i % 5],
  dept: ['IT', 'CS', 'IS', 'IT', 'CS'][i % 5],
  code: ['AWS103', 'IS114', 'CS101', 'IT301', 'IS201'][i % 5],
  room: ['302', '304', '405', '302', '402'][i % 5],
  modality: (['f2f', 'blended', 'online', 'f2f', 'blended'] as Modality[])[i % 5],
  scheduledModality: (['f2f', 'blended', 'online', 'f2f', 'f2f'] as Modality[])[i % 5],
  duration: i % 7 === 0 ? '0 min' : i % 5 === 0 ? '22 min' : '88 min',
  status: (i % 7 === 0 ? 'absent' : i % 5 === 0 ? 'early-end' : i % 9 === 0 ? 'checker-flagged' : 'completed') as AttendanceRecord['status'],
  lockStage: 'unlocked' as LockStage,
  hasDispute: i % 13 === 0,
}));

// ── Booking Mock Data ──────────────────────────────────────────────────
export const mockBookings = [
  { id: 1, room: '403', occupant: 'Student Council', purpose: 'General Assembly', from: '14:00', to: '17:00', contact: 'J. Dela Cruz' },
];

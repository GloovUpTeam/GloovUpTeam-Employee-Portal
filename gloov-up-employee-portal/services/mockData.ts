
import { Task, TaskPriority, TaskStatus, Ticket, AttendanceRecord, User, ChatMessage, Notification, LeaveRequest, Activity, PayrollSlip, ProjectFolder, FileAsset } from '../types';

export const CURRENT_USER: User = {
  id: 'u1',
  name: 'Alex Sterling',
  role: 'Senior Developer',
  avatar: 'https://picsum.photos/200/200'
};

const today = new Date().toISOString().split('T')[0];

export const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Refactor Auth Middleware',
    description: 'Update the JWT verification logic to support the new refresh token rotation policy. Ensure backward compatibility with existing mobile clients.',
    project: 'Core API',
    priority: TaskPriority.HIGH,
    deadline: '2023-10-25',
    status: TaskStatus.ONGOING,
    createdBy: 'Sarah Jenkins',
    assignedTo: 'u1',
    createdAt: '2023-10-20',
    attachments: [
      { name: 'auth_spec_v2.pdf', url: '#', size: '1.2 MB' }
    ],
    comments: [
      { id: 'c1', author: 'Sarah Jenkins', text: 'Please check the security audit report before starting.', timestamp: '2023-10-20 10:00 AM' }
    ]
  },
  {
    id: 't2',
    title: 'Design Dashboard Mockups',
    description: 'Create high-fidelity Figma mockups for the new client analytics dashboard showing real-time data visualization.',
    project: 'Client Portal',
    priority: TaskPriority.NORMAL,
    deadline: today, // Due today for testing
    status: TaskStatus.PENDING,
    createdBy: 'Sarah Jenkins',
    assignedTo: 'u1',
    createdAt: '2023-10-22'
  },
  {
    id: 't3',
    title: 'Fix Mobile Navigation Bug',
    description: 'Menu does not close when clicking outside on iOS Safari. Reproducible on iPhone 13 and 14.',
    project: 'Mobile App',
    priority: TaskPriority.URGENT,
    deadline: '2023-10-24',
    status: TaskStatus.COMPLETED,
    createdBy: 'Mike Ross',
    assignedTo: 'u1',
    createdAt: '2023-10-23',
    completedAt: today 
  },
  {
    id: 't4',
    title: 'Update Documentation',
    description: 'Update the API documentation to reflect the new endpoints added in v2.3.',
    project: 'Internal Docs',
    priority: TaskPriority.NORMAL,
    deadline: '2023-10-28',
    status: TaskStatus.COMPLETED,
    createdBy: 'Sarah Jenkins',
    assignedTo: 'u1',
    createdAt: '2023-10-18',
    completedAt: '2023-10-19'
  },
  {
    id: 't5',
    title: 'Cleanup Deprecated Assets',
    description: 'Remove unused image assets from the S3 bucket to save storage costs.',
    project: 'Infrastructure',
    priority: TaskPriority.LOW,
    deadline: '2023-11-01',
    status: TaskStatus.PENDING,
    createdBy: 'Mike Ross',
    assignedTo: 'u1',
    createdAt: '2023-10-15'
  },
  {
    id: 't6',
    title: 'Research New Graph Library',
    description: 'Investigate D3.js vs Recharts for the new reporting module.',
    project: 'Research',
    priority: TaskPriority.LOW,
    deadline: '2023-10-20',
    status: TaskStatus.CANCELLED,
    createdBy: 'Sarah Jenkins',
    assignedTo: 'u1',
    createdAt: '2023-10-10'
  }
];

export const MOCK_TICKETS: Ticket[] = [
  {
    id: 'TK-1024',
    title: 'Login API Timeout',
    type: 'Bug',
    priority: 'High',
    status: 'Open',
    createdAt: '2023-10-24T09:00:00Z',
    updatedAt: '2023-10-24T10:15:00Z',
    assignedTo: 'u1', // Assigned to Alex
    reporter: 'Acme Corp (John Doe)',
    description: 'Users from the east coast region are reporting 504 Gateway Timeouts when attempting to log in between 9 AM and 10 AM EST.',
    internalNotes: [
      { id: 'n1', author: 'Mike Ross', note: 'Checked the load balancer logs, seeing high latency on node-3.', createdAt: '2023-10-24T10:15:00Z' }
    ],
    attachments: [
      { id: 'a1', fileName: 'error_log.txt', fileUrl: '#', uploadedAt: '2023-10-24T09:30:00Z', uploadedBy: 'System', size: '25 KB' }
    ],
    messages: []
  },
  {
    id: 'TK-1025',
    title: 'Feature Request: Export PDF',
    type: 'Change',
    priority: 'Medium',
    status: 'In Progress',
    createdAt: '2023-10-23T14:00:00Z',
    updatedAt: '2023-10-23T16:30:00Z',
    assignedTo: 'u1', // Assigned to Alex
    reporter: 'Stark Ind (Pepper)',
    description: 'Client wants a button to export the monthly usage report as a PDF file with their logo.',
    internalNotes: [],
    attachments: [],
    messages: []
  },
  {
    id: 'TK-1026',
    title: 'Mobile App Crash on Splash Screen',
    type: 'Bug',
    priority: 'Critical',
    status: 'Open',
    createdAt: '2023-10-25T08:00:00Z',
    updatedAt: '2023-10-25T08:05:00Z',
    assignedTo: 'u3', // Mike Ross
    reporter: 'QA Team',
    description: 'App crashes immediately on launch for Android 14 devices. Stack trace points to null pointer exception in config loader.',
    internalNotes: [],
    attachments: [
      { id: 'a2', fileName: 'crash_dump_v2.4.log', fileUrl: '#', uploadedAt: '2023-10-25T08:00:00Z', uploadedBy: 'QA', size: '1.4 MB' }
    ]
  },
  {
    id: 'TK-1027',
    title: 'Update Privacy Policy Link',
    type: 'Support',
    priority: 'Low',
    status: 'Resolved',
    createdAt: '2023-10-20T11:00:00Z',
    updatedAt: '2023-10-21T15:00:00Z',
    assignedTo: 'u2', // Sarah Jenkins
    reporter: 'Legal Dept',
    description: 'The footer link to privacy policy is 404ing. Needs to point to the new /legal/privacy page.',
    internalNotes: [
       { id: 'n2', author: 'Sarah Jenkins', note: 'Fixed redirect rule in Nginx.', createdAt: '2023-10-21T15:00:00Z' }
    ],
    attachments: []
  },
  {
    id: 'TK-1028',
    title: 'Email Template Typo',
    type: 'Bug',
    priority: 'Low',
    status: 'Closed',
    createdAt: '2023-10-18T09:00:00Z',
    updatedAt: '2023-10-18T10:00:00Z',
    assignedTo: 'u1', // Assigned to Alex
    reporter: 'Marketing',
    description: 'Typo in the welcome email footer.',
    internalNotes: [],
    attachments: [],
    messages: []
  }
];

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  { date: '2023-10-20', checkIn: '09:02 AM', checkOut: '06:05 PM', status: 'Present' },
  { date: '2023-10-21', checkIn: '09:15 AM', checkOut: '06:00 PM', status: 'Late' },
  { date: '2023-10-22', checkIn: '08:55 AM', checkOut: '05:50 PM', status: 'Present' },
  { date: '2023-10-23', checkIn: '09:00 AM', checkOut: '06:10 PM', status: 'Present' },
];

export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 'lr1', type: 'Sick Leave', fromDate: '2023-09-10', toDate: '2023-09-11', reason: 'Flu', status: 'Approved' },
  { id: 'lr2', type: 'Casual Leave', fromDate: '2023-11-05', toDate: '2023-11-06', reason: 'Family function', status: 'Pending' }
];

export const MOCK_CHAT: ChatMessage[] = [
  { id: 'c1', senderId: 'u2', text: 'Hey team, is the server update scheduled for tonight?', timestamp: '10:30 AM' },
  { 
    id: 'c2', 
    senderId: 'u3', 
    text: 'Yes, around 11 PM UTC. Here is the deployment plan.', 
    timestamp: '10:32 AM',
    attachments: [
      { id: 'att1', fileName: 'deployment_plan_v3.pdf', fileType: 'application/pdf', fileSize: 1024 * 450, url: '#' }
    ]
  }
];

export const TEAM_MEMBERS: User[] = [
  { id: 'u2', name: 'Sarah Jenkins', role: 'Project Manager', avatar: 'https://picsum.photos/201/201' },
  { id: 'u3', name: 'Mike Ross', role: 'Lead Dev', avatar: 'https://picsum.photos/202/202' },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    title: 'New Task Assigned',
    message: 'Sarah Jenkins assigned you "Refactor Auth Middleware".',
    time: '30 mins ago',
    isRead: false,
    type: 'task'
  },
  {
    id: 'n2',
    title: 'Ticket Updated',
    message: 'New reply from client in "Login API Timeout".',
    time: '2 hours ago',
    isRead: false,
    type: 'ticket'
  },
  {
    id: 'n3',
    title: 'Payroll Generated',
    message: 'Your payslip for October 2023 is now available for download.',
    time: '5 hours ago',
    isRead: false,
    type: 'payroll'
  },
  {
    id: 'n4',
    title: 'Attendance Alert',
    message: 'You were marked as Late yesterday (9:15 AM).',
    time: 'Yesterday',
    isRead: true,
    type: 'attendance'
  },
  {
    id: 'n5',
    title: 'New Asset Uploaded',
    message: 'Mike Ross uploaded "Homepage_V2.fig" to Project Assets.',
    time: 'Yesterday',
    isRead: true,
    type: 'system'
  },
  {
    id: 'n6',
    title: 'Meeting Reminder',
    message: 'Weekly sprint planning starts in 15 minutes.',
    time: '2 days ago',
    isRead: true,
    type: 'system'
  },
  {
    id: 'n7',
    title: 'System Maintenance',
    message: 'Scheduled downtime for maintenance on Sunday at 2 AM UTC.',
    time: '3 days ago',
    isRead: true,
    type: 'system'
  }
];

// Helper to generate dates relative to today
const getDate = (offsetDays: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  d.setHours(hour, 30, 0, 0);
  return d.toISOString();
};

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'a1',
    type: 'task',
    title: 'Completed Task: Fix Mobile Navigation',
    description: 'Closed the critical bug affecting iOS users.',
    createdAt: getDate(0, 14), // Today 2pm
    status: 'Completed',
    userName: 'Alex Sterling'
  },
  {
    id: 'a2',
    type: 'ticket',
    title: 'New Ticket Assigned: Login Timeout',
    description: 'Ticket #TK-1024 assigned by Support Lead.',
    createdAt: getDate(0, 11), // Today 11am
    status: 'Open',
    userName: 'System'
  },
  {
    id: 'a3',
    type: 'file',
    title: 'Uploaded Assets',
    description: 'Uploaded "Homepage_V2.fig" to Project Assets.',
    createdAt: getDate(1, 16), // Yesterday 4pm
    status: 'Upload',
    userName: 'Mike Ross'
  },
  {
    id: 'a4',
    type: 'attendance',
    title: 'Check-In',
    description: 'Marked present at office network.',
    createdAt: getDate(0, 9), // Today 9am
    status: 'Present',
    userName: 'Alex Sterling'
  },
  {
    id: 'a5',
    type: 'attendance',
    title: 'Check-In Late',
    description: 'Marked late at office network.',
    createdAt: getDate(1, 9), // Yesterday 9:15am
    status: 'Late',
    userName: 'Alex Sterling'
  },
  {
    id: 'a6',
    type: 'task',
    title: 'Task Started',
    description: 'Started working on "Refactor Auth Middleware".',
    createdAt: getDate(2, 10), 
    status: 'In Progress',
    userName: 'Alex Sterling'
  },
  {
    id: 'a7',
    type: 'system',
    title: 'System Maintenance',
    description: 'Scheduled maintenance completed successfully.',
    createdAt: getDate(3, 2), 
    status: 'Success',
    userName: 'System'
  },
  {
    id: 'a8',
    type: 'ticket',
    title: 'Ticket Resolved',
    description: 'Resolved Ticket #TK-998: "Email delivery failure".',
    createdAt: getDate(3, 15), 
    status: 'Resolved',
    userName: 'Alex Sterling'
  },
  {
    id: 'a9',
    type: 'file',
    title: 'Document Updated',
    description: 'Updated "API_Documentation_v3.pdf".',
    createdAt: getDate(4, 11), 
    status: 'Update',
    userName: 'Sarah Jenkins'
  },
  {
    id: 'a10',
    type: 'attendance',
    title: 'Leave Approved',
    description: 'Sick leave for Sep 10-11 approved.',
    createdAt: getDate(5, 10), 
    status: 'Approved',
    userName: 'HR System'
  },
  {
    id: 'a11',
    type: 'task',
    title: 'New Task',
    description: 'Assigned "Design Dashboard Mockups".',
    createdAt: getDate(5, 14), 
    status: 'Pending',
    userName: 'Sarah Jenkins'
  },
  {
    id: 'a12',
    type: 'system',
    title: 'Security Alert',
    description: 'New login from unknown device detected (IP blocked).',
    createdAt: getDate(6, 4), 
    status: 'Warning',
    userName: 'Security Bot'
  },
  {
    id: 'a13',
    type: 'task',
    title: 'Comment Added',
    description: 'Sarah commented on "Refactor Auth Middleware".',
    createdAt: getDate(6, 9), 
    status: 'Comment',
    userName: 'Sarah Jenkins'
  },
  {
    id: 'a14',
    type: 'ticket',
    title: 'Ticket Escalated',
    description: 'Escalated Ticket #TK-1010 to Critical.',
    createdAt: getDate(7, 13), 
    status: 'Critical',
    userName: 'Alex Sterling'
  },
  {
    id: 'a15',
    type: 'file',
    title: 'Deleted File',
    description: 'Removed "Old_Logo_Assets.zip".',
    createdAt: getDate(8, 10), 
    status: 'Delete',
    userName: 'Mike Ross'
  },
  {
    id: 'a16',
    type: 'attendance',
    title: 'Check-In',
    description: 'Marked present at office network.',
    createdAt: getDate(8, 9), 
    status: 'Present',
    userName: 'Alex Sterling'
  },
  {
    id: 'a17',
    type: 'system',
    title: 'Backup Completed',
    description: 'Weekly database backup finished.',
    createdAt: getDate(9, 2), 
    status: 'Success',
    userName: 'System'
  },
  {
    id: 'a18',
    type: 'task',
    title: 'Task Completed',
    description: 'Finished "Update User Profile UI".',
    createdAt: getDate(10, 16), 
    status: 'Completed',
    userName: 'Alex Sterling'
  },
  {
    id: 'a19',
    type: 'ticket',
    title: 'New Ticket',
    description: 'Received Ticket #TK-1030: "Feature Request".',
    createdAt: getDate(10, 11), 
    status: 'Open',
    userName: 'Client'
  },
  {
    id: 'a20',
    type: 'attendance',
    title: 'Check-In',
    description: 'Marked present at office network.',
    createdAt: getDate(11, 9), 
    status: 'Present',
    userName: 'Alex Sterling'
  }
];

export const MOCK_PAYROLL_SLIP: PayrollSlip = {
  id: 'ps-oct-2023',
  month: 'October 2023',
  employeeName: CURRENT_USER.name,
  role: CURRENT_USER.role,
  basicSalary: 150000,
  houseAllowance: 40000,
  taxDeductions: 18500,
  healthInsurance: 3000,
  performanceBonus: 10000,
  latePenalty: 1000,
  netPayable: 168500, // 150000 + 40000 - 18500 - 3000
  paymentDate: '2023-10-30',
  bankName: 'HDFC Bank',
  accountNumber: '**** **** **** 8829'
};

export const MOCK_PROJECT_FOLDERS: ProjectFolder[] = [
  { id: 'f1', name: 'Acme Corp Rebrand', fileCount: 12, totalSizeLabel: '2.4 GB' },
  { id: 'f2', name: 'Stark Ind Website', fileCount: 8, totalSizeLabel: '450 MB' },
  { id: 'f3', name: 'Internal Docs', fileCount: 24, totalSizeLabel: '120 MB' },
];

export const MOCK_RECENT_FILES: FileAsset[] = [
  { 
    id: 'file-1', 
    name: 'logo-v2-final.png', 
    type: 'image', 
    sizeBytes: 2202009, 
    sizeLabel: '2.1 MB', 
    uploadedAt: getDate(0, 10), 
    downloadUrl: '#' 
  },
  { 
    id: 'file-2', 
    name: 'contract-draft.pdf', 
    type: 'doc', 
    sizeBytes: 460800, 
    sizeLabel: '450 KB', 
    uploadedAt: getDate(1, 16), 
    downloadUrl: '#' 
  },
  { 
    id: 'file-3', 
    name: 'meeting-notes.docx', 
    type: 'doc', 
    sizeBytes: 12288, 
    sizeLabel: '12 KB', 
    uploadedAt: getDate(4, 9), 
    downloadUrl: '#' 
  },
  { 
    id: 'file-4', 
    name: 'banner-hero.jpg', 
    type: 'image', 
    sizeBytes: 5872025, 
    sizeLabel: '5.6 MB', 
    uploadedAt: getDate(6, 14), 
    downloadUrl: '#' 
  },
];

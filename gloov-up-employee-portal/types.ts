
export enum TaskPriority {
  LOW = 'Low',
  NORMAL = 'Normal',
  HIGH = 'High',
  URGENT = 'Urgent'
}

export enum TaskStatus {
  PENDING = 'Pending',
  ONGOING = 'Ongoing',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled'
}

export interface TaskAttachment {
  name: string;
  url: string;
  size: string;
}

export interface TaskComment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  project?: string;
  priority: TaskPriority;
  deadline: string; // ISO date string
  status: TaskStatus;
  createdBy: string;
  createdAt: string;
  assignedTo?: string; // Field required for counting user tasks
  completedAt?: string;
  attachments?: TaskAttachment[];
  comments?: TaskComment[];
}

export interface TicketMessage {
  id: string;
  sender: string;
  role: 'employee' | 'client';
  content: string;
  timestamp: string;
  internal?: boolean;
}

export interface TicketNote {
  id: string;
  author: string;
  note: string;
  createdAt: string;
}

export interface TicketAttachment {
  id: string;
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
  uploadedBy: string;
  size?: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  type: 'Bug' | 'Change' | 'Support';
  createdAt: string;
  updatedAt: string;
  assignedTo: string; // user ID or name
  reporter: string; // client or reporter name
  internalNotes?: TicketNote[];
  attachments?: TicketAttachment[];
  messages?: TicketMessage[];
}

export interface AttendanceRecord {
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: 'Present' | 'Late' | 'Absent' | 'Weekend';
}

export interface LeaveRequest {
  id: string;
  type: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface User {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export interface ChatAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  url: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  attachments?: ChatAttachment[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  type: 'task' | 'ticket' | 'payroll' | 'attendance' | 'system';
}

export interface Activity {
  id: string;
  type: 'task' | 'ticket' | 'attendance' | 'system' | 'file';
  title: string;
  description?: string;
  createdAt: string;
  status?: string;
  userName?: string;
}

export interface PayrollSlip {
  id: string;
  month: string;
  employeeName: string;
  role: string;
  basicSalary: number;
  houseAllowance: number;
  taxDeductions: number;
  healthInsurance: number;
  performanceBonus: number;
  latePenalty: number;
  netPayable: number;
  paymentDate: string;
  bankName: string;
  accountNumber: string;
}

export interface ProjectFolder {
  id: string;
  name: string;
  fileCount: number;
  totalSizeLabel: string;
}

export interface FileAsset {
  id: string;
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  uploadedAt: string;
  type: 'image' | 'doc' | 'archive' | 'other';
  folderId?: string;
  downloadUrl?: string;
  isNew?: boolean;
}

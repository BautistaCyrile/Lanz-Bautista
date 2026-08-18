export type UserRole = 'admin' | 'staff';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  avatarColor: string;
  points: number;
  tasksCompleted: number;
  streak: number;
  createdAt: string;
}

export type ChorePriority = 'low' | 'medium' | 'high' | 'urgent';
export type ChoreFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'once';
export type ChoreStatus = 'pending' | 'in_progress' | 'submitted' | 'approved' | 'needs_revision';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Chore {
  id: string;
  title: string;
  description: string;
  room: string;
  assignedTo: string; // userId or 'unassigned'
  assignedToName: string;
  dueDate: string;
  frequency: ChoreFrequency;
  priority: ChorePriority;
  pointsReward: number;
  estimatedMinutes: number;
  status: ChoreStatus;
  checklist: ChecklistItem[];
  createdAt: string;
  createdBy: string;
}

export type AssessmentStatus = 'pending_review' | 'approved' | 'needs_revision';

export interface AssessmentData {
  rating: number; // 1 - 5 stars
  cleanlinessScore: number; // 0 - 100%
  feedback: string;
  rubricTags?: string[];
  bonusPoints: number;
  reviewedBy: string;
  reviewedAt: string;
}

export interface ProgressReport {
  id: string;
  choreId: string;
  choreTitle: string;
  room: string;
  staffId: string;
  staffName: string;
  photoUrl: string; // Base64 or image URL
  notes: string;
  completedChecklistIds: string[];
  timeSpentMinutes: number;
  submittedAt: string;
  status: AssessmentStatus;
  assessment: AssessmentData | null;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  username: string;
  avatarColor: string;
  points: number;
  tasksCompleted: number;
  streak: number;
  avgRating: number;
  rank: number;
  badges: string[];
}

export interface CampusLocation {
  id: string;
  name: string;
  building: string;
  description: string;
  createdAt: string;
}

export interface SupplyItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  quantity: number;
  minThreshold: number;
  location?: string;
  updatedAt: string;
}

export type RequestPriority = 'low' | 'medium' | 'high' | 'urgent';
export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface SupplyRequest {
  id: string;
  supplyId: string;
  supplyName: string;
  requestedQuantity: number;
  unit: string;
  staffId: string;
  staffName: string;
  roomOrZone: string;
  reason: string;
  priority: RequestPriority;
  status: RequestStatus;
  requestedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  adminNote?: string;
}


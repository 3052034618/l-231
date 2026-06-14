export interface User {
  id: string;
  name: string;
  studentId?: string;
  role: 'student' | 'counselor' | 'dorm_admin' | 'admin';
  department?: string;
  grade?: string;
  buildingIds?: string[];
  avatar?: string;
}

export interface Bed {
  id: string;
  bedNumber: string;
  isOccupied: boolean;
  studentId?: string;
  studentName?: string;
  checkInDate?: string;
  isLocked: boolean;
  lockExpireTime?: string;
}

export interface Dormitory {
  id: string;
  buildingName: string;
  floor: number;
  roomNumber: string;
  bedCount: number;
  occupiedBeds: number;
  beds: Bed[];
  utilities: {
    electricity: number;
    water: number;
  };
}

export interface StudentPreference {
  studentId: string;
  personality: string[];
  sleepSchedule: string;
  major: string;
  grade: string;
  smoke: boolean;
  studyHabit: string;
}

export interface RepairOrder {
  id: string;
  studentId: string;
  studentName: string;
  building: string;
  roomNumber: string;
  faultType: 'electric' | 'plumbing' | 'furniture' | 'appliance' | 'other';
  description: string;
  photos: string[];
  urgency: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'assigned' | 'accepted' | 'completed' | 'escalated';
  assignedWorker?: string;
  workerId?: string;
  createTime: string;
  acceptTime?: string;
  completeTime?: string;
  repairPhotos: string[];
  rating?: number;
  feedback?: string;
  repairNote?: string;
  isEscalated?: boolean;
  escalateReason?: string;
  escalateTime?: string;
}

export interface TimelineEvent {
  time: string;
  status: string;
  description: string;
  operator?: string;
}

export interface Violation {
  id: string;
  studentId: string;
  studentName: string;
  type: string;
  photo?: string;
  photos?: string[];
  points: number;
  remark?: string;
  isRectified?: boolean;
  rectifyDate?: string;
  rectifyNote?: string;
}

export interface InspectionRecord {
  id: string;
  counselorId: string;
  counselorName: string;
  building: string;
  roomNumber: string;
  checkTime: string;
  presentStudents: string[];
  absentStudents: string[];
  violations: Violation[];
}

export interface UtilityBill {
  id: string;
  building: string;
  roomNumber: string;
  month: string;
  electricityUsage: number;
  waterUsage: number;
  electricityCost: number;
  waterCost: number;
  totalCost: number;
  status: 'pending' | 'paid' | 'overdue';
  dueDate: string;
  paidDate?: string;
}

export interface InspectionItem {
  name: string;
  isDamaged: boolean;
  compensation: number;
  remark: string;
}

export interface CheckoutApplication {
  id: string;
  studentId: string;
  studentName: string;
  building: string;
  roomNumber: string;
  applyDate: string;
  status: 'pending' | 'inspecting' | 'approved' | 'completed';
  inspectionItems: InspectionItem[];
  compensationAmount: number;
  refundAmount: number;
  refundMethod: string;
}

export interface MatchedRoommate {
  id: string;
  name: string;
  major: string;
  grade: string;
  personality: string[];
  matchScore: number;
  avatar: string;
}

export interface AllocationResult {
  id: string;
  studentId: string;
  studentName: string;
  buildingName: string;
  floor: number;
  roomNumber: string;
  bedId: string;
  bedNumber: string;
  roommates: MatchedRoommate[];
  status: 'pending' | 'confirmed' | 'expired' | 'cancelled';
  expireTime: string;
  createTime: string;
  confirmTime?: string;
}

export interface CheckinRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  major: string;
  grade: string;
  buildingName: string;
  floor: number;
  roomNumber: string;
  bedNumber: string;
  checkinTime: string;
  qrCode: string;
  status: 'pending' | 'completed';
  steps: {
    id: number;
    title: string;
    completed: boolean;
  }[];
}

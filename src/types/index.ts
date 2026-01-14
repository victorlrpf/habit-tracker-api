import { Request } from 'express';

export interface AuthRequest extends Request {
  userId?: string;
}

export interface JwtPayload {
  userId: string;
}

export type Frequency = 'DAILY' | 'WEEKLY';

export interface CreateHabitInput {
  title: string;
  description?: string;
  frequency: Frequency;
  weekDays?: number[]; // 0-6, onde 0 = Domingo
}

export interface UpdateHabitInput {
  title?: string;
  description?: string;
  frequency?: Frequency;
  weekDays?: number[];
  isActive?: boolean;
}

export interface CheckInInput {
  date?: Date;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastCheckInDate: Date | null;
  forgivenessUsed: number;
  forgivenessRemaining: number;
}

export interface HabitSummary {
  id: string;
  title: string;
  frequency: Frequency;
  currentStreak: number;
  completionRate: number;
  totalCheckIns: number;
}

export interface ConsistencyReport {
  period: 'week' | 'month' | 'year';
  startDate: Date;
  endDate: Date;
  totalDays: number;
  completedDays: number;
  missedDays: number;
  completionRate: number;
  dailyData: {
    date: Date;
    completed: boolean;
  }[];
}

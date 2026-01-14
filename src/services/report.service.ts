import prisma from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { startOfDay, addDays, subtractDays, getDaysDifference } from '../utils/date';

export class ReportService {
  async getSummary(userId: string) {
    const habits = await prisma.habit.findMany({
      where: { userId },
      include: {
        streak: true,
        checkIns: true,
      },
    });

    const summary = habits.map((habit) => {
      const totalCheckIns = habit.checkIns.length;
      const daysSinceCreation = getDaysDifference(habit.createdAt, new Date()) + 1;

      let expectedDays = daysSinceCreation;
      if (habit.frequency === 'WEEKLY' && habit.weekDays) {
        const weekDays = JSON.parse(habit.weekDays);
        const weeks = Math.floor(daysSinceCreation / 7);
        const remainingDays = daysSinceCreation % 7;
        expectedDays = weeks * weekDays.length + this.countWeekDaysInRange(weekDays, remainingDays);
      }

      const completionRate = expectedDays > 0 ? (totalCheckIns / expectedDays) * 100 : 0;

      return {
        id: habit.id,
        title: habit.title,
        frequency: habit.frequency,
        currentStreak: habit.streak?.currentStreak || 0,
        longestStreak: habit.streak?.longestStreak || 0,
        totalCheckIns,
        completionRate: Math.round(completionRate * 100) / 100,
        isActive: habit.isActive,
      };
    });

    const totalHabits = habits.length;
    const activeHabits = habits.filter((h) => h.isActive).length;
    const totalCheckIns = habits.reduce((sum, h) => sum + h.checkIns.length, 0);
    const averageStreak =
      habits.length > 0
        ? habits.reduce((sum, h) => sum + (h.streak?.currentStreak || 0), 0) / habits.length
        : 0;

    return {
      overview: {
        totalHabits,
        activeHabits,
        totalCheckIns,
        averageStreak: Math.round(averageStreak * 100) / 100,
      },
      habits: summary,
    };
  }

  async getHabitReport(userId: string, habitId: string) {
    const habit = await prisma.habit.findFirst({
      where: {
        id: habitId,
        userId,
      },
      include: {
        streak: true,
        checkIns: {
          orderBy: { date: 'desc' },
        },
      },
    });

    if (!habit) {
      throw new AppError('Hábito não encontrado', 404);
    }

    const totalCheckIns = habit.checkIns.length;
    const daysSinceCreation = getDaysDifference(habit.createdAt, new Date()) + 1;

    let expectedDays = daysSinceCreation;
    if (habit.frequency === 'WEEKLY' && habit.weekDays) {
      const weekDays = JSON.parse(habit.weekDays);
      const weeks = Math.floor(daysSinceCreation / 7);
      const remainingDays = daysSinceCreation % 7;
      expectedDays = weeks * weekDays.length + this.countWeekDaysInRange(weekDays, remainingDays);
    }

    const completionRate = expectedDays > 0 ? (totalCheckIns / expectedDays) * 100 : 0;
    const missedDays = expectedDays - totalCheckIns;

    return {
      habit: {
        id: habit.id,
        title: habit.title,
        description: habit.description,
        frequency: habit.frequency,
        weekDays: habit.weekDays ? JSON.parse(habit.weekDays) : null,
        createdAt: habit.createdAt,
      },
      stats: {
        currentStreak: habit.streak?.currentStreak || 0,
        longestStreak: habit.streak?.longestStreak || 0,
        totalCheckIns,
        expectedDays,
        missedDays,
        completionRate: Math.round(completionRate * 100) / 100,
        forgivenessUsed: habit.streak?.forgivenessUsed || 0,
        forgivenessRemaining:
          (habit.streak?.forgivenessLimit || 3) - (habit.streak?.forgivenessUsed || 0),
      },
      recentCheckIns: habit.checkIns.slice(0, 10),
    };
  }

  async getConsistencyReport(userId: string, habitId: string, period: 'week' | 'month' | 'year') {
    const habit = await prisma.habit.findFirst({
      where: {
        id: habitId,
        userId,
      },
      include: {
        checkIns: true,
      },
    });

    if (!habit) {
      throw new AppError('Hábito não encontrado', 404);
    }

    const today = startOfDay(new Date());
    let startDate: Date;
    let totalDays: number;

    switch (period) {
      case 'week':
        startDate = subtractDays(today, 6);
        totalDays = 7;
        break;
      case 'month':
        startDate = subtractDays(today, 29);
        totalDays = 30;
        break;
      case 'year':
        startDate = subtractDays(today, 364);
        totalDays = 365;
        break;
    }

    const checkInsInPeriod = habit.checkIns.filter((checkIn) => {
      const checkInDate = new Date(checkIn.date);
      return checkInDate >= startDate && checkInDate <= today;
    });

    const checkInDates = new Set(
      checkInsInPeriod.map((checkIn) => startOfDay(new Date(checkIn.date)).toISOString())
    );

    const dailyData = [];
    let currentDate = new Date(startDate);

    while (currentDate <= today) {
      const dateStr = startOfDay(currentDate).toISOString();
      dailyData.push({
        date: new Date(currentDate),
        completed: checkInDates.has(dateStr),
      });
      currentDate = addDays(currentDate, 1);
    }

    const completedDays = checkInsInPeriod.length;
    const missedDays = totalDays - completedDays;
    const completionRate = (completedDays / totalDays) * 100;

    return {
      period,
      startDate,
      endDate: today,
      totalDays,
      completedDays,
      missedDays,
      completionRate: Math.round(completionRate * 100) / 100,
      dailyData,
    };
  }

  private countWeekDaysInRange(weekDays: number[], days: number): number {
    let count = 0;
    for (let i = 0; i < days; i++) {
      if (weekDays.includes(i % 7)) {
        count++;
      }
    }
    return count;
  }
}

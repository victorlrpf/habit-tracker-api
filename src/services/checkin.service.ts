import prisma from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { startOfDay, getDayOfWeek, isSameDay, getDaysDifference } from '../utils/date';

export class CheckInService {
  async create(userId: string, habitId: string, date?: Date) {
    // Verificar se o hábito pertence ao usuário
    const habit = await prisma.habit.findFirst({
      where: {
        id: habitId,
        userId,
      },
      include: {
        streak: true,
      },
    });

    if (!habit) {
      throw new AppError('Hábito não encontrado', 404);
    }

    if (!habit.isActive) {
      throw new AppError('Hábito está inativo', 400);
    }

    const checkInDate = startOfDay(date || new Date());

    // Verificar se já existe check-in para esta data
    const existingCheckIn = await prisma.checkIn.findFirst({
      where: {
        habitId,
        date: checkInDate,
      },
    });

    if (existingCheckIn) {
      throw new AppError('Check-in já realizado para esta data', 409);
    }

    // Validar se o dia é válido para hábitos semanais
    if (habit.frequency === 'WEEKLY') {
      const weekDays = habit.weekDays ? JSON.parse(habit.weekDays) : [];
      const dayOfWeek = getDayOfWeek(checkInDate);

      if (!weekDays.includes(dayOfWeek)) {
        throw new AppError('Este dia não está configurado para este hábito semanal', 400);
      }
    }

    // Criar check-in
    const checkIn = await prisma.checkIn.create({
      data: {
        habitId,
        date: checkInDate,
        completed: true,
      },
    });

    // Atualizar streak
    await this.updateStreak(habit, checkInDate);

    return checkIn;
  }

  async getHistory(userId: string, habitId: string) {
    // Verificar se o hábito pertence ao usuário
    const habit = await prisma.habit.findFirst({
      where: {
        id: habitId,
        userId,
      },
    });

    if (!habit) {
      throw new AppError('Hábito não encontrado', 404);
    }

    const checkIns = await prisma.checkIn.findMany({
      where: { habitId },
      orderBy: { date: 'desc' },
    });

    return checkIns;
  }

  async getTodayCheckIns(userId: string) {
    const today = startOfDay(new Date());

    const habits = await prisma.habit.findMany({
      where: {
        userId,
        isActive: true,
      },
      include: {
        checkIns: {
          where: {
            date: today,
          },
        },
      },
    });

    return habits.map((habit) => ({
      habitId: habit.id,
      title: habit.title,
      frequency: habit.frequency,
      checkedIn: habit.checkIns.length > 0,
    }));
  }

  private async updateStreak(habit: any, checkInDate: Date) {
    const streak = habit.streak;

    if (!streak) {
      throw new AppError('Streak não encontrado', 404);
    }

    let newCurrentStreak = streak.currentStreak;
    let newLongestStreak = streak.longestStreak;

    if (!streak.lastCheckInDate) {
      // Primeiro check-in
      newCurrentStreak = 1;
    } else {
      const lastCheckIn = new Date(streak.lastCheckInDate);
      const daysDiff = this.getValidDaysDifference(habit, lastCheckIn, checkInDate);

      if (daysDiff === 1) {
        // Dia consecutivo válido
        newCurrentStreak += 1;
      } else if (daysDiff === 0) {
        // Mesmo dia (não deveria acontecer, mas mantém o streak)
        newCurrentStreak = streak.currentStreak;
      } else {
        // Quebrou o streak
        newCurrentStreak = 1;
      }
    }

    // Atualizar longest streak se necessário
    if (newCurrentStreak > newLongestStreak) {
      newLongestStreak = newCurrentStreak;
    }

    await prisma.streak.update({
      where: { id: streak.id },
      data: {
        currentStreak: newCurrentStreak,
        longestStreak: newLongestStreak,
        lastCheckInDate: checkInDate,
      },
    });
  }

  private getValidDaysDifference(habit: any, date1: Date, date2: Date): number {
    if (habit.frequency === 'DAILY') {
      return getDaysDifference(date1, date2);
    }

    // Para hábitos semanais, contar apenas dias válidos
    const weekDays = habit.weekDays ? JSON.parse(habit.weekDays) : [];
    let count = 0;
    let currentDate = new Date(date1);
    currentDate.setDate(currentDate.getDate() + 1);

    while (currentDate < date2) {
      const dayOfWeek = getDayOfWeek(currentDate);
      if (weekDays.includes(dayOfWeek)) {
        count++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return count;
  }

  async getStreak(userId: string, habitId: string) {
    const habit = await prisma.habit.findFirst({
      where: {
        id: habitId,
        userId,
      },
      include: {
        streak: true,
      },
    });

    if (!habit) {
      throw new AppError('Hábito não encontrado', 404);
    }

    if (!habit.streak) {
      throw new AppError('Streak não encontrado', 404);
    }

    return {
      currentStreak: habit.streak.currentStreak,
      longestStreak: habit.streak.longestStreak,
      lastCheckInDate: habit.streak.lastCheckInDate,
      forgivenessUsed: habit.streak.forgivenessUsed,
      forgivenessRemaining: habit.streak.forgivenessLimit - habit.streak.forgivenessUsed,
    };
  }
}

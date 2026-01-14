import prisma from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { startOfDay, getDaysDifference, addDays, getDayOfWeek } from '../utils/date';

export class ForgivenessService {
  async forgive(userId: string, habitId: string, missedDate: Date) {
    // Verificar se o hábito pertence ao usuário
    const habit = await prisma.habit.findFirst({
      where: {
        id: habitId,
        userId,
      },
      include: {
        streak: true,
        checkIns: {
          orderBy: { date: 'desc' },
          take: 10,
        },
      },
    });

    if (!habit) {
      throw new AppError('Hábito não encontrado', 404);
    }

    if (!habit.streak) {
      throw new AppError('Streak não encontrado', 404);
    }

    const missedDateNormalized = startOfDay(missedDate);
    const today = startOfDay(new Date());

    // Validar se a data perdida é válida
    if (missedDateNormalized >= today) {
      throw new AppError('Não é possível perdoar datas futuras ou o dia de hoje', 400);
    }

    // Validar se a data perdida é recente (até 7 dias atrás)
    const daysDiff = getDaysDifference(missedDateNormalized, today);
    if (daysDiff > 7) {
      throw new AppError('Só é possível perdoar falhas dos últimos 7 dias', 400);
    }

    // Verificar se já existe check-in para esta data
    const existingCheckIn = await prisma.checkIn.findFirst({
      where: {
        habitId,
        date: missedDateNormalized,
      },
    });

    if (existingCheckIn) {
      throw new AppError('Já existe check-in para esta data', 409);
    }

    // Validar se o dia é válido para hábitos semanais
    if (habit.frequency === 'WEEKLY') {
      const weekDays = habit.weekDays ? JSON.parse(habit.weekDays) : [];
      const dayOfWeek = getDayOfWeek(missedDateNormalized);

      if (!weekDays.includes(dayOfWeek)) {
        throw new AppError('Este dia não está configurado para este hábito semanal', 400);
      }
    }

    // Verificar se ainda tem perdões disponíveis
    const forgivenessRemaining =
      habit.streak.forgivenessLimit - habit.streak.forgivenessUsed;

    if (forgivenessRemaining <= 0) {
      throw new AppError(
        `Limite de perdões esgotado (${habit.streak.forgivenessLimit}/${habit.streak.forgivenessLimit})`,
        403
      );
    }

    // Criar check-in retroativo com flag de perdão
    const checkIn = await prisma.checkIn.create({
      data: {
        habitId,
        date: missedDateNormalized,
        completed: true,
      },
    });

    // Incrementar contador de perdões usados
    await prisma.streak.update({
      where: { id: habit.streak.id },
      data: {
        forgivenessUsed: habit.streak.forgivenessUsed + 1,
      },
    });

    // Recalcular streak
    await this.recalculateStreak(habit);

    return {
      message: 'Perdão aplicado com sucesso',
      checkIn,
      forgivenessUsed: habit.streak.forgivenessUsed + 1,
      forgivenessRemaining: forgivenessRemaining - 1,
    };
  }

  private async recalculateStreak(habit: any) {
    // Buscar todos os check-ins ordenados por data
    const checkIns = await prisma.checkIn.findMany({
      where: { habitId: habit.id },
      orderBy: { date: 'asc' },
    });

    if (checkIns.length === 0) {
      await prisma.streak.update({
        where: { habitId: habit.id },
        data: {
          currentStreak: 0,
          longestStreak: 0,
          lastCheckInDate: null,
        },
      });
      return;
    }

    let currentStreak = 1;
    let longestStreak = 1;
    let lastDate = checkIns[0].date;

    for (let i = 1; i < checkIns.length; i++) {
      const currentDate = checkIns[i].date;
      const daysDiff = this.getValidDaysDifference(habit, lastDate, currentDate);

      if (daysDiff === 1) {
        currentStreak++;
        if (currentStreak > longestStreak) {
          longestStreak = currentStreak;
        }
      } else if (daysDiff > 1) {
        currentStreak = 1;
      }

      lastDate = currentDate;
    }

    // Verificar se o streak atual ainda está ativo
    const today = startOfDay(new Date());
    const lastCheckIn = checkIns[checkIns.length - 1].date;
    const daysSinceLastCheckIn = this.getValidDaysDifference(habit, lastCheckIn, today);

    if (daysSinceLastCheckIn > 1) {
      currentStreak = 0;
    }

    await prisma.streak.update({
      where: { habitId: habit.id },
      data: {
        currentStreak,
        longestStreak,
        lastCheckInDate: lastDate,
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

    while (currentDate <= date2) {
      const dayOfWeek = getDayOfWeek(currentDate);
      if (weekDays.includes(dayOfWeek)) {
        count++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return count;
  }

  async getForgivenessStatus(userId: string, habitId: string) {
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
      forgivenessLimit: habit.streak.forgivenessLimit,
      forgivenessUsed: habit.streak.forgivenessUsed,
      forgivenessRemaining: habit.streak.forgivenessLimit - habit.streak.forgivenessUsed,
    };
  }
}

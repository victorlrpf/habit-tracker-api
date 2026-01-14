import prisma from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { CreateHabitInput, UpdateHabitInput } from '../validators/habit.validator';

export class HabitService {
  async create(userId: string, data: CreateHabitInput) {
    // Validar weekDays para hábitos semanais
    if (data.frequency === 'WEEKLY' && (!data.weekDays || data.weekDays.length === 0)) {
      throw new AppError('Hábitos semanais devem ter pelo menos um dia selecionado', 400);
    }

    const habit = await prisma.habit.create({
      data: {
        userId,
        title: data.title,
        description: data.description,
        frequency: data.frequency,
        weekDays: data.weekDays ? JSON.stringify(data.weekDays) : null,
      },
    });

    // Criar registro de streak inicial
    await prisma.streak.create({
      data: {
        habitId: habit.id,
        currentStreak: 0,
        longestStreak: 0,
        forgivenessUsed: 0,
        forgivenessLimit: 3,
      },
    });

    return this.formatHabit(habit);
  }

  async findAll(userId: string) {
    const habits = await prisma.habit.findMany({
      where: { userId },
      include: {
        streak: true,
        _count: {
          select: { checkIns: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return habits.map((habit) => ({
      ...this.formatHabit(habit),
      currentStreak: habit.streak?.currentStreak || 0,
      totalCheckIns: habit._count.checkIns,
    }));
  }

  async findById(userId: string, habitId: string) {
    const habit = await prisma.habit.findFirst({
      where: {
        id: habitId,
        userId,
      },
      include: {
        streak: true,
        _count: {
          select: { checkIns: true },
        },
      },
    });

    if (!habit) {
      throw new AppError('Hábito não encontrado', 404);
    }

    return {
      ...this.formatHabit(habit),
      currentStreak: habit.streak?.currentStreak || 0,
      longestStreak: habit.streak?.longestStreak || 0,
      totalCheckIns: habit._count.checkIns,
    };
  }

  async update(userId: string, habitId: string, data: UpdateHabitInput) {
    const habit = await this.findById(userId, habitId);

    // Validar weekDays se frequência for alterada para WEEKLY
    if (data.frequency === 'WEEKLY' && data.weekDays && data.weekDays.length === 0) {
      throw new AppError('Hábitos semanais devem ter pelo menos um dia selecionado', 400);
    }

    const updateData: any = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.frequency !== undefined) updateData.frequency = data.frequency;
    if (data.weekDays !== undefined) updateData.weekDays = JSON.stringify(data.weekDays);
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    const updated = await prisma.habit.update({
      where: { id: habitId },
      data: updateData,
    });

    return this.formatHabit(updated);
  }

  async delete(userId: string, habitId: string) {
    await this.findById(userId, habitId);

    await prisma.habit.delete({
      where: { id: habitId },
    });

    return { message: 'Hábito deletado com sucesso' };
  }

  private formatHabit(habit: any) {
    return {
      id: habit.id,
      userId: habit.userId,
      title: habit.title,
      description: habit.description,
      frequency: habit.frequency,
      weekDays: habit.weekDays ? JSON.parse(habit.weekDays) : null,
      isActive: habit.isActive,
      createdAt: habit.createdAt,
      updatedAt: habit.updatedAt,
    };
  }
}

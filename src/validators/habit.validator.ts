import { z } from 'zod';

export const createHabitSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório'),
  description: z.string().optional(),
  frequency: z.enum(['DAILY', 'WEEKLY'], {
    message: 'Frequência deve ser DAILY ou WEEKLY',
  }),
  weekDays: z
    .array(z.number().min(0).max(6))
    .optional()
    .refine(
      (days) => {
        if (!days) return true;
        return days.length > 0 && new Set(days).size === days.length;
      },
      { message: 'weekDays deve conter valores únicos entre 0 e 6' }
    ),
});

export const updateHabitSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  frequency: z.enum(['DAILY', 'WEEKLY']).optional(),
  weekDays: z
    .array(z.number().min(0).max(6))
    .optional()
    .refine(
      (days) => {
        if (!days) return true;
        return days.length > 0 && new Set(days).size === days.length;
      },
      { message: 'weekDays deve conter valores únicos entre 0 e 6' }
    ),
  isActive: z.boolean().optional(),
});

export const checkInSchema = z.object({
  date: z.string().datetime().optional(),
});

export type CreateHabitInput = z.infer<typeof createHabitSchema>;
export type UpdateHabitInput = z.infer<typeof updateHabitSchema>;
export type CheckInInput = z.infer<typeof checkInSchema>;

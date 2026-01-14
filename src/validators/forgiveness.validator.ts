import { z } from 'zod';

export const forgivenessSchema = z.object({
  missedDate: z.string().datetime('Data inválida'),
});

export type ForgivenessInput = z.infer<typeof forgivenessSchema>;

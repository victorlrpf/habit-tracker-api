import { Router } from 'express';
import { CheckInController } from '../controllers/checkin.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate } from '../middlewares/auth.middleware';
import { checkInSchema } from '../validators/habit.validator';

const router: any = Router();
const checkInController = new CheckInController();

// Todas as rotas requerem autenticação
router.use(authenticate);

// Check-ins de hoje (todos os hábitos)
router.get('/today', checkInController.getTodayCheckIns);

// Check-in para um hábito específico
router.post('/habits/:id/checkin', validate(checkInSchema), checkInController.create);

// Histórico de check-ins de um hábito
router.get('/habits/:id/checkins', checkInController.getHistory);

// Status do streak de um hábito
router.get('/habits/:id/streak', checkInController.getStreak);

export default router;

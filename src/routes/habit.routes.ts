import { Router } from 'express';
import { HabitController } from '../controllers/habit.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate } from '../middlewares/auth.middleware';
import { createHabitSchema, updateHabitSchema } from '../validators/habit.validator';

const router: any = Router();
const habitController = new HabitController();

// Todas as rotas requerem autenticação
router.use(authenticate);

router.post('/', validate(createHabitSchema), habitController.create);
router.get('/', habitController.findAll);
router.get('/:id', habitController.findById);
router.put('/:id', validate(updateHabitSchema), habitController.update);
router.delete('/:id', habitController.delete);

export default router;

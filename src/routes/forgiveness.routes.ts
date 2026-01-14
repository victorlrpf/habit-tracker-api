import { Router } from 'express';
import { ForgivenessController } from '../controllers/forgiveness.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate } from '../middlewares/auth.middleware';
import { forgivenessSchema } from '../validators/forgiveness.validator';

const router: any = Router();
const forgivenessController = new ForgivenessController();

// Todas as rotas requerem autenticação
router.use(authenticate);

// Aplicar perdão a uma data perdida
router.post('/habits/:id/forgive', validate(forgivenessSchema), forgivenessController.forgive);

// Status de perdões de um hábito
router.get('/habits/:id/forgiveness', forgivenessController.getStatus);

export default router;

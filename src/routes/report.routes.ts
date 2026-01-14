import { Router } from 'express';
import { ReportController } from '../controllers/report.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router: any = Router();
const reportController = new ReportController();

// Todas as rotas requerem autenticação
router.use(authenticate);

// Resumo geral de todos os hábitos
router.get('/summary', reportController.getSummary);

// Relatório detalhado de um hábito
router.get('/habit/:id', reportController.getHabitReport);

// Relatório de consistência por período
router.get('/habit/:id/consistency/:period', reportController.getConsistencyReport);

export default router;

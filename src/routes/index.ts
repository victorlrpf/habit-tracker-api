import { Router } from 'express';
import authRoutes from './auth.routes';
import habitRoutes from './habit.routes';
import checkInRoutes from './checkin.routes';
import forgivenessRoutes from './forgiveness.routes';
import reportRoutes from './report.routes';

const router: any = Router();

router.use('/auth', authRoutes);
router.use('/habits', habitRoutes);
router.use('/checkins', checkInRoutes);
router.use('/forgiveness', forgivenessRoutes);
router.use('/reports', reportRoutes);

export default router;

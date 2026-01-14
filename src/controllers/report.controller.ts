import { Response, NextFunction } from 'express';
import { ReportService } from '../services/report.service';
import { AuthRequest } from '../types';

const reportService = new ReportService();

export class ReportController {
  async getSummary(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const summary = await reportService.getSummary(req.userId);
      res.status(200).json(summary);
    } catch (error) {
      next(error);
    }
  }

  async getHabitReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const { id: habitId } = req.params;
      const report = await reportService.getHabitReport(req.userId, habitId);

      res.status(200).json(report);
    } catch (error) {
      next(error);
    }
  }

  async getConsistencyReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const { id: habitId } = req.params;
      const { period } = req.params as { period: 'week' | 'month' | 'year' };

      if (!['week', 'month', 'year'].includes(period)) {
        throw new Error('Período inválido. Use: week, month ou year');
      }

      const report = await reportService.getConsistencyReport(req.userId, habitId, period);

      res.status(200).json(report);
    } catch (error) {
      next(error);
    }
  }
}

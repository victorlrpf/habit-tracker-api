import { Response, NextFunction } from 'express';
import { ForgivenessService } from '../services/forgiveness.service';
import { AuthRequest } from '../types';

const forgivenessService = new ForgivenessService();

export class ForgivenessController {
  async forgive(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const { id: habitId } = req.params;
      const { missedDate } = req.body;

      const result = await forgivenessService.forgive(
        req.userId,
        habitId,
        new Date(missedDate)
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const { id: habitId } = req.params;
      const status = await forgivenessService.getForgivenessStatus(req.userId, habitId);

      res.status(200).json(status);
    } catch (error) {
      next(error);
    }
  }
}

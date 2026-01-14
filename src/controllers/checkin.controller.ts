import { Response, NextFunction } from 'express';
import { CheckInService } from '../services/checkin.service';
import { AuthRequest } from '../types';

const checkInService = new CheckInService();

export class CheckInController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const { id: habitId } = req.params;
      const { date } = req.body;

      const checkIn = await checkInService.create(
        req.userId,
        habitId,
        date ? new Date(date) : undefined
      );

      res.status(201).json(checkIn);
    } catch (error) {
      next(error);
    }
  }

  async getHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const { id: habitId } = req.params;
      const checkIns = await checkInService.getHistory(req.userId, habitId);

      res.status(200).json(checkIns);
    } catch (error) {
      next(error);
    }
  }

  async getTodayCheckIns(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const checkIns = await checkInService.getTodayCheckIns(req.userId);
      res.status(200).json(checkIns);
    } catch (error) {
      next(error);
    }
  }

  async getStreak(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const { id: habitId } = req.params;
      const streak = await checkInService.getStreak(req.userId, habitId);

      res.status(200).json(streak);
    } catch (error) {
      next(error);
    }
  }
}

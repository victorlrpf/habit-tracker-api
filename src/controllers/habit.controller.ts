import { Response, NextFunction } from 'express';
import { HabitService } from '../services/habit.service';
import { AuthRequest } from '../types';

const habitService = new HabitService();

export class HabitController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const habit = await habitService.create(req.userId, req.body);
      res.status(201).json(habit);
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const habits = await habitService.findAll(req.userId);
      res.status(200).json(habits);
    } catch (error) {
      next(error);
    }
  }

  async findById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const habit = await habitService.findById(req.userId, req.params.id);
      res.status(200).json(habit);
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const habit = await habitService.update(req.userId, req.params.id, req.body);
      res.status(200).json(habit);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new Error('Usuário não autenticado');
      }

      const result = await habitService.delete(req.userId, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

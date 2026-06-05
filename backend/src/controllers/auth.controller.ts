import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';

export const authController = {
  // POST /api/auth/register
  register: asyncHandler(async (req: Request, res: Response) => {
    const resultado = await authService.register(req.body);
    res.status(201).json({ ok: true, datos: resultado });
  }),

  // POST /api/auth/login
  login: asyncHandler(async (req: Request, res: Response) => {
    const resultado = await authService.login(req.body);
    res.json({ ok: true, datos: resultado });
  }),
};

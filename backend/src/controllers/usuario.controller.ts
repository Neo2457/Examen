import { Request, Response } from 'express';
import { usuarioService } from '../services/usuario.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/AppError';

const parseId = (raw: string): number => {
  const id = parseInt(raw, 10);
  if (isNaN(id)) throw new AppError('ID inválido', 400);
  return id;
};

export const usuarioController = {
  // GET /api/usuarios
  listar: asyncHandler(async (_req: Request, res: Response) => {
    const usuarios = await usuarioService.listar();
    res.json({ ok: true, datos: usuarios });
  }),

  // GET /api/usuarios/:id
  obtener: asyncHandler(async (req: Request, res: Response) => {
    const usuario = await usuarioService.obtenerPorId(parseId(req.params.id));
    res.json({ ok: true, datos: usuario });
  }),

  // POST /api/usuarios
  crear: asyncHandler(async (req: Request, res: Response) => {
    const usuario = await usuarioService.crear(req.body);
    res.status(201).json({ ok: true, datos: usuario });
  }),

  // PUT /api/usuarios/:id
  actualizar: asyncHandler(async (req: Request, res: Response) => {
    const usuario = await usuarioService.actualizar(parseId(req.params.id), req.body);
    res.json({ ok: true, datos: usuario });
  }),

  // DELETE /api/usuarios/:id
  eliminar: asyncHandler(async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    if (req.usuario?.id === id) {
      throw new AppError('No puedes eliminar tu propia cuenta', 403);
    }
    await usuarioService.eliminar(id);
    res.status(204).send();
  }),
};

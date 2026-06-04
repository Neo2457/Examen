import { Request, Response } from 'express';
import { clienteService } from '../services/cliente.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/AppError';

const parseId = (raw: string): number => {
  const id = parseInt(raw, 10);
  if (isNaN(id)) throw new AppError('ID inválido', 400);
  return id;
};

export const clienteController = {
  // GET /api/clientes
  listar: asyncHandler(async (_req: Request, res: Response) => {
    const clientes = await clienteService.listar();
    res.json({ ok: true, datos: clientes });
  }),

  // GET /api/clientes/:id
  obtener: asyncHandler(async (req: Request, res: Response) => {
    const cliente = await clienteService.obtenerPorId(parseId(req.params.id));
    res.json({ ok: true, datos: cliente });
  }),

  // POST /api/clientes
  crear: asyncHandler(async (req: Request, res: Response) => {
    const cliente = await clienteService.crear(req.body);
    res.status(201).json({ ok: true, datos: cliente });
  }),

  // PUT /api/clientes/:id
  actualizar: asyncHandler(async (req: Request, res: Response) => {
    const cliente = await clienteService.actualizar(parseId(req.params.id), req.body);
    res.json({ ok: true, datos: cliente });
  }),

  // DELETE /api/clientes/:id
  eliminar: asyncHandler(async (req: Request, res: Response) => {
    await clienteService.eliminar(parseId(req.params.id));
    res.status(204).send();
  }),
};

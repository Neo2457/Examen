import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export const validate =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    const resultado = schema.safeParse(req.body);

    if (!resultado.success) {
      const errores = resultado.error.issues.map((issue) => ({
        campo: issue.path.join('.') || '(body)',
        mensaje: issue.message,
      }));

      return res.status(400).json({
        ok: false,
        mensaje: 'Datos de entrada inválidos',
        errores,
      });
    }

    req.body = resultado.data;
    next();
  };

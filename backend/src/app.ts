import express, { Application } from 'express';
import cors from 'cors';
import clienteRoutes from './routes/cliente.routes';
import authRoutes from './routes/auth.routes';
import usuarioRoutes from './routes/usuario.routes';
import { authMiddleware } from './middlewares/auth.middleware';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';

export const createApp = (): Application => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mensaje: 'API operativa' });
  });

  // Rutas públicas
  app.use('/api/auth', authRoutes);

  // Rutas protegidas
  app.use('/api/clientes', authMiddleware, clienteRoutes);
  app.use('/api/usuarios', authMiddleware, usuarioRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

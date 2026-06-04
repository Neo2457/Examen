import express, { Application } from 'express';
import cors from 'cors';
import clienteRoutes from './routes/cliente.routes';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';

export const createApp = (): Application => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mensaje: 'API operativa' });
  });

  app.use('/api/clientes', clienteRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

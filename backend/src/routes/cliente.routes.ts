import { Router } from 'express';
import { clienteController } from '../controllers/cliente.controller';
import { validate } from '../middlewares/validate.middleware';
import {
  crearClienteSchema,
  actualizarClienteSchema,
} from '../validators/cliente.validator';

const router = Router();

router.get('/', clienteController.listar);
router.get('/:id', clienteController.obtener);
router.post('/', validate(crearClienteSchema), clienteController.crear);
router.put('/:id', validate(actualizarClienteSchema), clienteController.actualizar);
router.delete('/:id', clienteController.eliminar);

export default router;

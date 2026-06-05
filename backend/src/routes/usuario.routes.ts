import { Router } from 'express';
import { usuarioController } from '../controllers/usuario.controller';
import { validate } from '../middlewares/validate.middleware';
import { crearUsuarioSchema, actualizarUsuarioSchema } from '../validators/usuario.validator';

const router = Router();

router.get('/',      usuarioController.listar);
router.get('/:id',   usuarioController.obtener);
router.post('/',     validate(crearUsuarioSchema),     usuarioController.crear);
router.put('/:id',   validate(actualizarUsuarioSchema), usuarioController.actualizar);
router.delete('/:id', usuarioController.eliminar);

export default router;

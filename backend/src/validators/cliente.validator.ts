import { z } from 'zod';

export const clienteSchema = z.object({
  nombreCompleto: z
    .string({ required_error: 'El nombre completo es requerido' })
    .trim()
    .min(1, 'El nombre completo es requerido')
    .max(150, 'El nombre completo no puede superar 150 caracteres'),

  email: z
    .string({ required_error: 'El email es requerido' })
    .trim()
    .min(1, 'El email es requerido')
    .email('El formato del email no es válido')
    .max(150, 'El email no puede superar 150 caracteres'),

  // Opcional: aceptamos string vacío, null o ausente.
  telefono: z
    .string()
    .trim()
    .max(40, 'El teléfono no puede superar 40 caracteres')
    .optional()
    .nullable(),

  empresa: z
    .string({ required_error: 'La empresa es requerida' })
    .trim()
    .min(1, 'La empresa es requerida')
    .max(150, 'La empresa no puede superar 150 caracteres'),
});

export const crearClienteSchema = clienteSchema;
export const actualizarClienteSchema = clienteSchema;

export type ClienteInput = z.infer<typeof clienteSchema>;

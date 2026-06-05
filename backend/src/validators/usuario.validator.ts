import { z } from 'zod';

const passwordFuerte = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(100, 'La contraseña no puede superar 100 caracteres')
  .regex(/[a-z]/, 'Debe contener al menos una letra minúscula')
  .regex(/[A-Z]/, 'Debe contener al menos una letra mayúscula')
  .regex(/[0-9]/, 'Debe contener al menos un número');

export const crearUsuarioSchema = z.object({
  nombre: z
    .string({ required_error: 'El nombre es requerido' })
    .trim()
    .min(1, 'El nombre es requerido')
    .max(100, 'El nombre no puede superar 100 caracteres'),

  email: z
    .string({ required_error: 'El email es requerido' })
    .trim()
    .email('El formato del email no es válido')
    .max(150, 'El email no puede superar 150 caracteres'),

  password: passwordFuerte,
});

export const actualizarUsuarioSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre es requerido')
    .max(100, 'El nombre no puede superar 100 caracteres')
    .optional(),

  email: z
    .string()
    .trim()
    .email('El formato del email no es válido')
    .max(150, 'El email no puede superar 150 caracteres')
    .optional(),

  // Contraseña opcional en edición
  password: passwordFuerte.optional(),
});

export type CrearUsuarioInput = z.infer<typeof crearUsuarioSchema>;
export type ActualizarUsuarioInput = z.infer<typeof actualizarUsuarioSchema>;

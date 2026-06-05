import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import type { CrearUsuarioInput, ActualizarUsuarioInput } from '../validators/usuario.validator';

const SELECT_PUBLICO = {
  id: true,
  nombre: true,
  email: true,
  creadoEn: true,
};

export const usuarioService = {
  async listar() {
    return prisma.usuario.findMany({
      select: SELECT_PUBLICO,
      orderBy: { creadoEn: 'desc' },
    });
  },

  async obtenerPorId(id: number) {
    const u = await prisma.usuario.findUnique({ where: { id }, select: SELECT_PUBLICO });
    if (!u) throw new AppError('Usuario no encontrado', 404);
    return u;
  },

  async crear({ nombre, email, password }: CrearUsuarioInput) {
    const existe = await prisma.usuario.findUnique({ where: { email } });
    if (existe) throw new AppError('El email ya está registrado', 409);
    const passwordHash = await bcrypt.hash(password, 10);
    return prisma.usuario.create({
      data: { nombre, email, passwordHash },
      select: SELECT_PUBLICO,
    });
  },

  async actualizar(id: number, { nombre, email, password }: ActualizarUsuarioInput) {
    const existe = await prisma.usuario.findUnique({ where: { id } });
    if (!existe) throw new AppError('Usuario no encontrado', 404);

    if (email && email !== existe.email) {
      const ocupado = await prisma.usuario.findUnique({ where: { email } });
      if (ocupado) throw new AppError('El email ya está en uso', 409);
    }

    const data: Record<string, unknown> = {};
    if (nombre) data.nombre = nombre;
    if (email) data.email = email;
    if (password) data.passwordHash = await bcrypt.hash(password, 10);

    return prisma.usuario.update({ where: { id }, data, select: SELECT_PUBLICO });
  },

  async eliminar(id: number) {
    const existe = await prisma.usuario.findUnique({ where: { id } });
    if (!existe) throw new AppError('Usuario no encontrado', 404);
    await prisma.usuario.delete({ where: { id } });
  },
};

import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { ClienteInput } from '../validators/cliente.validator';

export const clienteService = {
  listar() {
    return prisma.cliente.findMany({ orderBy: { creadoEn: 'desc' } });
  },

  async obtenerPorId(id: number) {
    const cliente = await prisma.cliente.findUnique({ where: { id } });
    if (!cliente) {
      throw new AppError('Cliente no encontrado', 404);
    }
    return cliente;
  },

  async crear(data: ClienteInput) {
    try {
      return await prisma.cliente.create({
        data: {
          nombreCompleto: data.nombreCompleto,
          email: data.email,
          telefono: data.telefono || null,
          empresa: data.empresa,
        },
      });
    } catch (error) {
      throw traducirErrorPrisma(error);
    }
  },

  async actualizar(id: number, data: ClienteInput) {
    await this.obtenerPorId(id);

    try {
      return await prisma.cliente.update({
        where: { id },
        data: {
          nombreCompleto: data.nombreCompleto,
          email: data.email,
          telefono: data.telefono || null,
          empresa: data.empresa,
        },
      });
    } catch (error) {
      throw traducirErrorPrisma(error);
    }
  },

  async eliminar(id: number) {
    await this.obtenerPorId(id);
    await prisma.cliente.delete({ where: { id } });
  },
};

function traducirErrorPrisma(error: unknown): Error {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return new AppError('Ya existe un cliente registrado con ese email', 409);
  }
  return error instanceof Error ? error : new Error('Error desconocido');
}

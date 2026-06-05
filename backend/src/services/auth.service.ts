import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import type { RegisterInput, LoginInput } from '../validators/auth.validator';

const JWT_SECRET = process.env.JWT_SECRET ?? 'cambiar_en_produccion';
const JWT_EXPIRES_IN = '8h';

function generarToken(payload: { id: number; email: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export const authService = {
  async register({ nombre, email, password }: RegisterInput) {
    const existe = await prisma.usuario.findUnique({ where: { email } });
    if (existe) throw new AppError('El email ya está registrado', 409);

    const passwordHash = await bcrypt.hash(password, 10);
    const usuario = await prisma.usuario.create({
      data: { nombre, email, passwordHash },
    });

    const token = generarToken({ id: usuario.id, email: usuario.email });
    return { token, usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email } };
  },

  async login({ email, password }: LoginInput) {
    const usuario = await prisma.usuario.findUnique({ where: { email } });
    if (!usuario) throw new AppError('Credenciales inválidas', 401);

    const coincide = await bcrypt.compare(password, usuario.passwordHash);
    if (!coincide) throw new AppError('Credenciales inválidas', 401);

    const token = generarToken({ id: usuario.id, email: usuario.email });
    return { token, usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email } };
  },
};

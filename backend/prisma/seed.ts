import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const clientesDemo = [
  {
    nombreCompleto: 'Ana García López',
    email: 'ana.garcia@acme.com',
    telefono: '+52 33 1234 5678',
    empresa: 'Acme Corp',
  },
  {
    nombreCompleto: 'Carlos Hernández Ruiz',
    email: 'carlos.h@globex.com',
    telefono: null,
    empresa: 'Globex',
  },
  {
    nombreCompleto: 'María Fernanda Torres',
    email: 'mf.torres@initech.io',
    telefono: '+52 55 9876 5432',
    empresa: 'Initech',
  },
];

async function main() {
  console.log('🌱 Sembrando datos de ejemplo...');

  for (const cliente of clientesDemo) {
    await prisma.cliente.upsert({
      where: { email: cliente.email },
      update: {},
      create: cliente,
    });
  }

  const total = await prisma.cliente.count();
  console.log(`✅ Seed completado. Total de clientes en BD: ${total}`);
}

main()
  .catch((error) => {
    console.error('❌ Error al ejecutar el seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

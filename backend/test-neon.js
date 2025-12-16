import pkg from '@prisma/client';
const { PrismaClient } = pkg;

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

async function testConnection() {
  try {
    console.log('🔄 Test de connexion à Neon...');
    await prisma.$connect();
    console.log('✅ Connexion réussie !');
    
    const result = await prisma.$queryRaw`SELECT version()`;
    console.log('📊 Version PostgreSQL:', result);
    
  } catch (error) {
    console.error('❌ Erreur de connexion:');
    console.error('Message:', error.message);
    console.error('Code:', error.code);
    console.error('Détails complets:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
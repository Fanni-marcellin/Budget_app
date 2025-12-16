// prisma/seed.js - Script d'initialisation de la base de données
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Initialisation de la base de données...');

  try {
    // 1. Créer les districts de Madagascar
    console.log('📍 Création des districts...');
    
    const districts = [
      { nomDistrict: 'Antananarivo' },
      { nomDistrict: 'Fianarantsoa' },
      { nomDistrict: 'Toamasina' },
      { nomDistrict: 'Mahajanga' },
      { nomDistrict: 'Toliary' },
      { nomDistrict: 'Antsiranana' },
      { nomDistrict: 'Antsirabe' },
      { nomDistrict: 'Moramanga' },
      { nomDistrict: 'Ambatondrazaka' },
      { nomDistrict: 'Manakara' }
    ];

    // Utiliser createMany ou créer un par un si pas de conflit
    for (const district of districts) {
      const existingDistrict = await prisma.district.findFirst({
        where: { nomDistrict: district.nomDistrict }
      });

      if (!existingDistrict) {
        await prisma.district.create({
          data: district
        });
        console.log(`✅ District créé: ${district.nomDistrict}`);
      } else {
        console.log(`⏭️  District existant: ${district.nomDistrict}`);
      }
    }

    // 2. Créer un admin par défaut
    console.log('👤 Création de l\'administrateur par défaut...');
    
    const adminEmail = 'admin@hotel-finances.mg';
    const existingAdmin = await prisma.utilisateur.findUnique({
      where: { email: adminEmail }
    });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('AdminHotelFinances123!', 10);
      
      await prisma.utilisateur.create({
        data: {
          nomComplet: 'Administrateur Système',
          email: adminEmail,
          motDePasse: hashedPassword,
          role: 'ADMIN',
          statut: 'ACTIF',
          communeId: null // Admin n'appartient à aucune commune
        }
      });
      
      console.log('✅ Administrateur créé:');
      console.log(`   Email: ${adminEmail}`);
      console.log('   Mot de passe: AdminHotelFinances123!');
    } else {
      console.log('⏭️  Administrateur existant');
    }

    // 3. Créer quelques communes d'exemple avec districts
    console.log('🏘️  Création de communes d\'exemple...');
    
    const antananarivoDistrict = await prisma.district.findFirst({
      where: { nomDistrict: 'Antananarivo' }
    });

    if (antananarivoDistrict) {
      const communesExemple = [
        { nomCommune: 'Avaradrano', districtId: antananarivoDistrict.id },
        { nomCommune: 'Ambohidratrimo', districtId: antananarivoDistrict.id },
        { nomCommune: 'Antananarivo Renivohitra', districtId: antananarivoDistrict.id }
      ];

      for (const commune of communesExemple) {
        const existingCommune = await prisma.commune.findFirst({
          where: { 
            nomCommune: commune.nomCommune,
            districtId: commune.districtId 
          }
        });

        if (!existingCommune) {
          await prisma.commune.create({
            data: commune
          });
          console.log(`✅ Commune créée: ${commune.nomCommune}`);
        } else {
          console.log(`⏭️  Commune existante: ${commune.nomCommune}`);
        }
      }
    }

    console.log('🎉 Initialisation terminée avec succès!');
    console.log('\n📋 Résumé:');
    console.log(`Districts: ${await prisma.district.count()}`);
    console.log(`Communes: ${await prisma.commune.count()}`);
    console.log(`Utilisateurs: ${await prisma.utilisateur.count()}`);
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
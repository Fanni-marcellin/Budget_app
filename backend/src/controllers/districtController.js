// controllers/districtController.js - VERSION CORRIGÉE
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Créer un district (ADMIN seulement)
export const createDistrict = async (req, res) => {
  const { nomDistrict } = req.body;

  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const district = await prisma.district.create({
      data: { nomDistrict },
    });

    res.status(201).json(district);
  } catch (error) {
    console.error('Erreur création district:', error);
    res.status(400).json({ message: error.message });
  }
};

// Lister tous les districts (PUBLIC - pour l'inscription)
export const getAllDistricts = async (req, res) => {
  try {
    const districts = await prisma.district.findMany({
      orderBy: { nomDistrict: 'asc' }
    });

    res.json(districts);
  } catch (error) {
    console.error('Erreur récupération districts:', error);
    res.status(500).json({ message: error.message });
  }
};

// Lister tous les districts (PROTÉGÉ - pour l'admin)
export const getDistrictsProtected = async (req, res) => {
  try {
    const districts = await prisma.district.findMany({
      include: {
        communes: {
          include: {
            _count: {
              select: {
                utilisateurs: true,
                programmes: true
              }
            }
          }
        }
      },
      orderBy: { nomDistrict: 'asc' }
    });

    res.json(districts);
  } catch (error) {
    console.error('Erreur récupération districts protégés:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un district par ID
export const getDistrictById = async (req, res) => {
  const { id } = req.params;

  try {
    const district = await prisma.district.findUnique({ 
      where: { id },
      include: {
        communes: {
          include: {
            utilisateurs: {
              select: {
                id: true,
                nomComplet: true,
                email: true,
                role: true,
                statut: true
              }
            },
            programmes: {
              select: {
                id: true,
                typeProgramme: true,
                annee: true,
                statut: true
              }
            }
          }
        }
      }
    });

    if (!district) {
      return res.status(404).json({ message: 'District non trouvé.' });
    }

    res.json(district);
  } catch (error) {
    console.error('Erreur récupération district:', error);
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour un district (ADMIN seulement)
export const updateDistrict = async (req, res) => {
  const { id } = req.params;
  const { nomDistrict } = req.body;

  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const district = await prisma.district.update({
      where: { id },
      data: { nomDistrict },
    });

    res.json(district);
  } catch (error) {
    console.error('Erreur mise à jour district:', error);
    res.status(400).json({ message: error.message });
  }
};

// Supprimer un district (ADMIN seulement)
export const deleteDistrict = async (req, res) => {
  const { id } = req.params;

  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    // Vérifier qu'il n'y a pas de communes liées
    const communesCount = await prisma.commune.count({
      where: { districtId: id }
    });

    if (communesCount > 0) {
      return res.status(400).json({
        message: `Impossible de supprimer ce district. Il contient ${communesCount} commune(s).`
      });
    }

    await prisma.district.delete({ where: { id } });

    res.json({ message: 'District supprimé avec succès.' });
  } catch (error) {
    console.error('Erreur suppression district:', error);
    res.status(500).json({ message: error.message });
  }
};
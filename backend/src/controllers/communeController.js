// controllers/communeController.js - VERSION CORRIGÉE
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Créer une commune
export const createCommune = async (req, res) => {
  const { nomCommune, districtId } = req.body;

  try {
    // Vérifier que l'utilisateur a les droits (ADMIN ou MAIRE)
    if (!['ADMIN', 'MAIRE'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé. Droits insuffisants.' });
    }

    // Vérifier que le district existe
    const districtExists = await prisma.district.findUnique({
      where: { id: districtId }
    });

    if (!districtExists) {
      return res.status(400).json({ message: 'Le district sélectionné n\'existe pas.' });
    }

    // Vérifier l'unicité du nom de commune dans ce district
    const existingCommune = await prisma.commune.findFirst({
      where: {
        nomCommune: nomCommune,
        districtId: districtId
      }
    });

    if (existingCommune) {
      return res.status(400).json({ 
        message: 'Une commune avec ce nom existe déjà dans ce district.' 
      });
    }

    // Créer la commune
    const commune = await prisma.commune.create({
      data: { 
        nomCommune, 
        districtId 
      },
      // Inclure le district dans la réponse
      include: {
        district: true
      }
    });

    console.log('Commune créée avec succès:', commune);
    res.status(201).json(commune);
  } catch (error) {
    console.error('Erreur création commune:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ 
        message: 'Cette commune existe déjà dans ce district.' 
      });
    }
    res.status(500).json({ message: error.message });
  }
};

// Lister toutes les communes avec leurs districts
export const getAllCommunes = async (req, res) => {
  try {
    const communes = await prisma.commune.findMany({
      include: {
        district: {
          select: {
            id: true,
            nomDistrict: true
          }
        },
        _count: {
          select: {
            utilisateurs: true,
            programmes: true
          }
        }
      },
      orderBy: [
        { district: { nomDistrict: 'asc' } },
        { nomCommune: 'asc' }
      ]
    });

    console.log('Communes récupérées:', communes.length);
    res.json(communes);
  } catch (error) {
    console.error('Erreur récupération communes:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une commune par ID
export const getCommuneById = async (req, res) => {
  const { id } = req.params;

  try {
    const commune = await prisma.commune.findUnique({ 
      where: { id },
      include: {
        district: true,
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
        },
        _count: {
          select: {
            utilisateurs: true,
            programmes: true,
            comptes: true,
            recettes: true,
            depenses: true
          }
        }
      }
    });

    if (!commune) {
      return res.status(404).json({ message: 'Commune non trouvée.' });
    }

    res.json(commune);
  } catch (error) {
    console.error('Erreur récupération commune:', error);
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour une commune
export const updateCommune = async (req, res) => {
  const { id } = req.params;
  const { nomCommune, districtId } = req.body;

  try {
    // Vérifier que l'utilisateur a les droits
    if (!['ADMIN', 'MAIRE'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé. Droits insuffisants.' });
    }

    // Vérifier que la commune existe
    const existingCommune = await prisma.commune.findUnique({
      where: { id }
    });

    if (!existingCommune) {
      return res.status(404).json({ message: 'Commune non trouvée.' });
    }

    // Vérifier que le district existe
    if (districtId) {
      const districtExists = await prisma.district.findUnique({
        where: { id: districtId }
      });

      if (!districtExists) {
        return res.status(400).json({ message: 'Le district sélectionné n\'existe pas.' });
      }
    }

    // Vérifier l'unicité si le nom ou le district change
    if (nomCommune !== existingCommune.nomCommune || districtId !== existingCommune.districtId) {
      const duplicateCommune = await prisma.commune.findFirst({
        where: {
          nomCommune: nomCommune,
          districtId: districtId,
          NOT: { id: id }
        }
      });

      if (duplicateCommune) {
        return res.status(400).json({ 
          message: 'Une commune avec ce nom existe déjà dans ce district.' 
        });
      }
    }

    // Mettre à jour la commune
    const commune = await prisma.commune.update({
      where: { id },
      data: { 
        nomCommune, 
        districtId 
      },
      include: {
        district: true
      }
    });

    console.log('Commune mise à jour avec succès:', commune);
    res.json(commune);
  } catch (error) {
    console.error('Erreur mise à jour commune:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ 
        message: 'Cette commune existe déjà dans ce district.' 
      });
    }
    res.status(500).json({ message: error.message });
  }
};

// Supprimer une commune
export const deleteCommune = async (req, res) => {
  const { id } = req.params;

  try {
    // Vérifier que l'utilisateur a les droits
    if (!['ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    // Vérifier que la commune existe
    const existingCommune = await prisma.commune.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            utilisateurs: true,
            programmes: true,
            comptes: true,
            recettes: true,
            depenses: true
          }
        }
      }
    });

    if (!existingCommune) {
      return res.status(404).json({ message: 'Commune non trouvée.' });
    }

    // Vérifier qu'il n'y a pas de données liées
    const { _count } = existingCommune;
    const totalRelations = _count.utilisateurs + _count.programmes + _count.comptes + _count.recettes + _count.depenses;

    if (totalRelations > 0) {
      return res.status(400).json({
        message: `Impossible de supprimer cette commune. Elle contient des données liées (${_count.utilisateurs} utilisateur(s), ${_count.programmes} programme(s), ${_count.comptes} compte(s), ${_count.recettes} recette(s), ${_count.depenses} dépense(s)).`
      });
    }

    // Supprimer la commune
    await prisma.commune.delete({ where: { id } });

    console.log('Commune supprimée avec succès:', id);
    res.json({ message: 'Commune supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur suppression commune:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les communes par district (utile pour les selects)
export const getCommunesByDistrict = async (req, res) => {
  const { districtId } = req.params;

  try {
    const communes = await prisma.commune.findMany({
      where: { districtId },
      select: {
        id: true,
        nomCommune: true
      },
      orderBy: { nomCommune: 'asc' }
    });

    res.json(communes);
  } catch (error) {
    console.error('Erreur récupération communes par district:', error);
    res.status(500).json({ message: error.message });
  }
};



// Obtenir les communes DISPONIBLES par district (non attribuées)
export const getAvailableCommunesByDistrict = async (req, res) => {
  const { districtId } = req.params;

  try {
    const communes = await prisma.commune.findMany({
      where: { 
        districtId,
        // Communes qui n'ont PAS d'utilisateur associé
        utilisateurs: {
          none: {}
        }
      },
      select: {
        id: true,
        nomCommune: true
      },
      orderBy: { nomCommune: 'asc' }
    });

    res.json(communes);
  } catch (error) {
    console.error('Erreur récupération communes disponibles:', error);
    res.status(500).json({ message: error.message });
  }
};
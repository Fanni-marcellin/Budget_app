import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Créer une recette
export const createRecette = async (req, res) => {
  const { numero, libelle, compteAdministratif, budget, typeSection, annee, communeId, compteId } = req.body;
  try {
    const recette = await prisma.recette.create({
      data: {
        numero,
        libelle,
        compteAdministratif,
        budget,
        typeSection,
        annee,
        communeId,
        compteId,
      },
    });
    res.status(201).json(recette);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Lister toutes les recettes
export const getAllRecettes = async (req, res) => {
  try {
    const recettes = await prisma.recette.findMany();
    res.json(recettes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une recette par ID
export const getRecetteById = async (req, res) => {
  const { id } = req.params;
  try {
    const recette = await prisma.recette.findUnique({ where: { id } });
    if (!recette) {
      return res.status(404).json({ message: 'Recette non trouvée.' });
    }
    res.json(recette);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour une recette
export const updateRecette = async (req, res) => {
  const { id } = req.params;
  const { numero, libelle, compteAdministratif, budget, typeSection, annee } = req.body;
  try {
    const recette = await prisma.recette.update({
      where: { id },
      data: { numero, libelle, compteAdministratif, budget, typeSection, annee },
    });
    res.json(recette);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Supprimer une recette
export const deleteRecette = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.recette.delete({ where: { id } });
    res.json({ message: 'Recette supprimée avec succès.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
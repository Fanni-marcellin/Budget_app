import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Créer une dépense
export const createDepense = async (req, res) => {
  const { numero, libelle, compteAdministratif, budgetPrevisionnel, typeSection, annee, communeId, compteId, activiteId } = req.body;
  try {
    const depense = await prisma.depense.create({
      data: {
        numero,
        libelle,
        compteAdministratif,
        budgetPrevisionnel,
        typeSection,
        annee,
        communeId,
        compteId,
        activiteId,
      },
    });
    res.status(201).json(depense);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Lister toutes les dépenses
export const getAllDepenses = async (req, res) => {
  try {
    const depenses = await prisma.depense.findMany();
    res.json(depenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une dépense par ID
export const getDepenseById = async (req, res) => {
  const { id } = req.params;
  try {
    const depense = await prisma.depense.findUnique({ where: { id } });
    if (!depense) {
      return res.status(404).json({ message: 'Dépense non trouvée.' });
    }
    res.json(depense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour une dépense
export const updateDepense = async (req, res) => {
  const { id } = req.params;
  const { numero, libelle, compteAdministratif, budgetPrevisionnel, typeSection, annee } = req.body;
  try {
    const depense = await prisma.depense.update({
      where: { id },
      data: { numero, libelle, compteAdministratif, budgetPrevisionnel, typeSection, annee },
    });
    res.json(depense);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Supprimer une dépense
export const deleteDepense = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.depense.delete({ where: { id } });
    res.json({ message: 'Dépense supprimée avec succès.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
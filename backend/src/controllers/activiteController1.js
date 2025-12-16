import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Créer une activité
export const createActivite = async (req, res) => {
  const { nomActivite, sourceVerification, indicateurResultats, resultatsAttendus, actionId } = req.body;
  try {
    const activite = await prisma.activite.create({
      data: {
        nomActivite,
        sourceVerification,
        indicateurResultats,
        resultatsAttendus,
        actionId,
      },
    });
    res.status(201).json(activite);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Lister toutes les activités
export const getAllActivites = async (req, res) => {
  try {
    const activites = await prisma.activite.findMany();
    res.json(activites);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une activité par ID
export const getActiviteById = async (req, res) => {
  const { id } = req.params;
  try {
    const activite = await prisma.activite.findUnique({ where: { id } });
    if (!activite) {
      return res.status(404).json({ message: 'Activité non trouvée.' });
    }
    res.json(activite);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour une activité
export const updateActivite = async (req, res) => {
  const { id } = req.params;
  const { nomActivite, sourceVerification, indicateurResultats, resultatsAttendus } = req.body;
  try {
    const activite = await prisma.activite.update({
      where: { id },
      data: { nomActivite, sourceVerification, indicateurResultats, resultatsAttendus },
    });
    res.json(activite);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Supprimer une activité
export const deleteActivite = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.activite.delete({ where: { id } });
    res.json({ message: 'Activité supprimée avec succès.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
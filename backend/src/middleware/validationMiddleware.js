//middleware/validationMiddleware
import { body, validationResult } from 'express-validator';

// Middleware de gestion des erreurs de validation
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Erreurs de validation',
      errors: errors.array()
    });
  }
  next();
};

// Validations pour l'inscription
export const validateRegister = [
  body('nomComplet')
    .notEmpty()
    .withMessage('Le nom complet est obligatoire')
    .isLength({ min: 2 })
    .withMessage('Le nom doit contenir au moins 2 caractères'),
  
  body('email')
    .isEmail()
    .withMessage('Format d\'email invalide')
    .normalizeEmail(),
  
  body('motDePasse')
    .isLength({ min: 8 })
    .withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre'),
  
  body('telephone')
    .optional()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Format de téléphone invalide'),
  
  body('communeId')
    .if(body('role').equals('USER'))
    .notEmpty()
    .withMessage('Une commune est obligatoire pour les utilisateurs USER')
];

// Validations pour les programmes
export const validateProgramme = [
  body('typeProgramme')
    .isIn(['ADMINISTRATION_COORDINATION', 'DEVELOPPEMENT_ECONOMIE_SOCIAL', 'SANTE'])
    .withMessage('Type de programme invalide'),
  
  body('annee')
    .isInt({ min: 2020, max: 2050 })
    .withMessage('Année invalide'),
  
  body('communeId')
    .notEmpty()
    .withMessage('L\'ID de la commune est obligatoire')
];
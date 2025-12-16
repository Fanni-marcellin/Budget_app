// middleware/roleMiddleware.js - Version corrigée
const roleMiddleware = (roles) => (req, res, next) => {
  // Vérifier que l'utilisateur est authentifié
  if (!req.user) {
    return res.status(401).json({ message: 'Authentification requise' });
  }

  // Vérifier que le rôle de l'utilisateur est autorisé
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ 
      message: `Accès refusé. Rôles autorisés: ${roles.join(', ')}, votre rôle: ${req.user.role}` 
    });
  }

  next();
};

export default roleMiddleware;
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, Shield, AlertCircle, CheckCircle, Building2 } from 'lucide-react';

const RegisterAdmin = () => {
  const [formData, setFormData] = useState({
    nomComplet: '',
    email: '',
    motDePasse: '',
    confirmerMotDePasse: ''
  });
  
  const [showPassword, setShowPassword] = useState({
    motDePasse: false,
    confirmer: false
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Compte administrateur créé avec succès !');
    }, 2000);
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return { level: 'Faible', color: 'bg-red-500', width: '33%' };
    if (strength <= 3) return { level: 'Moyen', color: 'bg-yellow-500', width: '66%' };
    return { level: 'Fort', color: 'bg-green-500', width: '100%' };
  };

  const passwordStrength = formData.motDePasse ? getPasswordStrength(formData.motDePasse) : null;

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4">
      <div className="w-full max-w-6xl flex flex-col lg:flex-row rounded-3xl overflow-hidden shadow-2xl bg-white">
        {/* Section Gauche */}
        <motion.div
          className="lg:w-5/12 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-10 relative overflow-hidden"
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}></div>
          </div>
          
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div>
              <motion.div 
                className="h-64 lg:h-80 overflow-hidden rounded-2xl shadow-2xl mb-8"
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.2 }}
                whileHover={{ scale: 1.05 }}
              >
                <div className="w-full h-full bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-7xl mb-4">🛡️</div>
                    <p className="text-2xl font-bold">Administrateur</p>
                    <p className="text-sm opacity-80 mt-2">Hôtel des Finances</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center space-x-3 mb-6">
                  <motion.div 
                    className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-lg"
                    initial={{ rotate: -180, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                  >
                    <Shield className="text-indigo-600" size={28} />
                  </motion.div>
                  <div className="text-3xl font-bold text-white">Budget Pro</div>
                </div>
                
                <h1 className="text-3xl font-bold text-white mb-4">
                  Espace Administrateur
                </h1>
                
                <p className="text-purple-100 text-lg leading-relaxed mb-6">
                  Créez un compte administrateur pour superviser et valider les programmes budgétaires des collectivités.
                </p>

                {/* Avantages */}
                <div className="space-y-3">
                  {['Validation des programmes', 'Supervision complète', 'Gestion des communes', 'Rapports détaillés'].map((item, index) => (
                    <motion.div
                      key={index}
                      className="flex items-center gap-3 text-white"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                    >
                      <CheckCircle size={20} className="text-green-300 flex-shrink-0" />
                      <span>{item}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            <motion.div 
              className="flex items-center justify-center space-x-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <div className="w-3 h-3 rounded-full bg-white" />
              <div className="w-3 h-3 rounded-full bg-white bg-opacity-50" />
            </motion.div>
          </div>
        </motion.div>

        {/* Section Droite */}
        <div className="lg:w-7/12 p-8 md:p-12 flex items-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md mx-auto"
          >
            <div className="lg:hidden flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                <Shield className="text-white" size={32} />
              </div>
            </div>

            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3 text-center lg:text-left">
              Créer un compte Admin
            </h2>
            <p className="text-gray-600 mb-8 text-center lg:text-left">
              Pour l'Hôtel des Finances
            </p>

            <div className="space-y-5">
              {/* Nom Complet */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nom Complet *
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    name="nomComplet"
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-all"
                    placeholder="Entrez votre nom complet"
                    value={formData.nomComplet}
                    onChange={handleChange}
                  />
                </div>
              </motion.div>

              {/* Email */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Adresse Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    name="email"
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-all"
                    placeholder="admin@finances.gov.mg"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </motion.div>

              {/* Mot de Passe */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Mot de Passe *
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword.motDePasse ? 'text' : 'password'}
                    name="motDePasse"
                    className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-all"
                    placeholder="Au moins 8 caractères"
                    value={formData.motDePasse}
                    onChange={handleChange}
                  />
                  <button
                    onClick={() => setShowPassword(prev => ({ ...prev, motDePasse: !prev.motDePasse }))}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword.motDePasse ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                {formData.motDePasse && passwordStrength && (
                  <div className="mt-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Force du mot de passe</span>
                      <span className={`font-semibold ${
                        passwordStrength.level === 'Fort' ? 'text-green-600' :
                        passwordStrength.level === 'Moyen' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {passwordStrength.level}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                        style={{ width: passwordStrength.width }}
                      />
                    </div>
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  Minimum 8 caractères avec majuscule, minuscule et chiffre
                </p>
              </motion.div>

              {/* Confirmer Mot de Passe */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirmer le Mot de Passe *
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword.confirmer ? 'text' : 'password'}
                    name="confirmerMotDePasse"
                    className={`w-full pl-12 pr-14 py-4 border-2 rounded-xl focus:outline-none transition-all ${
                      formData.confirmerMotDePasse && formData.motDePasse !== formData.confirmerMotDePasse
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-gray-200 focus:border-indigo-500'
                    }`}
                    placeholder="Confirmez votre mot de passe"
                    value={formData.confirmerMotDePasse}
                    onChange={handleChange}
                  />
                  <button
                    onClick={() => setShowPassword(prev => ({ ...prev, confirmer: !prev.confirmer }))}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword.confirmer ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {formData.confirmerMotDePasse && formData.motDePasse !== formData.confirmerMotDePasse && (
                  <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle size={16} />
                    Les mots de passe ne correspondent pas
                  </p>
                )}
              </motion.div>

              {/* Note importante */}
              <motion.div
                className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <p className="text-sm text-indigo-800 flex items-start gap-2">
                  <Shield size={18} className="flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Privilèges Administrateur:</strong> Vous aurez accès à toutes les données des communes et pourrez valider leurs programmes budgétaires.
                  </span>
                </p>
              </motion.div>

              {/* Bouton de soumission */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <motion.button
                  onClick={handleSubmit}
                  disabled={loading || !formData.nomComplet || !formData.email || !formData.motDePasse || formData.motDePasse !== formData.confirmerMotDePasse}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-xl font-bold text-lg shadow-xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  whileHover={{ scale: loading ? 1 : 1.02, boxShadow: "0 20px 40px rgba(99, 102, 241, 0.5)" }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Création en cours...
                    </>
                  ) : (
                    <>
                      <Shield size={20} />
                      Créer le compte administrateur
                    </>
                  )}
                </motion.button>
              </motion.div>
            </div>

            {/* Liens */}
            <motion.div 
              className="mt-8 space-y-3 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <p className="text-center text-gray-600">
                Vous êtes une commune ?{' '}
                <a href="#" className="font-bold text-blue-600 hover:text-blue-700 transition-colors">
                  Inscrivez-vous ici
                </a>
              </p>
              <p className="text-center text-gray-600">
                Vous avez déjà un compte ?{' '}
                <a href="#" className="font-bold text-indigo-600 hover:text-indigo-700 transition-colors">
                  Connectez-vous
                </a>
              </p>
            </motion.div>

            {/* Badge de sécurité */}
            <motion.div 
              className="mt-8 flex items-center justify-center gap-2 text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              <span className="text-xs font-medium">Connexion sécurisée SSL 256-bit</span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default RegisterAdmin;
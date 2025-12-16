// pages/Auth/AdminRegister.jsx - DESIGN COMPLET
import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { User, Mail, Lock, Eye, EyeOff, UserCheck, AlertCircle, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../../components/UI/Button';
import { toast } from 'react-toastify';

const AdminRegister = () => {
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

  const navigate = useNavigate();

  const registerMutation = useMutation({
    mutationFn: async (data) => {
      console.log('Données envoyées pour inscription admin:', data);

      const response = await axios.post('/api/auth/register-admin', {
        nomComplet: data.nomComplet,
        email: data.email,
        motDePasse: data.motDePasse
      });
      return response.data;
    },
    onSuccess: (data) => {
      console.log('Inscription admin réussie:', data);
      toast.success('Compte administrateur créé avec succès !');
      navigate('/login');
    },
    onError: (error) => {
      console.error('Erreur inscription admin:', error.response?.data || error.message);
      const message = error.response?.data?.message || 'Erreur lors de la création du compte';
      toast.error(message);
    }
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nomComplet.trim()) {
      toast.error('Le nom complet est obligatoire');
      return;
    }

    if (!formData.email.trim()) {
      toast.error('L\'email est obligatoire');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Format d\'email invalide');
      return;
    }

    if (!formData.motDePasse) {
      toast.error('Le mot de passe est obligatoire');
      return;
    }

    if (formData.motDePasse.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(formData.motDePasse)) {
      toast.error('Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre');
      return;
    }

    if (formData.motDePasse !== formData.confirmerMotDePasse) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    registerMutation.mutate(formData);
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

  const imageVariants = {
    initial: { scale: 1.2, opacity: 0, y: 50 },
    animate: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: "easeOut" }
    }
  };

  const leftContainerVariants = {
    initial: { x: -100, opacity: 0 },
    animate: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  return (
    <div className="min-h-screen  bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center px-2 py-2">
      <div className="w-full h-[920px] max-w-8xl flex rounded-2xl overflow-hidden bg-white">

        {/* SECTION GAUCHE - IMAGE */}
        <motion.div
          className="hidden lg:flex lg:w-3/5 bg-gradient-to-br from-indigo-600 via-blue-600 to-purple-700 flex-col justify-between p-10 relative overflow-hidden"
          variants={leftContainerVariants}
          initial="initial"
          animate="animate"
        >
          <div className="relative z-10">
            {/* REMPLACER la div d'image (lignes 130-145) par : */}
            <motion.div
              className="h-[350px] overflow-hidden rounded-3xl shadow-2xl mb-2 bg-white/10 backdrop-blur-sm"
              variants={imageVariants}
              initial="initial"
              animate="animate"
              whileHover={{ scale: 1.05, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              <div className="w-full h-full flex items-center justify-center relative">
                <img
                  src="/image5.jpg"
                  alt="Admin"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center"><span class="text-9xl">👨‍💼</span></div>';
                  }}
                />
                {/* Badge flottant animé */}
                <motion.div
                  className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-xl"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                >
                  <p className="text-indigo-600 font-bold text-sm flex items-center gap-2">
                    <Shield size={18} />
                    Admin
                  </p>
                </motion.div>
              </div>
            </motion.div>



            {/* REMPLACER la section d'infos (lignes 162-190) par : */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <div className="flex items-center space-x-4 mb-4">
                <motion.div
                  className="w-10 h-10 bg-white rounded-2xl mt-8 flex items-center justify-center shadow-2xl"
                  initial={{ rotate: -180, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.8, type: "spring" }}
                  whileHover={{ rotate: 360, scale: 1.1 }}
                >
                  <Shield className="text-indigo-600" size={20} />
                </motion.div>
                <div>
                  <div className="text-xl font-bold text-white mt-8">Budget Programme</div>
                  <p className="text-purple-200 text-sm">Espace Administrateur</p>
                </div>
              </div>

              <motion.h1
                className="text-xl mt-10 font-extrabold text-white mb-2 leading-tight"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                Supervision & Validation
              </motion.h1>

              <motion.p
                className="text-purple-100 text-md leading-relaxed mb-2"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9, duration: 0.8 }}
              >
                Créez un compte administrateur pour superviser et valider les programmes budgétaires des collectivités territoriales.
              </motion.p>

              <div className="space-y-2">
                {[
                  { icon: UserCheck, text: 'Validation des programmes budgétaires', color: 'text-green-300' },
                  { icon: Shield, text: 'Supervision complète des collectivités', color: 'text-blue-300' },
                  { icon: User, text: 'Gestion des utilisateurs et permissions', color: 'text-yellow-300' },
                  { icon: AlertCircle, text: 'Rapports détaillés et statistiques', color: 'text-pink-300' }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-4 text-white bg-white/10 backdrop-blur-sm rounded-xl p-4"
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.1 + index * 0.15, duration: 0.6 }}
                    whileHover={{ x: 10, backgroundColor: "rgba(255, 255, 255, 0.15)" }}
                  >
                    <div className={`w-4 h-4 rounded-xl bg-white/20 flex items-center justify-center ${item.color}`}>
                      <item.icon size={24} />
                    </div>
                    <span className="font-medium text-lg">{item.text}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>





          </div>
          <motion.div
            className="flex items-center mt-4 justify-center space-x-3 relative z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <div className="w-3 h-3 rounded-full bg-white" />
            <div className="w-3 h-3 rounded-full bg-white/50" />
          </motion.div>
        </motion.div>

        {/* SECTION DROITE - FORMULAIRE */}
        <div className="w-full -ml-16 lg:w-4/5 p-8 lg:p-8 flex items-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg mx-auto"
          >
            {/* Logo mobile */}
            <div className="lg:hidden flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                <Shield className="text-white" size={32} />
              </div>
            </div>

            <h2 className="text-4xl mt-2 font-bold text-gray-900 mb-3 text-center lg:text-left">
              Créer un compte admin
            </h2>
            <p className="text-gray-600 mb-8 text-center lg:text-left">
              Pour l'Hôtel des Finances
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Nom Complet */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nom Complet *
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={formData.nomComplet}
                    onChange={(e) => handleInputChange('nomComplet', e.target.value)}
                    className="w-full h-[50px] text-black pl-12 pr-4 py-4 border border-gray-600 rounded-lg focus:outline-none focus:border-indigo-500 transition-all"
                    placeholder="Entrez votre nom complet"
                    required
                  />
                </div>
              </motion.div>

              {/* Email */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Adresse Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full h-[50px]  text-black pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-all"
                    placeholder="admin@finances.gov.mg"
                    required
                  />
                </div>
              </motion.div>

              {/* Mot de Passe */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Mot de Passe *
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword.motDePasse ? 'text' : 'password'}
                    value={formData.motDePasse}
                    onChange={(e) => handleInputChange('motDePasse', e.target.value)}
                    className="w-full h-[50px]  text-black pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-all"
                    placeholder="Au moins 8 caractères"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('motDePasse')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword.motDePasse ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                {formData.motDePasse && passwordStrength && (
                  <motion.div
                    className="mt-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Force du mot de passe</span>
                      <span className={`font-semibold ${passwordStrength.level === 'Fort' ? 'text-green-600' :
                        passwordStrength.level === 'Moyen' ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                        {passwordStrength.level}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <motion.div
                        className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: passwordStrength.width }}
                      />
                    </div>
                  </motion.div>
                )}
                <p className="text-sm text-gray-600 mt-1">
                  Minimum 8 caractères avec majuscule, minuscule et chiffre
                </p>
              </motion.div>

              {/* Confirmer Mot de Passe */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirmer le Mot de Passe *
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword.confirmer ? 'text' : 'password'}
                    value={formData.confirmerMotDePasse}
                    onChange={(e) => handleInputChange('confirmerMotDePasse', e.target.value)}
                    className={`w-full h-[50px] text-black pl-12 pr-14 py-4 border-2 rounded-xl focus:outline-none transition-all ${formData.confirmerMotDePasse && formData.motDePasse !== formData.confirmerMotDePasse
                      ? 'border-red-500' : 'border-gray-200 focus:border-indigo-500'
                      }`}
                    placeholder="Confirmez votre mot de passe"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('confirmer')}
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
                transition={{ delay: 0.7 }}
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
                transition={{ delay: 0.8 }}
              >
                <motion.div
                  whileHover={{ scale: registerMutation.isPending ? 1 : 1.02 }}
                  whileTap={{ scale: registerMutation.isPending ? 1 : 0.98 }}
                >
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white py-4 text-lg font-bold rounded-xl shadow-xl"
                    loading={registerMutation.isPending}
                    disabled={
                      !formData.nomComplet.trim() ||
                      !formData.email.trim() ||
                      !formData.motDePasse ||
                      !formData.confirmerMotDePasse ||
                      formData.motDePasse !== formData.confirmerMotDePasse ||
                      formData.motDePasse.length < 8
                    }
                  >
                    Créer le compte administrateur
                  </Button>
                </motion.div>
              </motion.div>
            </form>

            {/* Liens */}
            <motion.div
              className="mt-8 text-center space-y-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <p className="text-sm text-gray-600">
                Vous êtes une commune ?{' '}
                <Link
                  to="/register"
                  className="font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Inscrivez-vous ici
                </Link>
              </p>
              <p className="text-sm text-gray-600">
                Vous avez déjà un compte ?{' '}
                <Link
                  to="/login"
                  className="font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  Connectez-vous
                </Link>
              </p>
            </motion.div>

            {/* Badge de sécurité */}
            <motion.div
              className="mt-8 flex items-center justify-center gap-2 text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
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
export default AdminRegister;
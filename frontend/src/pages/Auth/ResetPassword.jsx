// pages/Auth/ResetPassword.jsx - DESIGN COMPLET AVEC ANIMATIONS
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, KeyRound, Eye, EyeOff, ArrowLeft, CheckCircle2, Send, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-toastify';
import Button from '../../components/UI/Button';

const ResetPassword = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: Code, 3: Nouveau mot de passe
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    code: '',
    nouveauMotDePasse: '',
    confirmerMotDePasse: ''
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // ÉTAPE 1 : Demander le code
      if (step === 1) {
        await axios.post('/api/auth/reset-password/request-code', {
          email: formData.email
        });
        toast.success('Un code a été envoyé à votre email');
        setStep(2);
      }

      // ÉTAPE 2 : Vérifier le code
      else if (step === 2) {
        await axios.post('/api/auth/reset-password/verify-code', {
          email: formData.email,
          code: formData.code
        });
        toast.success('Code vérifié avec succès');
        setStep(3);
      }

      // ÉTAPE 3 : Réinitialiser le mot de passe
      else if (step === 3) {
        if (formData.nouveauMotDePasse !== formData.confirmerMotDePasse) {
          toast.error('Les mots de passe ne correspondent pas');
          return;
        }

        await axios.post('/api/auth/reset-password/reset-with-code', {
          email: formData.email,
          code: formData.code,
          nouveauMotDePasse: formData.nouveauMotDePasse
        });

        toast.success('Mot de passe réinitialisé avec succès');
        navigate('/login');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };

  // Animations variants
  const containerVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, ease: "easeOut" }
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      transition: { duration: 0.3 }
    }
  };

  const leftSideVariants = {
    initial: { x: -100, opacity: 0 },
    animate: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  const imageVariants = {
    initial: { scale: 1.2, opacity: 0 },
    animate: {
      scale: 1,
      opacity: 1,
      transition: { duration: 1.2, ease: "easeOut" }
    }
  };

  // Fonction pour obtenir le titre selon l'étape
  const getStepTitle = () => {
    switch (step) {
      case 1: return "Réinitialiser votre mot de passe";
      case 2: return "Vérification du code";
      case 3: return "Nouveau mot de passe";
      default: return "Réinitialiser le mot de passe";
    }
  };

  // Fonction pour obtenir la description selon l'étape
  const getStepDescription = () => {
    switch (step) {
      case 1: return "Entrez votre adresse email pour recevoir un code de vérification";
      case 2: return "Entrez le code à 6 chiffres envoyé à votre email";
      case 3: return "Créez un nouveau mot de passe sécurisé";
      default: return "";
    }
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-100">
      <div className="w-full max-w-8xl h-[92vh] flex rounded-2xl overflow-hidden bg-white mx-4">

        {/* SECTION GAUCHE - IMAGE + INFO */}
        <motion.div
          className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-600 via-blue-600 to-red-400 flex-col justify-between p-8 relative overflow-hidden"
          variants={leftSideVariants}
          initial="initial"
          animate="animate"
        >
          {/* Pattern de fond */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}></div>
          </div>

          <div className="relative z-10">

            {/* REMPLACER la div d'image (lignes 147-165) par : */}
            <motion.div
              className="h-[340px] overflow-hidden rounded-3xl shadow-2xl mb-8 bg-gradient-to-br from-purple-500 via-purple-500 to-red-400 relative"
              variants={imageVariants}
              initial="initial"
              animate="animate"
              whileHover={{ scale: 1.05, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              <div className="w-full h-full flex items-center justify-center relative">
                {/* Cercles animés en arrière-plan */}
                <motion.div
                  className="absolute w-64 h-64 bg-white/10 rounded-full blur-3xl"
                  animate={{
                    scale: [1, 1.3, 1],
                    x: [-20, 20, -20],
                    y: [-20, 20, -20]
                  }}
                  transition={{ duration: 8, repeat: Infinity }}
                />
                <motion.div
                  className="absolute w-48 h-48 bg-white/10 rounded-full blur-2xl"
                  animate={{
                    scale: [1.2, 0.8, 1.2],
                    x: [20, -20, 20],
                    y: [20, -20, 20]
                  }}
                  transition={{ duration: 6, repeat: Infinity }}
                />

                {/* Icône principale animée */}
                <motion.div
                  animate={{
                    rotate: [0, 360],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  className="text-white text-9xl relative z-10 drop-shadow-2xl"
                >
                  🔐
                </motion.div>
              </div>

              {/* Badge flottant animé - Sécurité */}
              <motion.div
                className="absolute top-6 right-6 bg-white/95 backdrop-blur-sm px-6 py-1 rounded-2xl shadow-2xl border-2 border-purple-200"
                initial={{ opacity: 0, scale: 0, rotate: -180 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: 0.8, duration: 0.8, type: "spring" }}
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                <p className="text-purple-600 font-bold flex items-center gap-2">
                  <Shield size={18} />
                  Sécurisé
                </p>
              </motion.div>

              {/* Badge étapes - Bas gauche */}
              <motion.div
                className="absolute bottom-4 left-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-1 rounded-2xl shadow-2xl"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.6 }}
                whileHover={{ scale: 1.05 }}
              >
                <p className="font-bold text-md">3 Étapes Simples</p>
                <p className="text-xs text-green-100">Récupération rapide</p>
              </motion.div>
            </motion.div>








            {/* REMPLACER la section d'infos (lignes 168-200) par : */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <div className="flex items-center space-x-4 mb-2">
                <motion.div
                  className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-2xl"
                  initial={{ rotate: -180, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.8, type: "spring" }}
                  whileHover={{ rotate: 360, scale: 1.15 }}
                >
                  <Shield className="text-purple-600" size={32} />
                </motion.div>
                <div>
                  <div className="text-2xl font-bold text-white">Sécurité Renforcée</div>
                  <p className="text-purple-100 text-sm font-medium">Protection de votre compte</p>
                </div>
              </div>

              <motion.h1
                className="text-2xl font-extrabold text-white mb-6 leading-tight"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                Récupération Sécurisée
              </motion.h1>

              <motion.p
                className="text-purple-100 text-xl leading-relaxed mb-2"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9, duration: 0.8 }}
              >
                Votre sécurité est notre priorité. Suivez les étapes simples pour réinitialiser
                votre mot de passe en toute sécurité avec un code de vérification à 6 chiffres.
              </motion.p>

              {/* Étapes du processus avec icônes */}
              <div className="space-y-2">
                {[
                  { icon: Mail, text: 'Entrez votre adresse email', color: 'from-blue-400 to-cyan-500', emoji: '📧' },
                  { icon: KeyRound, text: 'Recevez un code de vérification', color: 'from-yellow-400 to-orange-500', emoji: '🔑' },
                  { icon: Lock, text: 'Créez un nouveau mot de passe', color: 'from-green-400 to-emerald-500', emoji: '✅' }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-4 text-white bg-white/10 backdrop-blur-sm rounded-2xl p-3 border border-white/20"
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.1 + index * 0.15, duration: 0.6 }}
                    whileHover={{
                      x: 10,
                      backgroundColor: "rgba(255, 255, 255, 0.15)",
                      borderColor: "rgba(255, 255, 255, 0.4)"
                    }}
                  >
                    <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl shadow-lg`}>
                      {item.emoji}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </span>
                        <span className="font-medium text-lg">{item.text}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>




          {/* Indicateurs de progression */}
          <motion.div
            className="flex items-center justify-center space-x-3 relative z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
          >
            {[1, 2, 3].map((stepNum) => (
              <motion.div
                key={stepNum}
                className={`w-3 h-3 rounded-full shadow-lg ${step >= stepNum ? 'bg-white' : 'bg-white/50'
                  }`}
                whileHover={{ scale: 1.3 }}
                animate={step === stepNum ? {
                  scale: [1, 1.2, 1],
                  transition: { duration: 2, repeat: Infinity }
                } : {}}
              />
            ))}
          </motion.div>
        </motion.div>

        {/* SECTION DROITE - FORMULAIRE */}
        <div className="w-full lg:w-1/2 p-8 lg:p-12 flex items-center justify-center overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            {/* Logo mobile */}
            <div className="lg:hidden flex justify-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center shadow-lg">
                <Shield className="text-white" size={32} />
              </div>
            </div>

            {/* Progress indicator mobile */}
            <div className="flex justify-center mb-6 lg:hidden">
              <div className="flex items-center space-x-2">
                {[1, 2, 3].map((stepNum) => (
                  <div
                    key={stepNum}
                    className={`w-2 h-2 rounded-full ${step >= stepNum ? 'bg-purple-600' : 'bg-gray-300'
                      }`}
                  />
                ))}
              </div>
            </div>

            <motion.h2
              className="text-4xl font-bold text-gray-900 mb-3 text-center lg:text-left"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {getStepTitle()}
            </motion.h2>

            <motion.p
              className="text-gray-600 mb-8 text-center lg:text-left"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {getStepDescription()}
            </motion.p>

            <AnimatePresence mode="wait">
              <motion.form
                key={step}
                onSubmit={handleSubmit}
                className="space-y-6"
                variants={containerVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                {/* ÉTAPE 1 : Email */}
                {step === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      Adresse Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all text-gray-900 font-medium"
                        placeholder="votreemail@exemple.mg"
                        required
                      />
                    </div>
                  </motion.div>
                )}

                {/* ÉTAPE 2 : Code */}
                {step === 2 && (
                  <>
                    <motion.div
                      className="bg-purple-50 border border-purple-200 p-4 rounded-xl mb-4"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="flex items-start gap-3">
                        <Send className="text-purple-600 mt-1" size={20} />
                        <div>
                          <p className="text-sm font-medium text-purple-900">
                            Code envoyé !
                          </p>
                          <p className="text-xs text-purple-700 mt-1">
                            Un code à 6 chiffres a été envoyé à <strong>{formData.email}</strong>
                          </p>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <label htmlFor="code" className="block text-sm font-semibold text-gray-700 mb-2">
                        Code de vérification
                      </label>
                      <div className="relative">
                        <KeyRound className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                          type="text"
                          id="code"
                          name="code"
                          value={formData.code}
                          onChange={handleChange}
                          maxLength="6"
                          pattern="[0-9]{6}"
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all text-gray-900 font-bold text-center text-2xl tracking-widest"
                          placeholder="000000"
                          required
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        Entrez le code à 6 chiffres reçu par email
                      </p>
                    </motion.div>

                    <motion.button
                      type="button"
                      onClick={() => setStep(1)}
                      className="w-full text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors flex items-center justify-center gap-2"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <ArrowLeft size={16} />
                      Renvoyer le code
                    </motion.button>
                  </>
                )}

                {/* ÉTAPE 3 : Nouveau mot de passe */}
                {step === 3 && (
                  <>
                    <motion.div
                      className="bg-green-50 border border-green-200 p-4 rounded-xl mb-4"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="text-green-600" size={24} />
                        <p className="text-sm font-medium text-green-900">
                          Code vérifié avec succès !
                        </p>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <label htmlFor="nouveauMotDePasse" className="block text-sm font-semibold text-gray-700 mb-2">
                        Nouveau mot de passe
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          id="nouveauMotDePasse"
                          name="nouveauMotDePasse"
                          value={formData.nouveauMotDePasse}
                          onChange={handleChange}
                          className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all text-gray-900 font-medium"
                          placeholder="Minimum 8 caractères"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <label htmlFor="confirmerMotDePasse" className="block text-sm font-semibold text-gray-700 mb-2">
                        Confirmer le mot de passe
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          id="confirmerMotDePasse"
                          name="confirmerMotDePasse"
                          value={formData.confirmerMotDePasse}
                          onChange={handleChange}
                          className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all text-gray-900 font-medium"
                          placeholder="Confirmez votre mot de passe"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}

                {/* Bouton de soumission */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: step === 2 ? 0.4 : 0.5 }}
                >
                  <motion.div
                    whileHover={{ scale: isLoading ? 1 : 1.02 }}
                    whileTap={{ scale: isLoading ? 1 : 0.98 }}
                  >
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full h-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white text-lg font-bold rounded-xl shadow-lg disabled:opacity-70"
                    >
                      {isLoading ? (
                        <div className="flex items-center justify-center gap-2">
                          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          {step === 1 ? 'Envoi...' : step === 2 ? 'Vérification...' : 'Réinitialisation...'}
                        </div>
                      ) : (
                        <>
                          {step === 1 && 'Recevoir le code'}
                          {step === 2 && 'Vérifier le code'}
                          {step === 3 && 'Réinitialiser le mot de passe'}
                        </>
                      )}
                    </Button>
                  </motion.div>
                </motion.div>
              </motion.form>
            </AnimatePresence>

            {/* Retour à la connexion */}
            <motion.div
              className="mt-8 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <button
                onClick={() => navigate('/login')}
                className="font-semibold text-purple-600 hover:text-purple-700 transition-colors flex items-center justify-center gap-2 mx-auto"
              >
                <ArrowLeft size={18} />
                Retour à la connexion
              </button>
            </motion.div>

            {/* Note de sécurité */}
            <motion.div
              className="mt-8 flex items-center justify-center gap-2 text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <Shield className="w-5 h-5" />
              <span className="text-xs font-medium">Processus sécurisé SSL</span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
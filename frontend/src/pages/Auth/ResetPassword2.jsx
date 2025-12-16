import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Key, CheckCircle, ArrowRight, AlertCircle } from 'lucide-react';

const ResetPassword = () => {
  const [step, setStep] = useState('request'); // 'request' ou 'reset'
  const [email, setEmail] = useState('');
  const [passwords, setPasswords] = useState({
    nouveau: '',
    confirmer: ''
  });
  const [showPassword, setShowPassword] = useState({
    nouveau: false,
    confirmer: false
  });
  const [loading, setLoading] = useState(false);

  const handleRequestReset = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Un lien de réinitialisation a été envoyé à votre email');
    }, 2000);
  };

  const handleResetPassword = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Mot de passe réinitialisé avec succès !');
    }, 2000);
  };

  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;

    if (strength <= 2) return { level: 'Faible', color: 'bg-red-500', width: '33%' };
    if (strength <= 3) return { level: 'Moyen', color: 'bg-yellow-500', width: '66%' };
    return { level: 'Fort', color: 'bg-green-500', width: '100%' };
  };

  const passwordStrength = passwords.nouveau ? getPasswordStrength(passwords.nouveau) : null;

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <motion.div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* En-tête avec icône animée */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}></div>
          </div>
          
          <motion.div
            className="relative z-10"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <div className="w-20 h-20 bg-white rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Key className="text-blue-600" size={40} />
              </motion.div>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              {step === 'request' ? 'Mot de passe oublié ?' : 'Nouveau mot de passe'}
            </h2>
            <p className="text-blue-100">
              {step === 'request' 
                ? 'Entrez votre email pour recevoir un lien de réinitialisation'
                : 'Choisissez votre nouveau mot de passe'}
            </p>
          </motion.div>
        </div>

        {/* Contenu */}
        <div className="p-8">
          {step === 'request' ? (
            // Formulaire de demande
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Adresse Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all"
                    placeholder="votreemail@exemple.mg"
                  />
                </div>
              </div>

              <motion.button
                onClick={handleRequestReset}
                disabled={loading || !email}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-lg shadow-lg disabled:opacity-70 flex items-center justify-center gap-2"
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    Envoyer le lien
                    <ArrowRight size={20} />
                  </>
                )}
              </motion.button>

              {/* Info box */}
              <motion.div
                className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <p className="text-sm text-blue-800 flex items-start gap-2">
                  <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                  <span>
                    Vous recevrez un email avec un lien sécurisé pour réinitialiser votre mot de passe. Le lien est valide pendant 1 heure.
                  </span>
                </p>
              </motion.div>

              {/* Bouton pour tester le reset */}
              <div className="text-center pt-4">
                <button
                  onClick={() => setStep('reset')}
                  className="text-sm text-gray-600 hover:text-gray-900 underline"
                >
                  Simuler réinitialisation (dev)
                </button>
              </div>
            </motion.div>
          ) : (
            // Formulaire de réinitialisation
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              {/* Nouveau mot de passe */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nouveau Mot de Passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword.nouveau ? 'text' : 'password'}
                    value={passwords.nouveau}
                    onChange={(e) => setPasswords(prev => ({ ...prev, nouveau: e.target.value }))}
                    className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all"
                    placeholder="Au moins 8 caractères"
                  />
                  <button
                    onClick={() => setShowPassword(prev => ({ ...prev, nouveau: !prev.nouveau }))}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword.nouveau ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                {passwords.nouveau && passwordStrength && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">Force</span>
                      <span className={`font-semibold ${
                        passwordStrength.level === 'Fort' ? 'text-green-600' :
                        passwordStrength.level === 'Moyen' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {passwordStrength.level}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className={`h-1.5 rounded-full transition-all ${passwordStrength.color}`}
                        style={{ width: passwordStrength.width }}
                      />
                    </div>
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Min. 8 caractères avec majuscule, minuscule et chiffre
                </p>
              </div>

              {/* Confirmer mot de passe */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirmer le Mot de Passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword.confirmer ? 'text' : 'password'}
                    value={passwords.confirmer}
                    onChange={(e) => setPasswords(prev => ({ ...prev, confirmer: e.target.value }))}
                    className={`w-full pl-12 pr-14 py-4 border-2 rounded-xl focus:outline-none transition-all ${
                      passwords.confirmer && passwords.nouveau !== passwords.confirmer
                        ? 'border-red-500' : 'border-gray-200 focus:border-blue-500'
                    }`}
                    placeholder="Confirmez"
                  />
                  <button
                    onClick={() => setShowPassword(prev => ({ ...prev, confirmer: !prev.confirmer }))}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword.confirmer ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {passwords.confirmer && passwords.nouveau !== passwords.confirmer && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle size={14} />
                    Les mots de passe ne correspondent pas
                  </p>
                )}
              </div>

              <motion.button
                onClick={handleResetPassword}
                disabled={loading || !passwords.nouveau || passwords.nouveau !== passwords.confirmer}
                className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold text-lg shadow-lg disabled:opacity-70 flex items-center justify-center gap-2"
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Réinitialisation...
                  </>
                ) : (
                  <>
                    <CheckCircle size={20} />
                    Réinitialiser le mot de passe
                  </>
                )}
              </motion.button>

              {/* Retour */}
              <div className="text-center pt-4">
                <button
                  onClick={() => setStep('request')}
                  className="text-sm text-gray-600 hover:text-gray-900 underline"
                >
                  ← Retour à la demande
                </button>
              </div>
            </motion.div>
          )}

          {/* Lien de connexion */}
          <motion.div 
            className="mt-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-sm text-gray-600">
              Vous vous souvenez de votre mot de passe ?{' '}
              <a href="#" className="font-bold text-blue-600 hover:text-blue-700 transition-colors">
                Connectez-vous
              </a>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
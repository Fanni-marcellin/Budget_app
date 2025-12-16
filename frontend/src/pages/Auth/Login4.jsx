import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Building2 } from 'lucide-react';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulation de connexion
    setTimeout(() => {
      setLoading(false);
      alert('Connexion réussie !');
    }, 2000);
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Animation variants pour l'image
  const imageVariants = {
    initial: {
      scale: 1.2,
      opacity: 0,
      y: 50
    },
    animate: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: {
        duration: 1.2,
        ease: "easeOut"
      }
    }
  };

  // Animation variants pour le conteneur gauche
  const leftContainerVariants = {
    initial: {
      x: -100,
      opacity: 0
    },
    animate: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-6xl flex rounded-2xl overflow-hidden shadow-2xl bg-white">
        {/* Section gauche avec image et info */}
        <motion.div 
          className="w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden hidden md:block"
          variants={leftContainerVariants}
          initial="initial"
          animate="animate"
        >
          <div className="h-3/5 overflow-hidden relative">
            <motion.div
              className="absolute inset-0 bg-gradient-to-b from-transparent to-indigo-900"
              variants={imageVariants}
              initial="initial"
              animate="animate"
            >
              <div className="w-full h-full flex items-center justify-center">
                <Building2 size={200} className="text-white opacity-20" />
              </div>
            </motion.div>
          </div>
          
          <motion.div 
            className="h-2/5 bg-slate-900 px-10 py-8"
            initial={{ opacity: 0, y: 50 }}
            animate={{ 
              opacity: 1, 
              y: 0,
              transition: {
                delay: 0.3,
                duration: 0.8
              }
            }}
          >
            <div className="flex items-center space-x-3 mb-6">
              <motion.div
                className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center"
                initial={{ rotate: -180, opacity: 0 }}
                animate={{ 
                  rotate: 0, 
                  opacity: 1,
                  transition: {
                    delay: 0.5,
                    duration: 0.8
                  }
                }}
              >
                <Building2 className="text-white" size={28} />
              </motion.div>
              <div className="text-3xl font-bold text-white">Budget Pro</div>
            </div>
            
            <motion.h1 
              className="text-2xl font-bold text-white mb-3"
              initial={{ opacity: 0, x: -50 }}
              animate={{ 
                opacity: 1, 
                x: 0,
                transition: {
                  delay: 0.7,
                  duration: 0.8
                }
              }}
            >
              Bienvenue sur la plateforme
            </motion.h1>
            
            <motion.p 
              className="text-gray-300 text-sm leading-relaxed"
              initial={{ opacity: 0, x: -50 }}
              animate={{ 
                opacity: 1, 
                x: 0,
                transition: {
                  delay: 0.9,
                  duration: 0.8
                }
              }}
            >
              Gérez vos programmes budgétaires en toute simplicité. 
              Connectez-vous pour accéder à votre espace personnel.
            </motion.p>
            
            <div className="flex justify-center mt-8 space-x-3">
              <motion.button 
                className="w-3 h-3 rounded-full bg-blue-400"
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
              />
              <motion.button 
                className="w-3 h-3 rounded-full bg-blue-400 opacity-50"
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Section droite avec formulaire */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md mx-auto"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Lock className="text-white" size={32} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">
                Connexion
              </h2>
              <p className="text-gray-600 mt-2">
                Connectez-vous à votre compte
              </p>
            </div>

            <motion.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              <div>
                <label htmlFor="email" className="block font-medium text-gray-900 mb-2">
                  Adresse email
                </label>
                <div className="relative">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="votre@email.com"
                  />
                  <Mail className="absolute left-4 top-3.5 text-gray-400" size={20} />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block font-medium text-gray-900 mb-2">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    className="w-full px-4 py-3 pl-12 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                  />
                  <Lock className="absolute left-4 top-3.5 text-gray-400" size={20} />
                  <button
                    type="button"
                    className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                    Se souvenir de moi
                  </label>
                </div>
                <button
                  type="button"
                  className="text-sm font-medium text-blue-600 hover:text-blue-500"
                >
                  Mot de passe oublié ?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  'Se connecter'
                )}
              </button>
            </motion.form>

            <p className="mt-6 text-center text-gray-600">
              Vous n'avez pas encore de compte ?{' '}
              <button className="font-medium text-blue-600 hover:text-blue-500">
                S'inscrire
              </button>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
export default LoginPage;
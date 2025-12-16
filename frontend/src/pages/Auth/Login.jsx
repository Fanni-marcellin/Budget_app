// pages/Auth/Login.jsx - DESIGN COMPLET AVEC IMAGE
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import Button from '../../components/UI/Button';
import LoadingSkeleton from '../../components/UI/LoadingSkeleton';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
    } catch (error) {
      // Vérifier si c'est un blocage
      if (error.response?.status === 403 && error.response?.data?.message?.includes('bloqué')) {
        toast.error(error.response.data.message, { autoClose: 8000 });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Animation variants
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
    <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-8xl h-[92vh] flex rounded-2xl overflow-hidden bg-white mx-4">

        {/* SECTION GAUCHE - IMAGE + INFO */}
        <motion.div
          className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 flex-col justify-between p-8 relative overflow-hidden"
          variants={leftContainerVariants}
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
            {/* REMPLACER la div d'image (lignes 66-82) par : */}
            <motion.div
              className="h-[360px] overflow-hidden rounded-3xl shadow-2xl mb-7 bg-white/10 backdrop-blur-sm relative group"
              variants={imageVariants}
              initial="initial"
              animate="animate"
              whileHover={{ scale: 1.05, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              <div className="w-full h-full flex items-center justify-center">
                <img
                  src="/imageconnexion.jpg"
                  alt="Budget Management"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 flex items-center justify-center"><span class="text-9xl">💼</span></div>';
                  }}
                />
              </div>

              {/* Overlay avec dégradé */}
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

             

              {/* Stats flottants */}
              <motion.div
                className="absolute bottom-6 left-6 bg-gradient-to-r from-green-200 to-emerald-600 text-gray-800 px-6 py-1 rounded-2xl shadow-2xl"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.6 }}
                whileHover={{ scale: 1.05 }}
              >
                <p className="font-bold text-md">98% Satisfaction</p>
                <p className="text-xs text-green-100">Par nos utilisateurs</p>
              </motion.div>
            </motion.div>




            {/* REMPLACER la section d'infos (lignes 87-112) par : */}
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
                  <span className="text-xl">🏛️</span>
                </motion.div>
                <div>
                  <div className="text-2xl font-bold text-white">Budget Programme</div>
                  <p className="text-blue-100 text-sm font-medium">Collectivités Territoriales</p>
                </div>
              </div>

              <motion.h1
                className="text-xl font-extrabold text-white mb-2 leading-tight"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                Plateforme de Gestion Budgétaire
              </motion.h1>

              <motion.p
                className="text-blue-100 text-md leading-relaxed mb-8"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9, duration: 0.8 }}
              >
                Gérez efficacement les budgets des collectivités territoriales avec transparence,
                conformité et sécurité maximale.
              </motion.p>

              {/* Caractéristiques avec animation */}
              <div className="space-y-2">
                {[
                  { icon: '🔐', text: 'Connexion sécurisée', color: 'from-green-400 to-emerald-500' },
                  { icon: '⚡', text: 'Accès instantané à votre tableau de bord', color: 'from-yellow-400 to-orange-500' },
                  { icon: '📊', text: 'Suivi en temps réel de vos programmes', color: 'from-blue-400 to-cyan-500' },
                  { icon: '✅', text: 'Validation administrative simplifiée', color: 'from-purple-400 to-pink-500' }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-2 text-white bg-white/10 backdrop-blur-sm rounded-2xl p-2 border border-white/20"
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
                      {item.icon}
                    </div>
                    <span className="font-medium">{item.text}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>



          {/* Indicateurs animés */}
          <motion.div
            className="flex items-center justify-center space-x-3 relative z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
          >
            <motion.button
              className="w-3 h-3 rounded-full bg-white shadow-lg"
              whileHover={{ scale: 1.3 }}
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.button
              className="w-3 h-3 rounded-full bg-white/50 shadow-lg"
              whileHover={{ scale: 1.3 }}
            />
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
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-3xl">🏛️</span>
              </div>
            </div>

            <motion.h2
              className="text-4xl  font-bold text-gray-900 mb-3 text-center lg:text-left"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              Connectez-vous
            </motion.h2>
            <motion.p
              className="text-gray-600 mb-8 text-center lg:text-left"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Accédez à votre espace de gestion budgétaire
            </motion.p>

            <form onSubmit={handleSubmit} className="space-y-6">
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all text-gray-900 font-medium"
                    placeholder="votreemail@exemple.mg"
                    required
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all text-gray-900 font-medium"
                    placeholder="••••••••"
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
                className="flex items-center justify-between"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                  />
                  <label htmlFor="remember-me" className="ml-3 block text-sm text-gray-700 font-medium cursor-pointer">
                    Se souvenir de moi
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/reset-password')}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Mot de passe oublié ?
                </button>

                {/*<button
                  type="button"
                  onClick={() => navigate('/activate-account')}
                  className="text-sm font-semibold text-green-600 hover:text-green-700 transition-colors"
                >
                  Code d'activation
                </button>*/}

              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <motion.div
                  whileHover={{ scale: isLoading ? 1 : 1.02 }}
                  whileTap={{ scale: isLoading ? 1 : 0.98 }}
                >
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-lg font-bold rounded-lg shadow-lg disabled:opacity-70"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Connexion...
                      </div>
                    ) : (
                      'Se connecter'
                    )}
                  </Button>
                </motion.div>
              </motion.div>
            </form>

            <motion.div
              className="mt-8 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <p className="text-gray-600">
                Vous n'avez pas de compte ?{' '}
                <button
                  onClick={() => navigate('/register')}
                  className="font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  S'inscrire
                </button>
              </p>
            </motion.div>

            {/* Note de sécurité */}
            <motion.div
              className="mt-8 flex items-center justify-center gap-2 text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              <span className="text-xs font-medium">Connexion sécurisée SSL</span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
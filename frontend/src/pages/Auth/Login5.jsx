
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ChevronRight } from 'lucide-react';
import { toast } from 'react-toastify';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Simuler le contexte AuthContext si non disponible
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Votre logique d'authentification
      console.log('Login attempt:', { email, password });
      // await login(email, password);
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4 overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Main container */}
      <div className="relative w-full max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-0 items-center">
          
          {/* Left side - Branding (hidden on mobile) */}
          <div className="hidden lg:flex flex-col justify-center items-start space-y-10 px-12">
            <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
              {/* Logo */}
              <div className="space-y-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 hover:scale-110">
                  <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
                  </svg>
                </div>

                <div>
                  <h1 className="text-6xl font-black text-white mb-2 leading-tight">PBPDTC</h1>
                  <p className="text-lg text-gray-300 font-light">Plateforme Budgétaire</p>
                  <p className="text-lg text-gray-400 font-light">Collectivités Décentralisées</p>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-5 pt-4">
                <div className="flex items-start space-x-4 group cursor-pointer">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-indigo-500/20 flex items-center justify-center flex-shrink-0 group-hover:from-blue-500/40 group-hover:to-indigo-500/40 transition-all duration-300">
                    <ChevronRight className="w-6 h-6 text-blue-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-lg">Gestion Sécurisée</p>
                    <p className="text-gray-400 text-sm">Accédez à votre espace protégé</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4 group cursor-pointer">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-indigo-500/20 flex items-center justify-center flex-shrink-0 group-hover:from-blue-500/40 group-hover:to-indigo-500/40 transition-all duration-300">
                    <ChevronRight className="w-6 h-6 text-blue-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-lg">Conformité Garantie</p>
                    <p className="text-gray-400 text-sm">Normes gouvernementales respectées</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4 group cursor-pointer">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-indigo-500/20 flex items-center justify-center flex-shrink-0 group-hover:from-blue-500/40 group-hover:to-indigo-500/40 transition-all duration-300">
                    <ChevronRight className="w-6 h-6 text-blue-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-lg">Transparence Totale</p>
                    <p className="text-gray-400 text-sm">Suivi budgétaire en temps réel</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Login Form */}
          <div className="w-full animate-in fade-in slide-in-from-right-8 duration-1000">
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 space-y-8 border border-white/20">
              {/* Header */}
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-2xl shadow-lg">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-4xl font-bold text-gray-900">Connexion</h2>
                  <p className="text-gray-600 text-sm mt-2">Accédez à votre espace sécurisé</p>
                </div>
              </div>

              {/* Form */}
              <div className="space-y-6">
                {/* Email Input */}
                <div className="space-y-3">
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                    Adresse email
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-600 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 blur-sm"></div>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="relative w-full px-5 py-3 bg-white border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                      placeholder="votre.email@domaine.com"
                      required
                    />
                    <Mail className="absolute right-4 top-3.5 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300 pointer-events-none" size={20} />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-3">
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                    Mot de passe
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-600 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 blur-sm"></div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="relative w-full px-5 py-3 bg-white border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600 transition-colors duration-300"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                {/* Remember & Forgot */}
                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center space-x-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      className="w-5 h-5 rounded-lg border-2 border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500/20 cursor-pointer accent-blue-600 transition-colors duration-300"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors duration-300">Se souvenir de moi</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => navigate('/reset-password')}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors duration-300 hover:underline"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>

                {/* Submit Button */}
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="w-full py-3 px-6 text-lg font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/50 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden group relative"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative flex items-center justify-center">
                    {isLoading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Connexion en cours...
                      </>
                    ) : (
                      <>
                        Se connecter
                        <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                      </>
                    )}
                  </span>
                </button>
              </div>

              {/* Divider */}
              <div className="flex items-center space-x-4">
                <div className="flex-1 h-px bg-gray-200"></div>
                <span className="text-sm text-gray-500 font-medium">ou</span>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>

              {/* Sign up link */}
              <div className="text-center space-y-4">
                <p className="text-gray-700">
                  Vous n'avez pas de compte ?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/register')}
                    className="font-bold text-blue-600 hover:text-blue-700 transition-colors duration-300 hover:underline"
                  >
                    S'inscrire
                  </button>
                </p>
              </div>

              {/* Footer text */}
              <div className="pt-4 border-t border-gray-200">
                <p className="text-center text-xs text-gray-500">
                  Représentez une collectivité ?{' '}
                  <a href="#" className="text-blue-600 hover:underline transition-colors duration-300 font-semibold">
                    Demander un accès
                  </a>
                </p>
              </div>
            </div>

            {/* Mobile branding */}
            <div className="lg:hidden mt-8 text-center animate-in fade-in duration-1000" style={{ animationDelay: '300ms' }}>
              <h2 className="text-2xl font-bold text-white mb-2">PBPDTC</h2>
              <p className="text-gray-300 text-sm font-light">
                © 2025 Plateforme Budgétaire des Collectivités Décentralisées
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideInFromLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInFromRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-in {
          animation: fadeInRight 0.6s ease-out forwards;
        }

        .slide-in-from-left-8 {
          animation: slideInFromLeft 0.8s ease-out;
        }

        .slide-in-from-right-8 {
          animation: slideInFromRight 0.8s ease-out;
        }

        .fade-in {
          animation: fadeIn 0.6s ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes fadeInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        input:autofill,
        input:autofill:hover,
        input:autofill:focus {
          -webkit-box-shadow: 0 0 0px 1000px white inset !important;
          box-shadow: 0 0 0px 1000px white inset !important;
        }

        input:autofill {
          -webkit-text-fill-color: #111827 !important;
        }
      `}</style>
    </div>
  );
};

export default Login;
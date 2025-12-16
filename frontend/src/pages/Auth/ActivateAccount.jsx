import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { KeyRound, Clock, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-toastify';
import Button from '../../components/UI/Button';

const ActivateAccount = () => {
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    }
    
  }, [location]);

  const handleVerifyCode = async (e) => {
  e.preventDefault();
  
  if (!email) {
    toast.error('Email requis. Veuillez vous reconnecter depuis l\'inscription.');
    return;
  }

  if (code.length !== 6) {
    toast.error('Le code doit contenir 6 chiffres');
    return;
  }
  setIsLoading(true);

  try {
    const response = await axios.post('/api/utilisateurs/verify-activation', {
      email: email,
      code: code
    });
    
    console.log('✅ Réponse serveur:', response.data);
    toast.success(response.data.message || '✅ Compte activé !');
    
    setTimeout(() => {
      navigate('/login', { state: { email } });
    }, 1500);
    
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data);
    
    const errorMsg = error.response?.data?.message || 'Erreur lors de la vérification';
    toast.error(errorMsg);
    
    // Si code expiré, proposer de renvoyer
    if (errorMsg.includes('expiré')) {
      toast.info('Cliquez sur "Recevoir le code" pour obtenir un nouveau code', {
        autoClose: 5000
      });
    }
  } finally {
    setIsLoading(false);
  }
};



  const handleResendCode = async () => {
    if (!email) {
      toast.error('Email requis');
      return;
    }
    setIsLoading(true);
    try {
      await axios.post('/api/utilisateurs/resend-activation', { email });
      toast.success('Nouveau code envoyé à votre email');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-6xl h-[92vh] flex rounded-2xl overflow-hidden bg-white mx-4">

        {/* SECTION GAUCHE - IMAGE */}
        <motion.div
          className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-green-600 via-teal-600 to-cyan-700 flex-col justify-between p-10 relative overflow-hidden"
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}></div>
          </div>

          <div className="relative z-10">
            <motion.div
              className="h-80 overflow-hidden rounded-2xl shadow-2xl mb-8 bg-white/10"
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2 }}
            >
              <div className="w-full h-full flex items-center justify-center text-white text-9xl">
                🔐
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-3xl font-bold text-white mb-4">
                Activation de compte
              </h1>
              <p className="text-teal-100 text-lg leading-relaxed">
                {status === 'pending'
                  ? "Votre inscription est en attente d'approbation. Vous recevrez un code d'activation par email dès validation."
                  : "Entrez le code reçu par email pour activer votre compte."
                }
              </p>
            </motion.div>
          </div>

          <motion.div
            className="flex items-center justify-center space-x-3 relative z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <div className="w-3 h-3 rounded-full bg-white" />
            <div className="w-3 h-3 rounded-full bg-white/50" />
          </motion.div>
        </motion.div>

        {/* SECTION DROITE - FORMULAIRE */}
        <div className="w-full lg:w-1/2 p-8 lg:p-12 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <div className="lg:hidden flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-teal-600 rounded-full flex items-center justify-center shadow-lg">
                <KeyRound className="text-white" size={32} />
              </div>
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-3 text-center lg:text-left">
              Activation du compte
            </h2>
            <p className="text-gray-600 mb-8 text-center lg:text-left">
              {email || 'Entrez votre code d\'activation'}
            </p>


            {/* Info d'aide */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <p className="text-sm text-blue-800">
                    <strong>📧 Code reçu par email ?</strong> Entrez-le ci-dessous.
                  </p>
                  <p className="text-xs text-blue-700 mt-2">
                    Si vous n'avez pas reçu de code, cela signifie que l'administrateur n'a pas encore approuvé votre inscription. Vérifiez vos emails régulièrement.
                  </p>
                </div>
              </div>
            </motion.div>


            {/* FORMULAIRE CODE */}
            <form onSubmit={handleVerifyCode} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Code d'activation (6 chiffres)
                </label>
                <div className="relative">                  
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setCode(value);
                    }}
                    maxLength="6"
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-all text-center text-3xl tracking-widest font-bold text-gray-900"
                    placeholder="000000"
                    disabled={false} 
                    autoFocus
                  />
                  <KeyRound className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  {status === 'pending'
                    ? "Le code sera activé après approbation de l'admin"
                    : "Entrez le code reçu par email"
                  }
                </p>
              </div>

              {/* BOUTONS */}
              <div className="space-y-3">                
                <Button
                  type="submit"
                  disabled={isLoading || code.length !== 6} 
                  className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white py-4 text-lg font-bold rounded-xl disabled:opacity-50"
                >
                  {isLoading ? 'Vérification...' : 'Continuer'}
                </Button>

                <Button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isLoading}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl disabled:opacity-50"
                  leftIcon={<RefreshCw size={18} />}
                >
                  Recevoir le code
                </Button>              

                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="w-full text-sm text-blue-600 hover:text-blue-700 font-semibold py-2"
                >
                  ← Retour à la connexion
                </button>
              </div>
            </form>

            {/* INFO SUPPLÉMENTAIRE */}
            <motion.div
              className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <p className="text-sm text-blue-800">
                <strong>📧 Code non reçu ?</strong> Vérifiez vos spams ou utilisez le bouton "Recevoir le code" après approbation.
              </p>
            </motion.div>

            {/* Badge sécurité */}
            <motion.div
              className="mt-6 flex items-center justify-center gap-2 text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              <span className="text-xs font-medium">Activation sécurisée</span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ActivateAccount;
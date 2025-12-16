import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { KeyRound, Mail } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Button from '../../components/UI/Button';

const ActivateAccount = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: Code
  const [formData, setFormData] = useState({ email: '', code: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Récupérer l'email depuis l'état de navigation si disponible
  React.useEffect(() => {
    if (location.state?.email) {
      setFormData(prev => ({ ...prev, email: location.state.email }));
      setStep(2);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (step === 1) {
        // Renvoyer le code
        await axios.post('/api/utilisateurs/resend-activation', { email: formData.email });
        toast.success('Code envoyé à votre email');
        setStep(2);
      } else {
        // Vérifier le code
        await axios.post('/api/utilisateurs/verify-activation', {
          email: formData.email,
          code: formData.code
        });
        toast.success('Compte activé ! Vous pouvez vous connecter.');
        navigate('/login');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 dark:text-white">
          Activer votre compte
        </h2>

        {step === 1 ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg mb-4">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Entrez votre email pour recevoir un code d'activation.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">
                Adresse Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-3 border rounded-lg pl-10 dark:bg-gray-700 dark:text-white"
                  placeholder="votre@email.com"
                  required
                />
                <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
              </div>
            </div>
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? 'Envoi...' : 'Recevoir le code'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-green-50 dark:bg-green-900 p-4 rounded-lg mb-4">
              <p className="text-sm text-green-800 dark:text-green-200">
                Un code à 6 chiffres a été envoyé à <strong>{formData.email}</strong>
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">
                Code d'activation
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  maxLength="6"
                  pattern="[0-9]{6}"
                  className="w-full p-3 border rounded-lg pl-10 text-center text-2xl tracking-widest dark:bg-gray-700 dark:text-white"
                  placeholder="000000"
                  required
                />
                <KeyRound className="absolute left-3 top-3 text-gray-400" size={18} />
              </div>
            </div>
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? 'Activation...' : 'Activer mon compte'}
            </Button>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-sm text-primary-600 hover:underline"
            >
              Renvoyer le code
            </button>
          </form>
        )}

        <div className="mt-4 text-center">
          <button
            onClick={() => navigate('/login')}
            className="text-sm text-primary-600 hover:underline"
          >
            Retour à la connexion
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActivateAccount;
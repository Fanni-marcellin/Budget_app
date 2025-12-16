import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ResetPasswordForm from '../../components/Auth/ResetPasswordForm';
import axios from 'axios';
import { toast } from 'react-toastify';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const handleRequestReset = async (data) => {
    setIsLoading(true);
    try {
      await axios.post('/api/auth/reset-password/request', data);
      toast.success('Un lien de réinitialisation a été envoyé à votre email');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'envoi du lien de réinitialisation');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (data) => {
    setIsLoading(true);
    try {
      await axios.post('/api/auth/reset-password/confirm', {
        token,
        nouveauMotDePasse: data.password
      });
      toast.success('Mot de passe réinitialisé avec succès');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la réinitialisation du mot de passe');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900">
      <div className="bg-white dark:bg-dark-800 p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 dark:text-white">
          {token ? 'Réinitialiser le mot de passe' : 'Demander une réinitialisation'}
        </h2>
        <ResetPasswordForm
          onSubmit={token ? handleResetPassword : handleRequestReset}
          isLoading={isLoading}
          isRequestForm={!token}
        />
        {!token && (
          <div className="mt-4 text-center">
            <p className="text-sm dark:text-gray-400">
              Vous avez déjà un compte ?{' '}
              <button
                onClick={() => navigate('/login')}
                className="text-primary-600 hover:underline dark:text-primary-400"
              >
                Connectez-vous
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
export default ResetPassword;
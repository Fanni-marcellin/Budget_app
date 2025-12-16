import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import Button from '../../components/UI/Button';
import LoadingSkeleton from '../../components/UI/LoadingSkeleton';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
    } catch (error) {
      // La gestion des erreurs est déjà faite dans le contexte
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900">
      <div className="bg-white dark:bg-dark-800 p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 dark:text-white">Connexion</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium mb-2 dark:text-gray-300">
              Email
            </label>
            <div className="relative">
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                placeholder="Entrez votre email"
                required
              />
              <Mail className="absolute right-3 top-3 text-gray-400" size={18} />
            </div>
          </div>
          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-medium mb-2 dark:text-gray-300">
              Mot de passe
            </label>
            <div className="relative">
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                placeholder="Entrez votre mot de passe"
                required
              />
              <Lock className="absolute right-3 top-3 text-gray-400" size={18} />
            </div>
          </div>
          <Button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 ${isLoading ? 'bg-gray-400' : 'bg-primary-600 hover:bg-primary-700'}`}
          >
            {isLoading ? <LoadingSkeleton count={1} className="h-4 w-20 mx-auto" /> : 'Se connecter'}
          </Button>
        </form>
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate('/reset-password')}
            className="text-sm text-primary-600 hover:underline dark:text-primary-400"
          >
            Mot de passe oublié ?
          </button>
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm dark:text-gray-400">
            Vous n'avez pas de compte ?{' '}
            <button
              onClick={() => navigate('/register')}
              className="text-primary-600 hover:underline dark:text-primary-400"
            >
              S'inscrire
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
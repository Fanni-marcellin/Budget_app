import React, { useState } from 'react';
import { Mail, Lock } from 'lucide-react';
import Button from '../UI/Button';
import LoadingSkeleton from '../UI/LoadingSkeleton';

const LoginForm = ({ onSubmit, isLoading }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ email, password });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-1 dark:text-gray-300">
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
      <div>
        <label htmlFor="password" className="block text-sm font-medium mb-1 dark:text-gray-300">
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
  );
};

export default LoginForm;

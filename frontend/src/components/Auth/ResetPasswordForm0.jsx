//src/components/Auth/ResetPasswordForm.jsx
import React, { useState } from 'react';
import { Mail, Lock, KeyRound } from 'lucide-react';
import Button from '../UI/Button';

const ResetPasswordForm = ({ onSubmit, isLoading }) => {
  const [step, setStep] = useState(1); // 1: Email, 2: Code, 3: Nouveau mot de passe
  const [formData, setFormData] = useState({
    email: '',
    code: '',
    nouveauMotDePasse: '',
    confirmerMotDePasse: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit(formData, step, setStep);
  };

  // ÉTAPE 1 : Saisir l'email
  if (step === 1) {
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-gray-300">
            Adresse Email
          </label>
          <div className="relative">
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white pl-10"
              placeholder="Entrez votre email"
              required
            />
            <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
          </div>
        </div>
        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Envoi...' : 'Recevoir le code'}
        </Button>
      </form>
    );
  }

  // ÉTAPE 2 : Saisir le code à 6 chiffres
  if (step === 2) {
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg mb-4">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            Un code à 6 chiffres a été envoyé à <strong>{formData.email}</strong>
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-gray-300">
            Code de vérification
          </label>
          <div className="relative">
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              maxLength="6"
              pattern="[0-9]{6}"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white pl-10 text-center text-2xl tracking-widest"
              placeholder="000000"
              required
            />
            <KeyRound className="absolute left-3 top-3 text-gray-400" size={18} />
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
            Entrez le code à 6 chiffres reçu par email
          </p>
        </div>
        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Vérification...' : 'Continuer'}
        </Button>
        <button
          type="button"
          onClick={() => setStep(1)}
          className="w-full text-sm text-primary-600 hover:underline"
        >
          Renvoyer le code
        </button>
      </form>
    );
  }

  // ÉTAPE 3 : Nouveau mot de passe
  if (step === 3) {
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-gray-300">
            Nouveau mot de passe
          </label>
          <div className="relative">
            <input
              type="password"
              name="nouveauMotDePasse"
              value={formData.nouveauMotDePasse}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white pl-10"
              placeholder="Minimum 8 caractères"
              required
            />
            <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-gray-300">
            Confirmer le mot de passe
          </label>
          <div className="relative">
            <input
              type="password"
              name="confirmerMotDePasse"
              value={formData.confirmerMotDePasse}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white pl-10"
              placeholder="Confirmez votre mot de passe"
              required
            />
            <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
          </div>
        </div>
        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
        </Button>
      </form>
    );
  }
};

export default ResetPasswordForm;
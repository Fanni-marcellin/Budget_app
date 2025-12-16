// pages/Auth/AdminRegister.jsx - Version Corrigée
import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { User, Mail, Lock, Eye, EyeOff, UserCheck } from 'lucide-react';
import Button from '../../components/UI/Button';
import { toast } from 'react-toastify';

const AdminRegister = () => {
  const [formData, setFormData] = useState({
    nomComplet: '',
    email: '',
    motDePasse: '',
    confirmerMotDePasse: ''
  });

  const [showPassword, setShowPassword] = useState({
    motDePasse: false,
    confirmer: false
  });

  const navigate = useNavigate();

  // Mutation pour l'inscription admin
  const registerMutation = useMutation({
    mutationFn: async (data) => {
      console.log('Données envoyées pour inscription admin:', data);
      
      const response = await axios.post('/api/auth/register-admin', {
        nomComplet: data.nomComplet,
        email: data.email,
        motDePasse: data.motDePasse
        // Pas besoin de role car la route est spécifique à l'admin
      });
      return response.data;
    },
    onSuccess: (data) => {
      console.log('Inscription admin réussie:', data);
      toast.success('Compte administrateur créé avec succès !');
      navigate('/login');
    },
    onError: (error) => {
      console.error('Erreur inscription admin:', error.response?.data || error.message);
      const message = error.response?.data?.message || 'Erreur lors de la création du compte';
      toast.error(message);
    }
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validations côté client
    if (!formData.nomComplet.trim()) {
      toast.error('Le nom complet est obligatoire');
      return;
    }

    if (!formData.email.trim()) {
      toast.error('L\'email est obligatoire');
      return;
    }

    // Validation format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Format d\'email invalide');
      return;
    }

    if (!formData.motDePasse) {
      toast.error('Le mot de passe est obligatoire');
      return;
    }

    if (formData.motDePasse.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    // Validation complexité mot de passe
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(formData.motDePasse)) {
      toast.error('Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre');
      return;
    }

    if (formData.motDePasse !== formData.confirmerMotDePasse) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    // Envoyer la mutation
    registerMutation.mutate(formData);
  };

  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return { level: 'Faible', color: 'bg-red-500', width: '33%' };
    if (strength <= 3) return { level: 'Moyen', color: 'bg-yellow-500', width: '66%' };
    return { level: 'Fort', color: 'bg-green-500', width: '100%' };
  };

  const passwordStrength = formData.motDePasse ? getPasswordStrength(formData.motDePasse) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {/* En-tête */}
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mb-4">
              <UserCheck size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Inscription Administrateur
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Créer un compte administrateur pour l'Hôtel des Finances
            </p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nom Complet */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <User size={16} className="inline mr-2" />
                Nom Complet *
              </label>
              <input
                type="text"
                value={formData.nomComplet}
                onChange={(e) => handleInputChange('nomComplet', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
                placeholder="Entrez votre nom complet"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Mail size={16} className="inline mr-2" />
                Adresse Email *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
                placeholder="admin@finances.gov.mg"
                required
              />
            </div>

            {/* Mot de Passe */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Lock size={16} className="inline mr-2" />
                Mot de Passe *
              </label>
              <div className="relative">
                <input
                  type={showPassword.motDePasse ? 'text' : 'password'}
                  value={formData.motDePasse}
                  onChange={(e) => handleInputChange('motDePasse', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white pr-12 transition-colors"
                  placeholder="Au moins 8 caractères"
                  required
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility('motDePasse')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPassword.motDePasse ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {/* Indicateur de force */}
              {formData.motDePasse && passwordStrength && (
                <div className="mt-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Force du mot de passe</span>
                    <span className={`font-medium ${
                      passwordStrength.level === 'Fort' ? 'text-green-600' :
                      passwordStrength.level === 'Moyen' ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {passwordStrength.level}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                      style={{ width: passwordStrength.width }}
                    />
                  </div>
                </div>
              )}

              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Minimum 8 caractères avec majuscule, minuscule et chiffre
              </p>
            </div>

            {/* Confirmer Mot de Passe */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Lock size={16} className="inline mr-2" />
                Confirmer le Mot de Passe *
              </label>
              <div className="relative">
                <input
                  type={showPassword.confirmer ? 'text' : 'password'}
                  value={formData.confirmerMotDePasse}
                  onChange={(e) => handleInputChange('confirmerMotDePasse', e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white pr-12 transition-colors ${
                    formData.confirmerMotDePasse && formData.motDePasse !== formData.confirmerMotDePasse
                      ? 'border-red-500 dark:border-red-400'
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                  placeholder="Confirmez votre mot de passe"
                  required
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility('confirmer')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPassword.confirmer ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              
              {formData.confirmerMotDePasse && formData.motDePasse !== formData.confirmerMotDePasse && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  Les mots de passe ne correspondent pas
                </p>
              )}
            </div>

            {/* Note importante */}
            <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <strong>Note:</strong> En tant qu'administrateur, vous aurez accès à toutes les données des communes et pourrez valider leurs programmes budgétaires.
              </p>
            </div>

            {/* Bouton de soumission */}
            <Button
              type="submit"
              className="w-full bg-primary-600 hover:bg-primary-700 text-white"
              size="lg"
              loading={registerMutation.isPending}
              disabled={
                !formData.nomComplet.trim() ||
                !formData.email.trim() ||
                !formData.motDePasse ||
                !formData.confirmerMotDePasse ||
                formData.motDePasse !== formData.confirmerMotDePasse ||
                formData.motDePasse.length < 8
              }
            >
              Créer le compte administrateur
            </Button>
          </form>

          {/* Liens */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Vous êtes une commune ?{' '}
              <Link 
                to="/register" 
                className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
              >
                Inscrivez-vous ici
              </Link>
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Vous avez déjà un compte ?{' '}
              <Link 
                to="/login" 
                className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
              >
                Connectez-vous
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminRegister;
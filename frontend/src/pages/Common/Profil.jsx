// pages/Common/Profil.jsx - Version finale corrigée
import React, { useState, useContext } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Mail, Phone, MapPin, Calendar, Save, Eye, EyeOff, Camera, Upload, Shield, Key } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import Button from '../../components/UI/Button2';
import Card from '../../components/UI/Card';
import { toast } from 'react-toastify';
import api, { getImageUrl } from '../../utils/api'; // Utiliser notre instance configurée

const Profil = () => {
  const { user, setUser } = useContext(AuthContext);
  const { getAccentClasses } = useContext(ThemeContext);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    nomComplet: user?.nomComplet || '',
    email: user?.email || '',
    telephone: user?.telephone || '',
    photoUrl: user?.photoUrl || ''
  });

  const [passwordData, setPasswordData] = useState({
    ancienMotDePasse: '',
    nouveauMotDePasse: '',
    confirmerMotDePasse: ''
  });

  const [showPassword, setShowPassword] = useState({
    ancien: false,
    nouveau: false,
    confirmer: false
  });

  const [activeTab, setActiveTab] = useState('info');
  const [isUploading, setIsUploading] = useState(false);

  // FONCTION HELPER POUR CONSTRUIRE L'URL COMPLÈTE DE L'IMAGE - VERSION SIMPLIFIÉE
  const getImageUrl = (photoUrl) => {
    if (!photoUrl) return null;

    // Si l'URL commence déjà par http, la retourner telle quelle
    if (photoUrl.startsWith('http')) {
      return photoUrl;
    }

    // URL hardcodée pour le test (à remplacer par la configuration d'environnement)
    const baseUrl = 'http://localhost:3227';

    // Supprimer le slash de début s'il existe pour éviter les doubles slashes
    const cleanPhotoUrl = photoUrl.startsWith('/') ? photoUrl.slice(1) : photoUrl;

    return `${baseUrl}/${cleanPhotoUrl}`;
  };

  // Mutation pour mettre à jour le profil
  const updateProfileMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.put(`/utilisateurs/${user.id}`, data); // Utiliser api au lieu d'axios
      return response.data;
    },
    onSuccess: (data) => {
      const updatedUser = { ...user, ...data };
      setUser(updatedUser);
      // MISE À JOUR DU FORMDATA AVEC LA NOUVELLE PHOTO
      setFormData(prev => ({ ...prev, ...data }));
      toast.success('Profil mis à jour avec succès');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  });

  // Mutation pour changer le mot de passe
  const changePasswordMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.put(`/auth/change-password`, data); // Utiliser api au lieu d'axios
      return response.data;
    },
    onSuccess: () => {
      toast.success('Mot de passe modifié avec succès');
      setPasswordData({
        ancienMotDePasse: '',
        nouveauMotDePasse: '',
        confirmerMotDePasse: ''
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors du changement de mot de passe');
    }
  });

  // MUTATION POUR UPLOAD DE PHOTO - CORRIGÉE
  const uploadPhotoMutation = useMutation({
    mutationFn: async (formDataUpload) => {
      const response = await api.post('/upload/profile-photo', formDataUpload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    },
    onSuccess: (data) => {
      console.log('Photo uploadée avec succès:', data);

      // MISE À JOUR DE L'ÉTAT LOCAL
      setFormData(prev => ({ ...prev, photoUrl: data.photoUrl }));

      // MISE À JOUR DU CONTEXTE UTILISATEUR
      const updatedUser = { ...user, photoUrl: data.photoUrl };
      setUser(updatedUser);

      toast.success('Photo de profil mise à jour');
      setIsUploading(false);
    },
    onError: (error) => {
      console.error('Erreur upload photo:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de l\'upload de la photo');
      setIsUploading(false);
    }
  });

  const handleProfileSubmit = (e) => {
    e.preventDefault();

    if (!formData.nomComplet.trim()) {
      toast.error('Le nom complet est obligatoire');
      return;
    }

    if (!formData.email.trim()) {
      toast.error('L\'email est obligatoire');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Format d\'email invalide');
      return;
    }

    updateProfileMutation.mutate(formData);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();

    if (!passwordData.ancienMotDePasse.trim()) {
      toast.error('L\'ancien mot de passe est obligatoire');
      return;
    }

    if (!passwordData.nouveauMotDePasse.trim()) {
      toast.error('Le nouveau mot de passe est obligatoire');
      return;
    }

    if (passwordData.nouveauMotDePasse !== passwordData.confirmerMotDePasse) {
      toast.error('Les nouveaux mots de passe ne correspondent pas');
      return;
    }

    if (passwordData.nouveauMotDePasse.length < 8) {
      toast.error('Le nouveau mot de passe doit contenir au moins 8 caractères');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(passwordData.nouveauMotDePasse)) {
      toast.error('Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre');
      return;
    }

    changePasswordMutation.mutate({
      ancienMotDePasse: passwordData.ancienMotDePasse,
      nouveauMotDePasse: passwordData.nouveauMotDePasse
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({ ...prev, [field]: value }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  // FONCTION UPLOAD PHOTO - CORRIGÉE
  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validation du fichier
    const maxSize = 1024 * 1024; // 1MB
    if (file.size > maxSize) {
      toast.error('La taille de l\'image ne doit pas dépasser 1MB');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Format non supporté. Utilisez JPG, PNG, GIF ou WebP');
      return;
    }

    setIsUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('photo', file);

    console.log('Upload de la photo en cours...', file.name);
    uploadPhotoMutation.mutate(formDataUpload);
  };

  // FONCTION POUR SUPPRIMER LA PHOTO
  {/*const handlePhotoDelete = () => {
    setFormData(prev => ({ ...prev, photoUrl: '' }));
    const updatedUser = { ...user, photoUrl: '' };
    setUser(updatedUser);
    toast.success('Photo supprimée');
  };*/}

  const handlePhotoDelete = async () => {
    try {
      // Appeler l'API de suppression
      await api.delete('/upload/profile-photo');

      // Mettre à jour l'état local
      setFormData(prev => ({ ...prev, photoUrl: '' }));

      // Mettre à jour le contexte
      const updatedUser = { ...user, photoUrl: '' };
      setUser(updatedUser);

      // IMPORTANT : Invalider les queries pour rafraîchir le tableau admin
      queryClient.invalidateQueries(['admin-utilisateurs']);
      queryClient.invalidateQueries(['notifications']);

      toast.success('Photo supprimée');
    } catch (error) {
      console.error('Erreur suppression photo:', error);
      toast.error('Erreur lors de la suppression');
    }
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

  const passwordStrength = passwordData.nouveauMotDePasse ? getPasswordStrength(passwordData.nouveauMotDePasse) : null;

  // URL DE L'IMAGE POUR L'AFFICHAGE
  const imageUrl = getImageUrl(formData.photoUrl);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mon Profil</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez vos informations personnelles et paramètres de sécurité
        </p>
      </div>

      {/* Navigation par onglets */}
      <div className="mb-6">
        <div className="border-b border-gray-200 dark:border-gray-600">
          <nav className="-mb-px flex space-x-10">
            <button
              onClick={() => setActiveTab('info')}
              className={`py-2 px-1 border-b-4 rounded-xl font-medium text-sm transition-colors ${activeTab === 'info'
                  ? `${getAccentClasses('text')} border-current`
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
            >
              <User size={20} className="inline mr-2" />
              Informations personnelles
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'security'
                  ? `${getAccentClasses('text')} border-current`
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
            >
              <Shield size={20} className="inline mr-2" />
              Sécurité
            </button>
          </nav>
        </div>
      </div>

      {/* Onglet Informations personnelles */}
      {activeTab === 'info' && (
        <Card>
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            {/* Section Photo de profil - CORRIGÉE */}
            <div className="flex items-center space-x-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center overflow-hidden">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt="Photo de profil"
                      className="w-24 h-24 rounded-full object-cover"
                      onError={(e) => {
                        console.error('Erreur chargement image:', e.target.src);
                        // Masquer l'image et afficher l'icône par défaut
                        e.target.style.display = 'none';
                        e.target.parentElement.querySelector('.fallback-icon').style.display = 'flex';
                      }}
                    />
                  ) : null}

                  {/* Icône de fallback */}
                  <User
                    size={40}
                    className={`text-white fallback-icon ${imageUrl ? 'hidden' : 'block'}`}
                  />
                </div>

                {/* Overlay de changement */}
                <label
                  htmlFor="photo-upload"
                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {isUploading ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <Camera size={20} className="text-white" />
                  )}
                </label>

                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Photo de profil
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  JPG, PNG, GIF ou WebP. Taille maximale : 1MB
                </p>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('photo-upload').click()}
                    loading={isUploading}
                    leftIcon={<Upload size={16} />}
                  >
                    {isUploading ? 'Upload...' : 'Changer la photo'}
                  </Button>

                  {formData.photoUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handlePhotoDelete}
                      className="text-red-600 hover:text-red-700 dark:text-red-400"
                    >
                      Supprimer
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Champs du formulaire */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <User size={16} className="inline mr-2" />
                  Nom complet *
                </label>
                <input
                  type="text"
                  value={formData.nomComplet}
                  onChange={(e) => handleInputChange('nomComplet', e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500 dark:bg-slate-800 dark:text-white transition-colors"
                  placeholder="Entrez votre nom complet"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Mail size={16} className="inline mr-2" />
                  Adresse email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500 dark:bg-slate-800 dark:text-white transition-colors"
                  placeholder="Entrez votre email"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Phone size={16} className="inline mr-2" />
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={formData.telephone}
                  onChange={(e) => handleInputChange('telephone', e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500 dark:bg-slate-800 dark:text-white transition-colors"
                  placeholder="Numéro de téléphone"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <MapPin size={16} className="inline mr-2" />
                  {user?.role === 'ADMIN' ? 'Rôle' : 'Commune'}
                </label>
                <input
                  type="text"
                  value={user?.role === 'ADMIN' ? 'Administrateur - Hôtel des Finances' : user?.commune?.nomCommune || 'Non définie'}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-slate-800 dark:text-gray-300 cursor-not-allowed"
                  disabled
                />
              </div>

              {user?.role === 'USER' && user?.commune?.district && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    District
                  </label>
                  <input
                    type="text"
                    value={user.commune.district.nomDistrict}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-slate-800 dark:text-gray-300 cursor-not-allowed"
                    disabled
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Calendar size={16} className="inline mr-2" />
                  Membre depuis
                </label>
                <input
                  type="text"
                  value={new Date(user?.createdAt || Date.now()).toLocaleDateString('fr-FR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-slate-50 dark:bg-slate-800 dark:text-gray-300 cursor-not-allowed"
                  disabled
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button
                type="submit"
                loading={updateProfileMutation.isPending}
                leftIcon={<Save size={16} />}
                disabled={!formData.nomComplet.trim() || !formData.email.trim()}
              >
                Sauvegarder les modifications
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Onglet Sécurité */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <Card title="Changer le mot de passe">
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Key size={16} className="inline mr-2" />
                  Mot de passe actuel *
                </label>
                <div className="relative">
                  <input
                    type={showPassword.ancien ? 'text' : 'password'}
                    value={passwordData.ancienMotDePasse}
                    onChange={(e) => handlePasswordChange('ancienMotDePasse', e.target.value)}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500 dark:bg-slate-800 dark:text-white pr-12 transition-colors"
                    placeholder="Entrez votre mot de passe actuel"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('ancien')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showPassword.ancien ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Key size={16} className="inline mr-2" />
                  Nouveau mot de passe *
                </label>
                <div className="relative">
                  <input
                    type={showPassword.nouveau ? 'text' : 'password'}
                    value={passwordData.nouveauMotDePasse}
                    onChange={(e) => handlePasswordChange('nouveauMotDePasse', e.target.value)}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500 dark:bg-slate-800 dark:text-white pr-12 transition-colors"
                    placeholder="Entrez votre nouveau mot de passe"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('nouveau')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showPassword.nouveau ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                {/* Indicateur de force du mot de passe */}
                {passwordData.nouveauMotDePasse && passwordStrength && (
                  <div className="mt-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Force du mot de passe</span>
                      <span className={`font-medium ${passwordStrength.level === 'Fort' ? 'text-green-600' :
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

                <div className="mt-2">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Minimum 8 caractères avec au moins une majuscule, une minuscule et un chiffre
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Key size={16} className="inline mr-2" />
                  Confirmer le nouveau mot de passe *
                </label>
                <div className="relative">
                  <input
                    type={showPassword.confirmer ? 'text' : 'password'}
                    value={passwordData.confirmerMotDePasse}
                    onChange={(e) => handlePasswordChange('confirmerMotDePasse', e.target.value)}
                    className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500 dark:bg-slate-800 dark:text-white pr-12 transition-colors ${passwordData.confirmerMotDePasse && passwordData.nouveauMotDePasse !== passwordData.confirmerMotDePasse
                        ? 'border-red-500 dark:border-red-400'
                        : 'border-gray-300 dark:border-gray-600'
                      }`}
                    placeholder="Confirmez votre nouveau mot de passe"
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

                {passwordData.confirmerMotDePasse && passwordData.nouveauMotDePasse !== passwordData.confirmerMotDePasse && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    Les mots de passe ne correspondent pas
                  </p>
                )}
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  loading={changePasswordMutation.isPending}
                  leftIcon={<Save size={16} />}
                  disabled={
                    !passwordData.ancienMotDePasse ||
                    !passwordData.nouveauMotDePasse ||
                    !passwordData.confirmerMotDePasse ||
                    passwordData.nouveauMotDePasse !== passwordData.confirmerMotDePasse
                  }
                >
                  Changer le mot de passe
                </Button>
              </div>
            </form>
          </Card>

          {/* Informations de sécurité */}
          <Card title="Informations de sécurité">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg">
                    <Shield size={20} className="text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-green-900 dark:text-green-100">
                      Compte sécurisé
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Votre compte est protégé par un mot de passe fort
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                  <h5 className="font-medium text-gray-900 dark:text-white mb-2">Dernière connexion</h5>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {new Date().toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                <div className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                  <h5 className="font-medium text-gray-900 dark:text-white mb-2">Statut du compte</h5>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user?.statut === 'ACTIF'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                    }`}>
                    {user?.statut === 'ACTIF' ? 'Actif' : user?.statut || 'Inconnu'}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Profil;
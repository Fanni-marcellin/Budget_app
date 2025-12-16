// pages/Auth/Register.jsx - VERSION CORRIGÉE
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Phone, Home, MapPin } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Button from '../../components/UI/Button';
import LoadingSkeleton from '../../components/UI/LoadingSkeleton';

const Register = () => {
  const [formData, setFormData] = useState({
    nomComplet: '',
    email: '',
    telephone: '',
    motDePasse: '',
    confirmerMotDePasse: '',
    districtId: '',
    nomCommune: '',
  });
  
  const [districts, setDistricts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDistricts, setIsLoadingDistricts] = useState(true);
  const navigate = useNavigate();

  // Récupérer les districts au chargement (ROUTE PUBLIQUE)
  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        setIsLoadingDistricts(true);
        // UTILISER LA ROUTE PUBLIQUE SANS AUTHENTIFICATION
        const response = await axios.get('/api/districts/public');
        setDistricts(response.data);
        console.log('Districts récupérés:', response.data);
      } catch (error) {
        console.error('Erreur récupération districts:', error);
        toast.error('Erreur lors de la récupération des districts. Veuillez réessayer.');
        
        // Créer des districts par défaut si erreur
        setDistricts([
          { id: 'default-1', nomDistrict: 'Antananarivo' },
          { id: 'default-2', nomDistrict: 'Fianarantsoa' },
          { id: 'default-3', nomDistrict: 'Toamasina' },
          { id: 'default-4', nomDistrict: 'Mahajanga' },
          { id: 'default-5', nomDistrict: 'Toliary' },
          { id: 'default-6', nomDistrict: 'Antsiranana' }
        ]);
      } finally {
        setIsLoadingDistricts(false);
      }
    };

    fetchDistricts();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!formData.nomComplet.trim()) {
      toast.error('Le nom complet est obligatoire');
      return false;
    }
    
    if (!formData.email.trim()) {
      toast.error('L\'email est obligatoire');
      return false;
    }
    
    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Format d\'email invalide');
      return false;
    }
    
    if (formData.motDePasse.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return false;
    }
    
    // Validation complexité mot de passe
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(formData.motDePasse)) {
      toast.error('Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre');
      return false;
    }
    
    if (formData.motDePasse !== formData.confirmerMotDePasse) {
      toast.error('Les mots de passe ne correspondent pas');
      return false;
    }
    
    if (!formData.districtId) {
      toast.error('Veuillez sélectionner un district');
      return false;
    }
    
    if (!formData.nomCommune.trim()) {
      toast.error('Le nom de la commune est obligatoire');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await axios.post('/api/auth/register/user', {
        nomComplet: formData.nomComplet,
        email: formData.email,
        telephone: formData.telephone,
        motDePasse: formData.motDePasse,
        districtId: formData.districtId,
        nomCommune: formData.nomCommune
      });

      toast.success(response.data.message);
      navigate('/login', { 
        state: { 
          message: 'Inscription réussie ! Votre compte sera activé après validation par l\'administrateur.' 
        }
      });
    } catch (error) {
      console.error('Erreur inscription:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Inscription Commune</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Créez un compte pour votre commune
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="nomComplet" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nom Complet *
            </label>
            <div className="relative">
              <input
                type="text"
                id="nomComplet"
                name="nomComplet"
                value={formData.nomComplet}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pl-10"
                placeholder="Entrez votre nom complet"
                required
              />
              <User className="absolute left-3 top-3 text-gray-400" size={18} />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Adresse Email *
            </label>
            <div className="relative">
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pl-10"
                placeholder="Entrez votre email"
                required
              />
              <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
            </div>
          </div>

          <div>
            <label htmlFor="telephone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Téléphone
            </label>
            <div className="relative">
              <input
                type="tel"
                id="telephone"
                name="telephone"
                value={formData.telephone}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pl-10"
                placeholder="Numéro de téléphone (optionnel)"
              />
              <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
            </div>
          </div>

          <div>
            <label htmlFor="motDePasse" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Mot de Passe *
            </label>
            <div className="relative">
              <input
                type="password"
                id="motDePasse"
                name="motDePasse"
                value={formData.motDePasse}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pl-10"
                placeholder="Minimum 8 caractères"
                required
              />
              <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Au moins 8 caractères avec majuscule, minuscule et chiffre
            </p>
          </div>

          <div>
            <label htmlFor="confirmerMotDePasse" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Confirmer le Mot de Passe *
            </label>
            <div className="relative">
              <input
                type="password"
                id="confirmerMotDePasse"
                name="confirmerMotDePasse"
                value={formData.confirmerMotDePasse}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pl-10"
                placeholder="Confirmez votre mot de passe"
                required
              />
              <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
            </div>
          </div>

          <div>
            <label htmlFor="districtId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              District *
            </label>
            <div className="relative">
              {isLoadingDistricts ? (
                <div className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg">
                  <LoadingSkeleton count={1} className="h-4" />
                </div>
              ) : (
                <select
                  id="districtId"
                  name="districtId"
                  value={formData.districtId}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pl-10"
                  required
                >
                  <option value="">Sélectionnez un district</option>
                  {districts.map((district) => (
                    <option key={district.id} value={district.id}>
                      {district.nomDistrict}
                    </option>
                  ))}
                </select>
              )}
              <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
            </div>
          </div>

          <div>
            <label htmlFor="nomCommune" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nom de la Commune *
            </label>
            <div className="relative">
              <input
                type="text"
                id="nomCommune"
                name="nomCommune"
                value={formData.nomCommune}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white pl-10"
                placeholder="Entrez le nom de votre commune"
                required
              />
              <Home className="absolute left-3 top-3 text-gray-400" size={18} />
            </div>
          </div>

          <div className="bg-yellow-50 dark:bg-yellow-900 p-3 rounded-lg">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              <strong>Important:</strong> Votre compte sera en attente d'approbation par l'administrateur de l'Hôtel des Finances. Vous recevrez un email de confirmation une fois validé.
            </p>
          </div>

          <Button
            type="submit"
            disabled={isLoading || isLoadingDistricts}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
            loading={isLoading}
          >
            {isLoading ? 'Inscription en cours...' : "S'inscrire"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Vous êtes administrateur ?{' '}
            <Link
              to="/register-admin"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium"
            >
              Inscrivez-vous ici
            </Link>
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Vous avez déjà un compte ?{' '}
            <Link
              to="/login"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium"
            >
              Connectez-vous
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
export default Register;
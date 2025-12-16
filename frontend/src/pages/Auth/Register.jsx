// pages/Auth/Register.jsx - DESIGN EN GRILLE
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Phone, Home, MapPin, Eye, EyeOff, Building2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-toastify';
import Button from '../../components/UI/Button';

const Register = () => {
  const [formData, setFormData] = useState({
    nomComplet: '',
    email: '',
    telephone: '',
    motDePasse: '',
    confirmerMotDePasse: '',
    districtId: '',
    communeId: '', // ← ID au lieu du nom
  });

  const [districts, setDistricts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDistricts, setIsLoadingDistricts] = useState(true);
  const [communes, setCommunes] = useState([]);
  const [isLoadingCommunes, setIsLoadingCommunes] = useState(false);



  const [showPassword, setShowPassword] = useState({
    motDePasse: false,
    confirmer: false
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        setIsLoadingDistricts(true);
        const response = await axios.get('/api/districts/public');
        setDistricts(response.data);
      } catch (error) {
        console.error('Erreur récupération districts:', error);
        toast.error('Erreur lors de la récupération des districts.');

      } finally {
        setIsLoadingDistricts(false);
      }
    };

    fetchDistricts();
  }, []);


  // Fonction pour charger les communes disponibles d'un district
  const fetchCommunesByDistrict = async (districtId) => {
    if (!districtId) {
      setCommunes([]);
      return;
    }

    try {
      setIsLoadingCommunes(true);
      const response = await axios.get(`/api/communes/available/district/${districtId}`);
      setCommunes(response.data);

      if (response.data.length === 0) {
        toast.info('Aucune commune disponible dans ce district');
      }
    } catch (error) {
      console.error('Erreur récupération communes:', error);
      toast.error('Erreur lors de la récupération des communes.');
      setCommunes([]);
    } finally {
      setIsLoadingCommunes(false);
    }
  };


  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'districtId') {
      setFormData({
        ...formData,
        districtId: value,
        communeId: ''
      });
      fetchCommunesByDistrict(value);
    } else {
      setFormData({ ...formData, [name]: value });
    }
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

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Format d\'email invalide');
      return false;
    }

    if (formData.motDePasse.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return false;
    }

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

    if (!formData.communeId) {
      toast.error('Veuillez sélectionner une commune');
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
        communeId: formData.communeId  // ← CHANGEZ nomCommune en communeId
      });

      toast.success(response.data.message);

      // NOUVEAU CODE :
      navigate('/activate-account', {
        state: {
          email: formData.email,
          fromRegister: true
        }
      });


    } catch (error) {
      console.error('Erreur inscription:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;

    if (strength <= 2) return { level: 'Faible', color: 'bg-red-500', width: '33%' };
    if (strength <= 3) return { level: 'Moyen', color: 'bg-yellow-500', width: '66%' };
    return { level: 'Fort', color: 'bg-green-500', width: '100%' };
  };

  const passwordStrength = formData.motDePasse ? getPasswordStrength(formData.motDePasse) : null;

  // Animation variants
  const imageVariants = {
    initial: { scale: 1.2, opacity: 0, y: 50 },
    animate: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: "easeOut" }
    }
  };

  const leftContainerVariants = {
    initial: { x: -100, opacity: 0 },
    animate: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-7xl flex rounded-3xl overflow-hidden bg-white">

        {/* SECTION GAUCHE - IMAGE */}
        <motion.div
          className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 flex-col justify-between p-10 relative overflow-hidden"
          variants={leftContainerVariants}
          initial="initial"
          animate="animate"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}></div>
          </div>

          <div className="relative z-10">
            {/* REMPLACER la div d'image (lignes 221-236) par : */}
            <motion.div
              className="h-[340px] overflow-hidden rounded-3xl shadow-2xl mb-5 bg-white/10 backdrop-blur-sm relative"
              variants={imageVariants}
              initial="initial"
              animate="animate"
              whileHover={{ scale: 1.05, y: -10, rotateY: 5 }}
              transition={{ duration: 0.4 }}
            >
              <div className="w-full h-full flex items-center justify-center">
                <img
                  src="/imagecommune.jpg"
                  alt="Commune"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 flex items-center justify-center"><span class="text-9xl">🏢</span></div>';
                  }}
                />
              </div>

             

              {/* Badge nombre de communes */}
              <motion.div
                className="absolute bottom-2 left-[240px] bg-gradient-to-r from-blue-300 to-indigo-600 text-white px-4 rounded-2xl shadow-2xl"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.6 }}
                whileHover={{ scale: 1.05 }}
              >
                <p className="font-bold text-lg">30+ Communes</p>
                <p className="text-xs text-blue-100">Déjà inscrites</p>
              </motion.div>
            </motion.div>


            {/* REMPLACER la section d'infos (lignes 238-258) par : */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <div className="flex items-center space-x-4 mb-4">
                <motion.div
                  className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-2xl"
                  initial={{ rotate: -180, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.8, type: "spring" }}
                  whileHover={{ rotate: 360, scale: 1.15 }}
                >
                  <span className="text-xl">🏛️</span>
                </motion.div>
                <div>
                  <div className="text-2xl font-bold text-white">Budget Programme</div>
                  <p className="text-blue-100 text-sm font-medium">Collectivités Territoriales</p>
                </div>
              </div>

              <motion.h1
                className="text-md font-extrabold text-white mb-2 leading-tight"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                Inscription Commune
              </motion.h1>

              <motion.p
                className="text-blue-100 text-md leading-relaxed mb-2"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9, duration: 0.8 }}
              >
                Rejoignez la plateforme de gestion budgétaire des collectivités territoriales Décentraliser.
                Créez vos programmes, gérez vos budgets et suivez vos validations en temps réel.
              </motion.p>

              {/* Avantages avec icônes animées */}
              <div className="space-y-2">
                {[
                  { icon: '✅', text: 'Création de programmes budgétaires', color: 'from-green-400 to-emerald-500' },
                  { icon: '📊', text: 'Tableaux de bord interactifs', color: 'from-blue-400 to-cyan-500' },
                  { icon: '🔒', text: 'Validation administrative sécurisée', color: 'from-purple-400 to-pink-500' },
                  { icon: '📈', text: 'Rapports et statistiques détaillés', color: 'from-orange-400 to-red-500' }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-3 text-white bg-white/10 backdrop-blur-sm rounded-2xl p-2 border border-white/20"
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.1 + index * 0.15, duration: 0.6 }}
                    whileHover={{
                      x: 10,
                      backgroundColor: "rgba(255, 255, 255, 0.15)",
                      borderColor: "rgba(255, 255, 255, 0.4)"
                    }}
                  >
                    <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl shadow-lg`}>
                      {item.icon}
                    </div>
                    <span className="font-medium text-md">{item.text}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div
            className="flex items-center mt-4 justify-center space-x-3 relative z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <div className="w-3 h-3 rounded-full bg-white" />
            <div className="w-3 h-3 rounded-full bg-white/50" />
          </motion.div>
        </motion.div>

        {/* SECTION DROITE - FORMULAIRE */}
        <div className="w-full lg:w-3/5 p-8 lg:p-12 max-h-screen overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto"
          >
            {/* Logo mobile */}
            <div className="lg:hidden flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-3xl">🏛️</span>
              </div>
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-3 text-center lg:text-left">
              Créer un compte
            </h2>
            <p className="text-gray-600 mb-8 text-center lg:text-left">
              Inscription pour les collectivités territoriales
            </p>

            <form onSubmit={handleSubmit}>
              {/* GRILLE 2 COLONNES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Nom Complet */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nom Complet *
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      name="nomComplet"
                      value={formData.nomComplet}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all"
                      placeholder="Votre nom"
                      required
                    />
                  </div>
                </motion.div>

                {/* Email */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                >
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all"
                      placeholder="email@commune.mg"
                      required
                    />
                  </div>
                </motion.div>

                {/* Téléphone */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Téléphone
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="tel"
                      name="telephone"
                      value={formData.telephone}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all"
                      placeholder="+261 34 00 000 00"
                    />
                  </div>
                </motion.div>

                {/* District */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 }}
                >
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    District *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" size={18} />

                    <select
                      name="districtId"
                      value={formData.districtId}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none 
                        cursor-pointer focus:border-blue-500 transition-all appearance-none text-black bg-white"
                      required
                    >
                      <option value="">Sélectionnez un district</option>
                      {districts.map((district) => (
                        <option key={district.id} value={district.id}>
                          {district.nomDistrict}
                        </option>
                      ))}
                    </select>
                  </div>
                </motion.div>

                {/* Commune */}
                <motion.div
                  className="md:col-span-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Commune *
                  </label>
                  <div className="relative">
                    <Home className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10" size={18} />

                    <select
                      name="communeId"
                      value={formData.communeId}
                      onChange={handleChange}
                      disabled={!formData.districtId || isLoadingCommunes}
                      className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none 
        cursor-pointer focus:border-blue-500 transition-all appearance-none text-black bg-white
        disabled:bg-gray-100 disabled:cursor-not-allowed"
                      required
                    >
                      <option value="">
                        {!formData.districtId
                          ? 'Sélectionnez d\'abord un district'
                          : isLoadingCommunes
                            ? 'Chargement...'
                            : communes.length === 0
                              ? 'Aucune commune disponible'
                              : 'Sélectionnez une commune'}
                      </option>
                      {communes.map((commune) => (
                        <option key={commune.id} value={commune.id}>
                          {commune.nomCommune}
                        </option>
                      ))}
                    </select>
                  </div>

                  {formData.districtId && communes.length === 0 && !isLoadingCommunes && (
                    <p className="mt-2 text-xs text-orange-600 flex items-center gap-1">
                      <AlertCircle size={14} />
                      Toutes les communes de ce district ont déjà un compte
                    </p>
                  )}
                </motion.div>

                {/* Mot de Passe */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.45 }}
                >
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Mot de Passe *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type={showPassword.motDePasse ? 'text' : 'password'}
                      name="motDePasse"
                      value={formData.motDePasse}
                      onChange={handleChange}
                      className="w-full pl-11 pr-14 py-3 border-2 border-gray-200 rounded-xl text-black focus:outline-none focus:border-blue-500 transition-all"
                      placeholder="Min. 8 caractères"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => ({ ...prev, motDePasse: !prev.motDePasse }))}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword.motDePasse ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>

                  {formData.motDePasse && passwordStrength && (
                    <motion.div
                      className="mt-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600">Force</span>
                        <span className={`font-semibold ${passwordStrength.level === 'Fort' ? 'text-green-600' :
                          passwordStrength.level === 'Moyen' ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                          {passwordStrength.level}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <motion.div
                          className={`h-1.5 rounded-full transition-all ${passwordStrength.color}`}
                          initial={{ width: 0 }}
                          animate={{ width: passwordStrength.width }}
                        />
                      </div>
                    </motion.div>
                  )}
                </motion.div>

                {/* Confirmer Mot de Passe */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Confirmer *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type={showPassword.confirmer ? 'text' : 'password'}
                      name="confirmerMotDePasse"
                      value={formData.confirmerMotDePasse}
                      onChange={handleChange}
                      className={`w-full pl-11 pr-14 py-3 text-black border-2 rounded-xl focus:outline-none transition-all ${formData.confirmerMotDePasse && formData.motDePasse !== formData.confirmerMotDePasse
                        ? 'border-red-500' : 'border-gray-200 focus:border-blue-500'
                        }`}
                      placeholder="Confirmez"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => ({ ...prev, confirmer: !prev.confirmer }))}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword.confirmer ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {formData.confirmerMotDePasse && formData.motDePasse !== formData.confirmerMotDePasse && (
                    <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle size={14} />
                      Non concordant , Les mots de passe ne correspondent pas
                    </p>
                  )}
                </motion.div>
              </div>

              {/* Note Importante */}
              <motion.div
                className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 }}
              >
                <p className="text-sm text-yellow-800 flex items-start gap-2">
                  <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Important:</strong> Votre compte sera validé par l'administrateur. Vous recevrez un email de confirmation.
                  </span>
                </p>
              </motion.div>

              {/* Bouton Submit */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <motion.div
                  whileHover={{ scale: isLoading ? 1 : 1.02 }}
                  whileTap={{ scale: isLoading ? 1 : 0.98 }}
                >
                  <Button
                    type="submit"
                    disabled={isLoading || isLoadingDistricts}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-4 text-lg font-bold rounded-xl shadow-lg disabled:opacity-70"
                    loading={isLoading}
                  >
                    {isLoading ? 'Inscription en cours...' : "S'inscrire"}
                  </Button>
                </motion.div>
              </motion.div>
            </form>

            {/* Liens */}
            <motion.div
              className="mt-8 text-center space-y-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <p className="text-sm text-gray-600">
                Vous êtes administrateur ?{' '}
                <Link
                  to="/register-admin"
                  className="font-bold text-indigo-600 hover:text-indigo-700"
                >
                  Inscrivez-vous ici
                </Link>
              </p>
              <p className="text-sm text-gray-600">
                Déjà un compte ?{' '}
                <Link
                  to="/login"
                  className="font-bold text-blue-600 hover:text-blue-700"
                >
                  Connectez-vous
                </Link>
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
export default Register;
// src/pages/LandingPage.jsx - VERSION CORRIGÉE
import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  Building2, Shield, BarChart2, Users, FileText, CheckCircle, ArrowRight, TrendingUp, Lock,
  User
} from 'lucide-react';
// ✅ AJOUTER CES IMPORTS EN HAUT DU FICHIER
import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

// Composant d'animation (de votre code ENI)
const AnimatedElement = ({ children, className = "", delay = 0, type = "default" }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.3 });

  const variants = {
    default: {
      hidden: { opacity: 0, y: 50 },
      visible: { opacity: 1, y: 0 }
    },
    scale: {
      hidden: { opacity: 0, scale: 0.8 },
      visible: { opacity: 1, scale: 1 }
    },
    slideRight: {
      hidden: { opacity: 0, x: -50 },
      visible: { opacity: 1, x: 0 }
    },
    slideLeft: {
      hidden: { opacity: 0, x: 50 },
      visible: { opacity: 1, x: 0 }
    }
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants[type]}
      transition={{ duration: 0.5, delay }}
    >
      {children}
    </motion.div>
  );
};

const LandingPage = () => {
  // ✅ AJOUTER CES LIGNES AU DÉBUT DU COMPOSANT
  const { user, isLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // ✅ REDIRIGER SI DÉJÀ CONNECTÉ
  useEffect(() => {
    if (!isLoading && user) {
      console.log('✅ Utilisateur déjà connecté, redirection...');
      const path = user.role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard';
      navigate(path, { replace: true });
    }
  }, [user, isLoading, navigate]);

  // ✅ CORRECTION : Afficher le spinner PENDANT la vérification ET la redirection
  if (isLoading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-700 font-semibold text-lg">
            {isLoading ? 'Vérification...' : 'Redirection...'}
          </p>
        </div>
      </div>
    );
  }

  const features = [
    {
      icon: Building2,
      title: 'Pour les Communes',
      description: 'Créez et gérez vos programmes budgétaires (Administration, Développement, Santé)',
      color: 'bg-blue-500'
    },
    {
      icon: Shield,
      title: 'Validation Administrative',
      description: 'Processus de validation structuré par l\'Hôtel des Finances',
      color: 'bg-indigo-500'
    },
    {
      icon: BarChart2,
      title: 'Tableaux de Bord',
      description: 'Visualisez vos données avec des graphiques détaillés',
      color: 'bg-purple-500'
    },
    {
      icon: Users,
      title: 'Multi-utilisateurs',
      description: 'Gestion des rôles : communes créent, administration supervise',
      color: 'bg-pink-500'
    },
    {
      icon: FileText,
      title: 'Rapports Complets',
      description: 'Générez des rapports détaillés automatiquement',
      color: 'bg-cyan-500'
    },
    {
      icon: Lock,
      title: 'Sécurisé',
      description: 'Données protégées et confidentielles',
      color: 'bg-green-500'
    }
  ];

  const stats = [
    { value: '150+', label: 'Collectivités', icon: Building2 },
    { value: '500+', label: 'Programmes', icon: FileText },
    { value: '98%', label: 'Satisfaction', icon: TrendingUp },
    { value: '24/7', label: 'Support', icon: CheckCircle }
  ];

  const footerSections = [
    {
      title: 'Navigation',
      links: [
        { text: 'Accueil', href: '/' },
        { text: 'Connexion', href: '/login' },
        { text: 'Inscription', href: '/register' }
      ]
    },
    {
      title: 'Support',
      links: [
        { text: 'Aide', href: '/aide' },
        { text: 'Contact', href: '/contact' },
        { text: 'FAQ', href: '/faq' }
      ]
    },
    {
      title: 'Légal',
      links: [
        { text: 'Conditions', href: '/conditions' },
        { text: 'Confidentialité', href: '/confidentialite' }
      ]
    }
  ];

  // Composant de compteur animé (à ajouter AVANT le composant LandingPage)
  const AnimatedCounter = ({ end, duration = 2, suffix = "" }) => {
    const [count, setCount] = React.useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.5 });

    useEffect(() => {
      if (!isInView) return;

      let startTime;
      const endValue = typeof end === 'string' ? parseInt(end) : end;

      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);

        setCount(Math.floor(progress * endValue));

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setCount(end);
        }
      };

      requestAnimationFrame(animate);
    }, [isInView, end, duration]);

    return <span ref={ref}>{count}{suffix}</span>;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation - AVEC VOS VRAIS LIENS */}
      <nav className="w-full h-20 bg-gradient-to-r from-blue-600 to-indigo-700 shadow-lg sticky top-0 z-50">
        <AnimatedElement type="slideRight">
          <div className="w-full px-4 sm:px-6 lg:px-12">
            <div className="flex justify-between items-center h-20">
              <Link to="/" className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Building2 className="text-blue-600" size={28} />
                </div>
                <div>
                  <span className="text-2xl font-bold text-white">Budget Programme</span>
                  <p className="text-xs text-blue-100">Collectivités Territoriales</p>
                </div>
              </Link>

              <AnimatedElement type="slideLeft" delay={0.2}>
                <div className="flex items-center space-x-4">
                  <Link
                    to="/login"
                    className="px-6 py-2 font-semibold text-white hover:text-blue-100 transition-colors"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/register"
                    className="px-6 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-all transform hover:scale-105 shadow-md"
                  >
                    Inscription
                  </Link>
                </div>
              </AnimatedElement>
            </div>
          </div>
        </AnimatedElement>
      </nav>

      {/* Hero Section Amélioré */}
      <section className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 py-24 px-6 relative overflow-hidden">
        {/* Éléments décoratifs de fond */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500 rounded-full blur-3xl"></div>
        </div>

        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Colonne GAUCHE - Texte */}
            <div>
              {/* Badge avec bordure */}
              <AnimatedElement type="slideRight">
                <div className="inline-flex items-center -mt-[45px] gap-3 px-4 py-1 bg-white border-4 border-blue-500 rounded-full shadow-xl mb-8">
                  <span className="text-2xl">✨</span>
                  <span className="text-blue-700 font-bold text-lg">Solution Officielle Gouvernementale</span>
                </div>
              </AnimatedElement>

              {/* Titre amélioré */}
              <AnimatedElement type="slideRight" delay={0.1}>
                <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900 leading-tight mb-8">
                  Plateforme de Gestion{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
                    Budgétaire
                  </span>{' '}
                  des Collectivités
                </h1>
              </AnimatedElement>

              {/* Description détaillée */}
              <AnimatedElement delay={0.2}>
                <p className="text-2xl text-gray-700 mb-6 leading-relaxed">
                  Solution centralisée pour la gestion des budgets primitifs des collectivités territoriales de Madagascar.
                </p>
                <p className="text-xl text-gray-600 mb-10 leading-relaxed">
                  <strong className="text-blue-600">Pilotage efficace</strong>, conformité réglementaire et transparence financière garanties.
                  Créez vos programmes (Administration, Développement, Santé), gérez vos actions et activités,
                  avec validation de l'Hôtel des Finances.
                </p>
              </AnimatedElement>

              {/* Boutons CTA */}
              <AnimatedElement delay={0.3}>
                <div className="flex flex-col sm:flex-row gap-6 mb-12">
                  <Link to="/register">
                    <motion.button
                      className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium text-xl shadow-2xl flex items-center justify-center gap-3"
                      whileHover={{ scale: 1.08, boxShadow: "0 25px 50px rgba(59, 130, 246, 0.5)" }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Building2 size={20} />
                      Inscription Commune
                      <ArrowRight size={18} />
                    </motion.button>
                  </Link>

                  <Link to="/register-admin">
                    <motion.button
                      className="px-8 py-2 bg-white border-4 border-indigo-600 text-indigo-600 rounded-xl font-medium text-xl shadow-2xl flex items-center justify-center gap-3"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Shield size={24} />
                      Espace Administrateur
                    </motion.button>
                  </Link>
                </div>
              </AnimatedElement>

              {/* Images circulaires REMPLACÉES par vos vraies images */}
              <AnimatedElement className="flex items-center gap-6" delay={0.4}>
                <div className="flex -space-x-4">
                  {[1, 2, 3, 4].map((num, i) => (
                    <motion.div
                      key={num}
                      className="w-14 h-14 rounded-full border-4 border-white shadow-2xl overflow-hidden"
                      whileHover={{ scale: 1.3, zIndex: 10 }}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.6 + i * 0.15 }}
                    >
                      <img
                        src={`/image${num}.jpg`}
                        alt={`Utilisateur ${num}`}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  ))}
                  <motion.div
                    className="w-14 h-14 rounded-full border-4 border-white bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-sm font-bold shadow-2xl"
                    whileHover={{ scale: 1.3 }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1.2 }}
                  >
                    +150
                  </motion.div>
                </div>
                <p className="text-gray-800 font-bold text-lg">
                  Utilisé par <span className="text-blue-600 text-2xl">150+ collectivités</span>
                </p>
              </AnimatedElement>
            </div>

            {/* Colonne DROITE - Grille d'images améliorée */}
            <div className="grid grid-cols-2 gap-6">
              {[5, 6, 7, 8].map((num, idx) => (
                <AnimatedElement key={num} type="scale" delay={0.5 + idx * 0.2}>
                  <motion.div
                    className="h-64 rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
                    whileHover={{ scale: 1.08, rotate: idx % 2 === 0 ? 2 : -2 }}
                  >
                    <img
                      src={`/image${num}.jpg`}
                      alt={`Fonctionnalité ${num}`}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </AnimatedElement>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* Stats Section avec compteurs animés */}
      <section className="w-full bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-800 py-8">
        <div className="w-full px-6 lg:px-12 xl:px-16">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { value: 150, label: 'Collectivités', icon: Building2, suffix: '+' },
              { value: 180, label: 'Programmes', icon: FileText, suffix: '+' },
              { value: 98, label: 'Satisfaction', icon: TrendingUp, suffix: '%' },
              { value: 500, label: 'Utilisateurs', icon: Users, suffix: '+' },
              { value: 147, label: 'Support', icon: CheckCircle, suffix: '' }
            ].map((stat, index) => (
              <AnimatedElement key={index} type="scale" delay={0.1 * index}>
                <motion.div
                  className="text-center"
                  whileHover={{ scale: 1.15, y: -10 }}
                >
                  <stat.icon className="w-16 h-16 text-white mx-auto mb-6" />
                  <div className="text-6xl font-extrabold text-white mb-3">
                    <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-blue-100 text-xl font-semibold">{stat.label}</p>
                </motion.div>
              </AnimatedElement>
            ))}
          </div>
        </div>
      </section>

      {/* Section Fonctionnalités Détaillées avec images */}
      <section className="py-24 px-6 bg-white">
        <div className="w-full px-6 lg:px-12 xl:px-20">
          <AnimatedElement className="text-center mb-20">
            <h2 className="text-5xl font-extrabold text-gray-900 mb-6">
              Fonctionnalités Complètes pour votre Collectivité
            </h2>
            <p className="text-2xl text-gray-600">
              Tous les outils nécessaires pour une gestion budgétaire moderne et transparente
            </p>
          </AnimatedElement>

          {/* Fonctionnalité 1 - Gestion Complète */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-16">
            <AnimatedElement type="slideRight">
              <div>
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-blue-100 rounded-full mb-6">
                  <Building2 className="text-blue-600" size={28} />
                  <span className="text-blue-700 font-bold text-lg">Gestion Complète</span>
                </div>
                <h3 className="text-4xl font-bold text-gray-900 mb-8">
                  Plateforme unifiée pour toutes vos collectivités territoriales
                </h3>
                <p className="text-xl text-gray-600 mb-6">
                  Gérez l'ensemble de vos districts et communes depuis une interface centrale.
                  Création de programmes budgétaires (Administration, Développement, Santé),
                  organisation en actions et activités avec suivi détaillé.
                </p>
                <ul className="space-y-4">
                  {[
                    'Gestion multi-districts et multi-communes',
                    'Création de programmes budgétaires structurés',
                    'Organisation hiérarchique : Programmes → Actions → Activités',
                    'Réalisation de programme effectuer par Commune',
                    'Tableaux de bord personnalisés par collectivité'
                  ].map((item, i) => (
                    <motion.li
                      key={i}
                      className="flex items-start gap-4"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={24} />
                      <span className="text-gray-700 text-lg">{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </AnimatedElement>

            <AnimatedElement type="slideLeft">
              <motion.div
                className="rounded-3xl overflow-hidden shadow-2xl border-8 border-blue-100 h-[450px]"
                whileHover={{ scale: 1.05 }}
              >
                <img
                  src="/image9.jpg"
                  alt="Gestion complète"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </AnimatedElement>
          </div>

          {/* Fonctionnalité 2 - Programmes Budgétaires (inversé) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
            <AnimatedElement type="slideRight" className="order-2 lg:order-1">
              <motion.div
                className="rounded-3xl overflow-hidden shadow-2xl border-8 border-indigo-100 w-full h-[500px]"
                whileHover={{ scale: 1.05 }}
              >
                <img
                  src="/image10.jpg"
                  alt="Programmes budgétaires"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </AnimatedElement>

            <AnimatedElement type="slideLeft" className="order-1 lg:order-2">
              <div>
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-indigo-100 rounded-full mb-6">
                  <FileText className="text-indigo-600" size={28} />
                  <span className="text-indigo-700 font-bold text-lg">Programmes Budgétaires</span>
                </div>
                <h3 className="text-4xl font-bold text-gray-900 mb-6">
                  Création et suivi des programmes ADMINISTRATION, DÉVELOPPEMENT et SANTÉ
                </h3>
                <p className="text-xl text-gray-600 mb-6">
                  Structurez votre budget en programmes conformes aux normes gouvernementales.
                  Chaque programme contient des actions détaillées, elles-mêmes composées d'activités
                  avec leurs comptes budgétaires.
                </p>
                <ul className="space-y-4">
                  {[
                    'Programme ADMINISTRATION (11) - Gestion courante',
                    'Programme DÉVELOPPEMENT (13) - Investissements',
                    'Programme SANTÉ (14) - Services de santé publique',
                    'Validation administrative par l\'Hôtel des Finances'
                  ].map((item, i) => (
                    <motion.li
                      key={i}
                      className="flex items-start gap-4"
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={24} />
                      <span className="text-gray-700 text-lg">{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </AnimatedElement>
          </div>

          {/* Fonctionnalité 3 - Tableaux de Bord */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <AnimatedElement type="slideRight">
              <div>
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-purple-100 rounded-full mb-6">
                  <BarChart2 className="text-purple-600" size={28} />
                  <span className="text-purple-700 font-bold text-lg">Tableaux de Bord</span>
                </div>
                <h3 className="text-4xl font-bold text-gray-900 mb-6">
                  Visualisation en temps réel des données financières
                </h3>
                <p className="text-xl text-gray-600 mb-6">
                  Accédez à des graphiques interactifs et des indicateurs clés de performance.
                  Suivez l'état d'avancement des programmes, les dépenses par catégorie,
                  et les taux de validation administrative.
                </p>
                <ul className="space-y-4">
                  {[
                    'Graphiques circulaires pour les programmes approuvés/rejetés',
                    'Suivi des indicateurs clés par district , rapports automatisés et exportables',
                    'Nombre total District et Commune',
                    'Affichage de la différence entre Recette et Dépense',
                    'Vue des dépenses et recettes par les sections Fonctionnement et Investissement',
                    'Vue consolidée multi-communes'
                  ].map((item, i) => (
                    <motion.li
                      key={i}
                      className="flex items-start gap-4"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={24} />
                      <span className="text-gray-700 text-lg">{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </AnimatedElement>

            <AnimatedElement type="slideLeft">
              <motion.div
                className="rounded-3xl overflow-hidden shadow-2xl border-8 border-purple-100 h-[400px]"
                whileHover={{ scale: 1.05 }}
              >
                <img
                  src="/image11.jpg"
                  alt="Tableaux de bord"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </AnimatedElement>
          </div>
        </div>
      </section>



      {/* Features Section AMÉLIORÉE */}
      <section className="py-2 px-4 bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 relative overflow-hidden">
        {/* Éléments décoratifs */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500 rounded-full blur-3xl"></div>
        </div>

        <div className="w-full px-6 lg:px-12 xl:px-20 relative z-10">
          <AnimatedElement className="text-center mb-20">
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-blue-100 rounded-full mb-6">
              <Shield className="text-blue-600" size={28} />
              <span className="text-blue-700 font-bold text-lg">Avantages Exclusifs</span>
            </div>
            <h2 className="text-5xl lg:text-5xl font-extrabold text-gray-900 mb-6">
              Pourquoi choisir notre plateforme ?
            </h2>
            <p className="text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              Une solution complète développée spécifiquement pour les collectivités territoriales de Madagascar,
              en collaboration avec l'Hôtel des Finances
            </p>
          </AnimatedElement>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {/* CARTE 1 - Pour les Communes */}
            <AnimatedElement type="scale" delay={0}>
              <motion.div
                className="bg-white rounded-3xl p-10 shadow-xl border-2 border-blue-100 h-full relative overflow-hidden group"
                whileHover={{
                  y: -15,
                  boxShadow: "0 30px 60px rgba(59, 130, 246, 0.3)",
                  borderColor: "#3b82f6"
                }}
              >
                {/* Badge numéro */}
                <div className="absolute top-6 right-6 w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  01
                </div>

                {/* Effet de fond animé */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <motion.div
                  className="bg-gradient-to-br from-blue-500 to-indigo-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 relative z-10 shadow-xl"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Building2 className="text-white" size={40} />
                </motion.div>

                <h3 className="text-3xl font-bold text-gray-900 mb-4 relative z-10">
                  Pour les Communes
                </h3>

                <p className="text-gray-600 text-lg mb-6 leading-relaxed relative z-10">
                  Interface intuitive permettant aux communes de créer et gérer leurs programmes
                  budgétaires (Administration, Développement, Santé) en toute autonomie.
                </p>

                <div className="space-y-4 relative z-10">
                  <h4 className="font-bold text-blue-600 text-lg mb-3">Fonctionnalités clés :</h4>
                  {[
                    'Création de programmes conformes aux normes',
                    'Gestion des actions et activités détaillées',
                    'Suivi en temps réel de l\'état de validation',
                    'Génération automatique de rapports',
                    'Tableaux de bord personnalisés'
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      className="flex items-start gap-3"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={20} />
                      <span className="text-gray-700">{item}</span>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  className="mt-8 pt-6 border-t border-gray-200 relative z-10"
                  whileHover={{ x: 5 }}
                >
                  <div className="flex items-center gap-2 text-blue-600 font-bold cursor-pointer">
                    <span>En savoir plus</span>
                    <ArrowRight size={20} />
                  </div>
                </motion.div>
              </motion.div>
            </AnimatedElement>

            {/* CARTE 2 - Validation Administrative */}
            <AnimatedElement type="scale" delay={0.1}>
              <motion.div
                className="bg-white rounded-3xl p-10 shadow-xl border-2 border-indigo-100 h-full relative overflow-hidden group"
                whileHover={{
                  y: -15,
                  boxShadow: "0 30px 60px rgba(99, 102, 241, 0.3)",
                  borderColor: "#6366f1"
                }}
              >
                <div className="absolute top-6 right-6 w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  02
                </div>

                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <motion.div
                  className="bg-gradient-to-br from-indigo-500 to-purple-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 relative z-10 shadow-xl"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Shield className="text-white" size={40} />
                </motion.div>

                <h3 className="text-3xl font-bold text-gray-900 mb-4 relative z-10">
                  Validation Administrative
                </h3>

                <p className="text-gray-600 text-lg mb-6 leading-relaxed relative z-10">
                  Processus de validation structuré et transparent par l'Hôtel des Finances.
                  Garantit la conformité réglementaire et la rigueur budgétaire.
                </p>

                <div className="space-y-4 relative z-10">
                  <h4 className="font-bold text-indigo-600 text-lg mb-3">Workflow optimisé :</h4>
                  {[
                    'Soumission électronique des programmes',
                    'Traçabilité complète des validations',
                    'Notifications en temps réel des décisions',
                    'Historique des modifications et rejets',
                    'Commentaires détaillés des validateurs'
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      className="flex items-start gap-3"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={20} />
                      <span className="text-gray-700">{item}</span>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  className="mt-8 pt-6 border-t border-gray-200 relative z-10"
                  whileHover={{ x: 5 }}
                >
                  <div className="flex items-center gap-2 text-indigo-600 font-bold cursor-pointer">
                    <span>Découvrir le processus</span>
                    <ArrowRight size={20} />
                  </div>
                </motion.div>
              </motion.div>
            </AnimatedElement>

            {/* CARTE 3 - Tableaux de Bord */}
            <AnimatedElement type="scale" delay={0.2}>
              <motion.div
                className="bg-white rounded-3xl p-10 shadow-xl border-2 border-purple-100 h-full relative overflow-hidden group"
                whileHover={{
                  y: -15,
                  boxShadow: "0 30px 60px rgba(147, 51, 234, 0.3)",
                  borderColor: "#9333ea"
                }}
              >
                <div className="absolute top-6 right-6 w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  03
                </div>

                <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-pink-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <motion.div
                  className="bg-gradient-to-br from-purple-500 to-pink-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 relative z-10 shadow-xl"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <BarChart2 className="text-white" size={40} />
                </motion.div>

                <h3 className="text-3xl font-bold text-gray-900 mb-4 relative z-10">
                  Tableaux de Bord Avancés
                </h3>

                <p className="text-gray-600 text-lg mb-6 leading-relaxed relative z-10">
                  Visualisez toutes vos données budgétaires avec des graphiques interactifs
                  et des indicateurs de performance en temps réel.
                </p>

                <div className="space-y-4 relative z-10">
                  <h4 className="font-bold text-purple-600 text-lg mb-3">Analyses puissantes :</h4>
                  {[
                    'Graphiques circulaires par programme',
                    'Évolution temporelle des budgets',
                    'Comparaison recettes vs dépenses',
                    'KPIs par district et commune',
                    'Exports Excel et PDF automatiques'
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      className="flex items-start gap-3"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={20} />
                      <span className="text-gray-700">{item}</span>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  className="mt-8 pt-6 border-t border-gray-200 relative z-10"
                  whileHover={{ x: 5 }}
                >
                  <div className="flex items-center gap-2 text-purple-600 font-bold cursor-pointer">
                    <span>Voir les graphiques</span>
                    <ArrowRight size={20} />
                  </div>
                </motion.div>
              </motion.div>
            </AnimatedElement>

            {/* CARTE 4 - Multi-utilisateurs */}
            <AnimatedElement type="scale" delay={0.3}>
              <motion.div
                className="bg-white rounded-3xl p-10 shadow-xl border-2 border-pink-100 h-full relative overflow-hidden group"
                whileHover={{
                  y: -15,
                  boxShadow: "0 30px 60px rgba(236, 72, 153, 0.3)",
                  borderColor: "#ec4899"
                }}
              >
                <div className="absolute top-6 right-6 w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  04
                </div>

                <div className="absolute inset-0 bg-gradient-to-br from-pink-50 to-rose-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <motion.div
                  className="bg-gradient-to-br from-pink-500 to-rose-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 relative z-10 shadow-xl"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Users className="text-white" size={40} />
                </motion.div>

                <h3 className="text-3xl font-bold text-gray-900 mb-4 relative z-10">
                  Gestion Multi-utilisateurs
                </h3>

                <p className="text-gray-600 text-lg mb-6 leading-relaxed relative z-10">
                  Système de rôles sophistiqué permettant une collaboration efficace entre
                  communes, districts et administration centrale.
                </p>

                <div className="space-y-4 relative z-10">
                  <h4 className="font-bold text-pink-600 text-lg mb-3">Rôles et permissions :</h4>
                  {[
                    'Communes : création et modification',
                    'Administration : validation et supervision',
                    'Permissions granulaires par module',
                    'Audit trail de toutes les actions',
                    'Gestion centralisée des utilisateurs'
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      className="flex items-start gap-3"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={20} />
                      <span className="text-gray-700">{item}</span>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  className="mt-8 pt-6 border-t border-gray-200 relative z-10"
                  whileHover={{ x: 5 }}
                >
                  <div className="flex items-center gap-2 text-pink-600 font-bold cursor-pointer">
                    <span>Gérer les rôles</span>
                    <ArrowRight size={20} />
                  </div>
                </motion.div>
              </motion.div>
            </AnimatedElement>

            {/* CARTE 5 - Rapports Complets */}
            <AnimatedElement type="scale" delay={0.4}>
              <motion.div
                className="bg-white rounded-3xl p-10 shadow-xl border-2 border-cyan-100 h-full relative overflow-hidden group"
                whileHover={{
                  y: -15,
                  boxShadow: "0 30px 60px rgba(6, 182, 212, 0.3)",
                  borderColor: "#06b6d4"
                }}
              >
                <div className="absolute top-6 right-6 w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  05
                </div>

                <div className="absolute inset-0 bg-gradient-to-br from-cyan-50 to-blue-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <motion.div
                  className="bg-gradient-to-br from-cyan-500 to-blue-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 relative z-10 shadow-xl"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <FileText className="text-white" size={40} />
                </motion.div>

                <h3 className="text-3xl font-bold text-gray-900 mb-4 relative z-10">
                  Rapports Automatisés
                </h3>

                <p className="text-gray-600 text-lg mb-6 leading-relaxed relative z-10">
                  Génération automatique de rapports complets et conformes aux standards
                  gouvernementaux, prêts à être soumis ou partagés.
                </p>

                <div className="space-y-4 relative z-10">
                  <h4 className="font-bold text-cyan-600 text-lg mb-3">Types de rapports :</h4>
                  {[
                    'Rapport budgétaire consolidé',
                    'Analyse par programme et action',
                    'État d\'exécution des dépenses',
                    'Rapports de performance (KPIs)',
                    'Exports personnalisables (PDF, Excel)'
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      className="flex items-start gap-3"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={20} />
                      <span className="text-gray-700">{item}</span>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  className="mt-8 pt-6 border-t border-gray-200 relative z-10"
                  whileHover={{ x: 5 }}
                >
                  <div className="flex items-center gap-2 text-cyan-600 font-bold cursor-pointer">
                    <span>Générer un rapport</span>
                    <ArrowRight size={20} />
                  </div>
                </motion.div>
              </motion.div>
            </AnimatedElement>

            {/* CARTE 6 - Sécurisé */}
            <AnimatedElement type="scale" delay={0.5}>
              <motion.div
                className="bg-white rounded-3xl p-10 shadow-xl border-2 border-green-100 h-full relative overflow-hidden group"
                whileHover={{
                  y: -15,
                  boxShadow: "0 30px 60px rgba(34, 197, 94, 0.3)",
                  borderColor: "#22c55e"
                }}
              >
                <div className="absolute top-6 right-6 w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  06
                </div>

                <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-emerald-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <motion.div
                  className="bg-gradient-to-br from-green-500 to-emerald-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 relative z-10 shadow-xl"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Lock className="text-white" size={40} />
                </motion.div>

                <h3 className="text-3xl font-bold text-gray-900 mb-4 relative z-10">
                  Sécurité Renforcée
                </h3>

                <p className="text-gray-600 text-lg mb-6 leading-relaxed relative z-10">
                  Protection maximale de vos données financières sensibles avec authentification
                  JWT, cryptage et sauvegardes automatiques.
                </p>

                <div className="space-y-4 relative z-10">
                  <h4 className="font-bold text-green-600 text-lg mb-3">Garanties de sécurité :</h4>
                  {[
                    'Authentification JWT sécurisée',
                    'Cryptage des données sensibles',
                    'Sauvegardes automatiques quotidiennes',
                    'Conformité RGPD et normes locales',
                    'Hébergement sécurisé et certifié'
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      className="flex items-start gap-3"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={20} />
                      <span className="text-gray-700">{item}</span>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  className="mt-8 pt-6 border-t border-gray-200 relative z-10"
                  whileHover={{ x: 5 }}
                >
                  <div className="flex items-center gap-2 text-green-600 font-bold cursor-pointer">
                    <span>Politique de sécurité</span>
                    <ArrowRight size={20} />
                  </div>
                </motion.div>
              </motion.div>
            </AnimatedElement>
          </div>

          {/* CTA après les cartes */}
          <AnimatedElement className="text-center mt-10 mb-8" delay={0.6}>
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-12 shadow-2xl">
              <h3 className="text-4xl font-bold text-white mb-4">
                Prêt à transformer votre gestion budgétaire ?
              </h3>
              <p className="text-xl text-blue-100 mb-8">
                Rejoignez les 150+ collectivités qui utilisent déjà Budget Programme
              </p>
              <Link to="/register">
                <motion.button
                  className="px-12 py-3 bg-white text-blue-600 rounded-2xl font-bold text-xl shadow-xl inline-flex items-center gap-4"
                  whileHover={{ scale: 1.08, boxShadow: "0 25px 50px rgba(255, 255, 255, 0.3)" }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span>Démarrer gratuitement</span>
                  <ArrowRight size={24} />
                </motion.button>
              </Link>
            </div>
          </AnimatedElement>
        </div>
      </section>


      {/* Footer ULTRA-AMÉLIORÉ */}
      <footer className="bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white relative overflow-hidden">
        {/* Éléments décoratifs de fond */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-3xl"></div>
        </div>

        {/* Section principale du footer */}
        <div className="relative z-10 w-full px-6 lg:px-12 xl:px-20 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-10">

            {/* Colonne 1: Logo et description (2 colonnes sur grand écran) */}
            <div className="lg:col-span-2">
              <AnimatedElement type="slideRight">
                <Link to="/" className="flex items-center space-x-4 mb-6">
                  <motion.div
                    className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                    <Building2 className="text-white" size={32} />
                  </motion.div>
                  <div>
                    <span className="text-3xl font-bold">Budget Programme</span>
                    <p className="text-sm text-gray-400">Collectivités Territoriales</p>
                  </div>
                </Link>

                <p className="text-gray-400 text-lg mb-6 leading-relaxed">
                  Solution de gestion budgétaire officielle pour les collectivités territoriales
                  de Madagascar. Développée en collaboration avec l'Hôtel des Finances pour garantir
                  conformité, transparence et efficacité.
                </p>

                {/* Informations de contact */}
                <div className="space-y-4 mb-6">
                  <motion.div
                    className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    whileHover={{ x: 5 }}
                  >
                    <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📧</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-semibold">contact@budgetprogramme.mg</p>
                    </div>
                  </motion.div>

                  <motion.div
                    className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    whileHover={{ x: 5 }}
                  >
                    <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📞</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Téléphone</p>
                      <p className="font-semibold">+261 20 167 30</p>
                    </div>
                  </motion.div>

                  <motion.div
                    className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    whileHover={{ x: 5 }}
                  >
                    <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📍</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Adresse</p>
                      <p className="font-semibold">Toliara, Madagascar</p>
                    </div>
                  </motion.div>
                </div>

                {/* Réseaux sociaux */}
                <div className="flex items-center gap-4">
                  {[
                    { icon: '📘', name: 'Facebook', color: 'from-blue-600 to-blue-700' },
                    { icon: '🐦', name: 'Twitter', color: 'from-sky-500 to-sky-600' },
                    { icon: '💼', name: 'LinkedIn', color: 'from-blue-700 to-blue-800' },
                    { icon: '📺', name: 'YouTube', color: 'from-red-600 to-red-700' }
                  ].map((social, i) => (
                    <motion.button
                      key={i}
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${social.color} flex items-center justify-center shadow-lg text-xl`}
                      whileHover={{ scale: 1.2, rotate: 360 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                      title={social.name}
                    >
                      {social.icon}
                    </motion.button>
                  ))}
                </div>
              </AnimatedElement>
            </div>

            {/* Colonne 2: Navigation */}
            <div>
              <AnimatedElement type="scale" delay={0.1}>
                <h4 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full"></div>
                  Navigation
                </h4>
                <ul className="space-y-4">
                  {[
                    { text: 'Accueil', href: '/' },
                    { text: 'Fonctionnalités', href: '#features' },
                    { text: 'Connexion', href: '/login' },
                    { text: 'Inscription', href: '/register' },
                    { text: 'Espace Admin', href: '/register-admin' }
                  ].map((link, i) => (
                    <motion.li
                      key={i}
                      whileHover={{ x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Link
                        to={link.href}
                        className="text-gray-400 hover:text-white transition-colors text-lg flex items-center gap-2 group"
                      >
                        <ArrowRight
                          size={16}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-400"
                        />
                        {link.text}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </AnimatedElement>
            </div>

            {/* Colonne 3: Support */}
            <div>
              <AnimatedElement type="scale" delay={0.2}>
                <h4 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <div className="w-1 h-8 bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full"></div>
                  Support
                </h4>
                <ul className="space-y-4">
                  {[
                    { text: 'Centre d\'aide', href: '/aide' },
                    { text: 'Documentation', href: '/docs' },
                    { text: 'Contact', href: '/contact' },
                    { text: 'FAQ', href: '/faq' },
                    { text: 'Tutoriels', href: '/tutoriels' }
                  ].map((link, i) => (
                    <motion.li
                      key={i}
                      whileHover={{ x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Link
                        to={link.href}
                        className="text-gray-400 hover:text-white transition-colors text-lg flex items-center gap-2 group"
                      >
                        <ArrowRight
                          size={16}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400"
                        />
                        {link.text}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </AnimatedElement>
            </div>

            {/* Colonne 4: Légal */}
            <div>
              <AnimatedElement type="scale" delay={0.3}>
                <h4 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full"></div>
                  Légal
                </h4>
                <ul className="space-y-4">
                  {[
                    { text: 'Mentions légales', href: '/mentions-legales' },
                    { text: 'Confidentialité', href: '/confidentialite' },
                    { text: 'CGU', href: '/conditions' },
                    { text: 'Cookies', href: '/cookies' },
                    { text: 'RGPD', href: '/rgpd' }
                  ].map((link, i) => (
                    <motion.li
                      key={i}
                      whileHover={{ x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Link
                        to={link.href}
                        className="text-gray-400 hover:text-white transition-colors text-lg flex items-center gap-2 group"
                      >
                        <ArrowRight
                          size={16}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-purple-400"
                        />
                        {link.text}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </AnimatedElement>
            </div>
          </div>

          {/* Séparateur avec gradient */}
          <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent mb-12"></div>

          {/* Section statistiques */}
          <AnimatedElement delay={0.4}>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-8">
              {[
                { number: '150+', label: 'Collectivités', icon: Building2 },
                { number: '100+', label: 'Programmes', icon: FileText },
                { number: '210+', label: 'Utilisateurs', icon: User },
                { number: '98%', label: 'Satisfaction', icon: TrendingUp },
                { number: '24/7', label: 'Support', icon: CheckCircle }
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  className="text-center"
                  whileHover={{ scale: 1.1, y: -5 }}
                >
                  <stat.icon className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                  <div className="text-3xl font-bold text-white mb-1">{stat.number}</div>
                  <p className="text-gray-400">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </AnimatedElement>

          {/* Séparateur */}
          <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent mb-12"></div>

          {/* Badge gouvernemental et copyright */}
          <div className="flex flex-col lg:flex-row justify-between items-center gap-8">
            <AnimatedElement type="slideRight" className="flex-1">
              <motion.div
                className="inline-flex items-center gap-4 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-2xl"
                whileHover={{ scale: 1.05 }}
              >
                <Shield className="text-white" size={26} />
                <div className="text-left">
                  <p className="text-white font-bold text-xl">Plateforme Officielle</p>
                  <p className="text-blue-100 text-sm">Gouvernement de Madagascar</p>
                </div>
              </motion.div>
            </AnimatedElement>

            <AnimatedElement type="slideLeft" className="flex-1 text-center lg:text-right">
              <p className="text-gray-400 text-lg mb-2">
                &copy; {new Date().getFullYear()} Budget Programme - Collectivités Territoriales
              </p>
              <p className="text-gray-500">
                République de Madagascar | Tous droits réservés
              </p>
            </AnimatedElement>
          </div>
        </div>

        {/* Bande finale avec dégradé */}
        <div className="relative z-10 bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 py-6 border-t border-gray-800">
          <div className="w-full px-6 lg:px-12 xl:px-20">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-gray-300 text-center md:text-left">
                Développé avec ❤️ pour les collectivités territoriales de Madagascar
              </p>

              <div className="flex items-center gap-6">
                <motion.div
                  className="flex items-center gap-2 text-gray-300"
                  whileHover={{ scale: 1.05 }}
                >
                  <Lock size={18} className="text-green-400" />
                  <span>Hébergement sécurisé</span>
                </motion.div>

                <motion.div
                  className="flex items-center gap-2 text-gray-300"
                  whileHover={{ scale: 1.05 }}
                >
                  <CheckCircle size={18} className="text-green-400" />
                  <span>Support 24/7</span>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
        {/* Ligne de couleur au bas */}
        <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
      </footer>


    </div>
  );
};

export default LandingPage;
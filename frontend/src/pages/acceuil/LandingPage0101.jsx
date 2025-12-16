// src/pages/LandingPage.jsx - VERSION CORRIGÉE
import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  Building2, Shield, BarChart2, Users, FileText, CheckCircle, ArrowRight, TrendingUp, Lock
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

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation - AVEC VOS VRAIS LIENS */}
      <nav className="w-full h-20 bg-gradient-to-r from-blue-600 to-indigo-700 shadow-lg sticky top-0 z-50">
        <AnimatedElement type="slideRight">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <Link to="/" className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Building2 className="text-blue-600" size={28} />
                </div>
                <div>
                  <span className="text-2xl font-bold text-white">Budget Pro</span>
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

      {/* Hero Section */}
      <section className="min-h-[600px] bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <AnimatedElement type="slideRight">
                <div className="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-6">
                  ✨ Solution Officielle Gouvernementale
                </div>
              </AnimatedElement>

              <AnimatedElement type="slideRight" delay={0.1}>
                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                  Plateforme de Gestion{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                    Budgétaire
                  </span>{' '}
                  des Collectivités
                </h1>
              </AnimatedElement>

              <AnimatedElement delay={0.2}>
                <p className="text-xl text-gray-600 mb-8">
                  Solution centralisée pour la gestion des budgets primitifs des collectivités
                  territoriales. Pilotage efficace, conformité réglementaire et transparence
                  financière garanties.
                </p>
              </AnimatedElement>

              <AnimatedElement delay={0.3}>
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  {/* VOS VRAIS LIENS REACT ROUTER */}
                  <Link to="/register">
                    <motion.button
                      className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold shadow-lg flex items-center justify-center gap-2"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Building2 size={20} />
                      Inscription Commune
                      <ArrowRight size={18} />
                    </motion.button>
                  </Link>

                  <Link to="/register-admin">
                    <motion.button
                      className="px-8 py-4 bg-white border-2 border-indigo-600 text-indigo-600 rounded-lg font-semibold shadow-lg flex items-center justify-center gap-2"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Shield size={20} />
                      Espace Administrateur
                    </motion.button>
                  </Link>
                </div>
              </AnimatedElement>

              <AnimatedElement className="flex items-center gap-4" delay={0.4}>
                <div className="flex -space-x-3">
                  {['A', 'B', 'C', 'D'].map((letter, i) => (
                    <motion.div
                      key={i}
                      className="w-12 h-12 rounded-full border-3 border-white bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg"
                      whileHover={{ scale: 1.2, zIndex: 10 }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.6 + i * 0.1 }}
                    >
                      {letter}
                    </motion.div>
                  ))}
                  <motion.div
                    className="w-12 h-12 rounded-full border-3 border-white bg-gray-800 flex items-center justify-center text-white text-xs font-bold shadow-lg"
                    whileHover={{ scale: 1.2 }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1 }}
                  >
                    +150
                  </motion.div>
                </div>
                <p className="text-gray-700 font-semibold">
                  Utilisé par <span className="text-blue-600">150+ collectivités</span>
                </p>
              </AnimatedElement>
            </div>

            {/* Images avec vos vraies images */}
            {/* src={`/src/img/image${num}.jpg`} */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                {[1, 2].map((num, idx) => (
                  <AnimatedElement key={num} type="scale" delay={0.5 + idx * 0.2}>
                    <motion.div
                      className="h-48 rounded-2xl overflow-hidden shadow-2xl"
                      whileHover={{ scale: 1.05 }}
                    >
                      <img
                        src={`/image${num}.jpg`}
                        alt={`Collectivité ${num}`}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  </AnimatedElement>
                ))}
              </div>
              <div className="space-y-4 pt-8">
                {[3, 4].map((num, idx) => (
                  <AnimatedElement key={num} type="scale" delay={0.6 + idx * 0.2}>
                    <motion.div
                      className="h-48 rounded-2xl overflow-hidden shadow-2xl"
                      whileHover={{ scale: 1.05 }}
                    >
                      <img
                        src={`/image${num}.jpg`}
                        alt={`Budget ${num}`}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  </AnimatedElement>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <AnimatedElement className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <AnimatedElement
                key={index}
                type="scale"
                delay={0.1 * index}
                className="text-center"
              >
                <motion.div whileHover={{ scale: 1.1 }}>
                  <stat.icon className="w-12 h-12 text-white mx-auto mb-4" />
                  <div className="text-5xl font-bold text-white mb-2">{stat.value}</div>
                  <p className="text-blue-100">{stat.label}</p>
                </motion.div>
              </AnimatedElement>
            ))}
          </div>
        </div>
      </AnimatedElement>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <AnimatedElement className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Pourquoi choisir notre plateforme ?
            </h2>
            <p className="text-xl text-gray-600">
              Une solution complète pour moderniser la gestion budgétaire
            </p>
          </AnimatedElement>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <AnimatedElement
                key={index}
                type="scale"
                delay={0.1 * index}
              >
                <motion.div
                  className="bg-white rounded-2xl p-8 shadow-lg h-full"
                  whileHover={{ y: -10, boxShadow: "0 25px 50px rgba(0,0,0,0.15)" }}
                >
                  <motion.div
                    className={`${feature.color} w-16 h-16 rounded-xl flex items-center justify-center mb-6`}
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    <feature.icon className="text-white" size={32} />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </motion.div>
              </AnimatedElement>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="max-w-4xl mx-auto text-center">
          <AnimatedElement>
            <h2 className="text-4xl font-bold text-white mb-6">
              Prêt à moderniser votre gestion budgétaire ?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Rejoignez les 150+ collectivités qui ont fait le choix de la transparence
            </p>
            <Link to="/register">
              <motion.button
                className="px-10 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg shadow-xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Commencer maintenant
              </motion.button>
            </Link>
          </AnimatedElement>
        </div>
      </section>

      {/* Footer - AVEC VOS VRAIS LIENS */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <AnimatedElement type="slideRight">
              <div className="flex items-center space-x-2 mb-4">
                <Building2 size={24} />
                <span className="text-xl font-bold">Budget Pro</span>
              </div>
              <p className="text-gray-400">
                Solution de gestion budgétaire pour les collectivités territoriales de Madagascar
              </p>
            </AnimatedElement>

            {footerSections.map((section, index) => (
              <AnimatedElement key={section.title} type="scale" delay={0.1 * (index + 1)}>
                <h4 className="text-lg font-semibold mb-4">{section.title}</h4>
                <ul className="space-y-2">
                  {section.links.map(link => (
                    <li key={link.text}>
                      <Link to={link.href} className="text-gray-400 hover:text-white transition-colors">
                        {link.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              </AnimatedElement>
            ))}
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; {new Date().getFullYear()} Budget Pro - Collectivités. République de Madagascar.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
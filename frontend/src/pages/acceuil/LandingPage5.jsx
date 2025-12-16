import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { 
  ArrowRight, 
  BarChart2, 
  Users, 
  FileText, 
  Shield, 
  Building2,
  CheckCircle,
  TrendingUp,
  Globe,
  Award
} from 'lucide-react';

// Composant pour les éléments animés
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
  const features = [
    {
      icon: BarChart2,
      title: 'Tableaux de bord interactifs',
      description: 'Visualisez vos données budgétaires avec des graphiques dynamiques et rapports détaillés en temps réel.'
    },
    {
      icon: Users,
      title: 'Gestion multi-utilisateurs',
      description: 'Rôles et permissions adaptés : les communes créent, l\'administration supervise et valide.'
    },
    {
      icon: FileText,
      title: 'Workflow de validation',
      description: 'Processus structuré avec validation administrative et notifications automatiques à chaque étape.'
    },
    {
      icon: Shield,
      title: 'Sécurité renforcée',
      description: 'Protection des données avec chiffrement et contrôle d\'accès strict pour chaque utilisateur.'
    },
    {
      icon: TrendingUp,
      title: 'Suivi en temps réel',
      description: 'Moniteur les recettes et dépenses instantanément avec des alertes automatiques.'
    },
    {
      icon: Globe,
      title: 'Accessible partout',
      description: 'Plateforme web accessible depuis n\'importe quel appareil avec connexion internet.'
    }
  ];

  const stats = [
    { value: "150+", label: "Communes actives" },
    { value: "22", label: "Districts couverts" },
    { value: "500+", label: "Programmes validés" },
    { value: "99.9%", label: "Taux de disponibilité" }
  ];

  const testimonials = [
    {
      name: "Marie Rasoarivelo",
      role: "Maire - Commune d'Antsirabe",
      text: "Cette plateforme a révolutionné notre gestion budgétaire. Nous gagnons un temps précieux et la transparence est totale."
    },
    {
      name: "Jean Rakoto",
      role: "Responsable - Hôtel des Finances",
      text: "Un outil indispensable pour superviser efficacement les budgets des collectivités. La validation est simplifiée et rapide."
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="w-full h-16 bg-slate-50 fixed top-0 z-50 shadow-sm">
        <AnimatedElement type="slideRight">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center">
                  <Building2 className="text-white" size={24} />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Budget Pro
                </span>
              </div>
              <AnimatedElement type="slideLeft" delay={0.2}>
                <div className="flex items-center space-x-4">
                  <Link
                    to="/login"
                    className="px-6 py-2 font-medium rounded-lg text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/register"
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300"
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
      <section className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 flex items-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <AnimatedElement type="slideRight">
                <div className="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-6">
                  🇲🇬 Solution pour Madagascar
                </div>
              </AnimatedElement>

              <AnimatedElement type="slideRight" delay={0.1}>
                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                  Gestion Budgétaire{' '}
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Moderne
                  </span>
                </h1>
              </AnimatedElement>

              <AnimatedElement delay={0.2}>
                <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                  Une plateforme complète pour la préparation, le suivi et la validation 
                  des programmes budgétaires des collectivités territoriales de Madagascar.
                </p>
              </AnimatedElement>

              <AnimatedElement delay={0.3}>
                <div className="flex flex-wrap gap-4 mb-8">
                  <Link to="/register">
                    <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center gap-2">
                      <Building2 size={20} />
                      Inscription Commune
                      <ArrowRight size={18} />
                    </button>
                  </Link>
                  <Link to="/login">
                    <button className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-blue-600 hover:text-blue-600 transition-all duration-300">
                      Se connecter
                    </button>
                  </Link>
                </div>
              </AnimatedElement>

              <AnimatedElement className="flex items-center space-x-4" delay={0.4}>
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-12 h-12 rounded-full border-2 border-white bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold"
                    >
                      {i === 4 ? '+' : ''}
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 font-medium">
                  Plus de <span className="text-blue-600 font-bold">150 communes</span> nous font confiance
                </p>
              </AnimatedElement>
            </div>

            {/* Images Section avec animations */}
            <div className="relative h-[600px]">
              <AnimatedElement type="scale" className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl shadow-2xl overflow-hidden">
                <div className="w-full h-full flex items-center justify-center text-white">
                  <BarChart2 size={80} />
                </div>
              </AnimatedElement>
              
              <AnimatedElement type="scale" delay={0.2} className="absolute bottom-20 left-0 w-56 h-56 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-2xl shadow-2xl overflow-hidden">
                <div className="w-full h-full flex items-center justify-center text-white">
                  <FileText size={70} />
                </div>
              </AnimatedElement>

              <AnimatedElement type="scale" delay={0.4} className="absolute top-1/3 left-1/4 w-48 h-48 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl shadow-2xl overflow-hidden">
                <div className="w-full h-full flex items-center justify-center text-white">
                  <Users size={60} />
                </div>
              </AnimatedElement>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <AnimatedElement className="w-full py-16 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <AnimatedElement
                key={index}
                type="scale"
                delay={0.1 * index}
                className="text-center"
              >
                <div className="text-5xl font-bold mb-2">{stat.value}</div>
                <p className="text-blue-100">{stat.label}</p>
              </AnimatedElement>
            ))}
          </div>
        </div>
      </AnimatedElement>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <AnimatedElement className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Pourquoi choisir Budget Pro ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Une solution complète et moderne pour la gestion budgétaire des collectivités territoriales
            </p>
          </AnimatedElement>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <AnimatedElement
                key={index}
                type="scale"
                delay={0.1 * index}
                className="bg-gradient-to-br from-slate-50 to-blue-50 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </AnimatedElement>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto">
          <AnimatedElement className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Ce que disent nos utilisateurs
            </h2>
          </AnimatedElement>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <AnimatedElement
                key={index}
                type="slideRight"
                delay={0.2 * index}
                className="bg-white p-8 rounded-2xl shadow-lg"
              >
                <div className="flex items-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div className="ml-4">
                    <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                    <p className="text-gray-600 text-sm">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-700 italic leading-relaxed">
                  "{testimonial.text}"
                </p>
              </AnimatedElement>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <AnimatedElement>
            <h2 className="text-4xl font-bold mb-6">
              Prêt à moderniser votre gestion budgétaire ?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Rejoignez les communes qui ont déjà fait le choix de la transparence et de l'efficacité
            </p>
            <Link to="/register">
              <button className="px-10 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                Commencer maintenant
                <ArrowRight className="inline ml-2" size={20} />
              </button>
            </Link>
          </AnimatedElement>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center">
                  <Building2 className="text-white" size={24} />
                </div>
                <span className="text-xl font-bold">Budget Pro</span>
              </div>
              <p className="text-gray-400">
                Solution de gestion budgétaire pour les collectivités territoriales de Madagascar
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Navigation</h4>
              <ul className="space-y-2">
                <li><Link to="/" className="text-gray-400 hover:text-white transition-colors">Accueil</Link></li>
                <li><Link to="/login" className="text-gray-400 hover:text-white transition-colors">Connexion</Link></li>
                <li><Link to="/register" className="text-gray-400 hover:text-white transition-colors">Inscription</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Aide</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Légal</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Conditions</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Confidentialité</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; {new Date().getFullYear()} Budget Pro - Collectivités. République de Madagascar. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
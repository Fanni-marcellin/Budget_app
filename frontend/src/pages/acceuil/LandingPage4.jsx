import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { 
  ArrowRight, 
  BarChart2, 
  Users, 
  FileText, 
  Shield, 
  Building2,
  TrendingUp,
  Globe,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  MapPin,
  Home,
  CheckCircle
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

// Composant Typewriter Effect
const TypeWriter = ({ text, delay = 0 }) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      if (currentIndex < text.length) {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }
    }, delay + currentIndex * 50);

    return () => clearTimeout(timeout);
  }, [currentIndex, text, delay]);

  return <span>{displayText}</span>;
};

const App = () => {
  const [currentPage, setCurrentPage] = useState('landing'); // 'landing', 'login', 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    nomComplet: '',
    email: '',
    telephone: '',
    motDePasse: '',
    confirmerMotDePasse: '',
    districtId: '',
    nomCommune: '',
  });

  const districts = [
    { id: '1', nom: 'Antananarivo' },
    { id: '2', nom: 'Fianarantsoa' },
    { id: '3', nom: 'Toamasina' },
    { id: '4', nom: 'Mahajanga' },
    { id: '5', nom: 'Toliary' },
    { id: '6', nom: 'Antsiranana' }
  ];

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

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Connexion réussie ! (Démo)');
    }, 2000);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (registerData.motDePasse !== registerData.confirmerMotDePasse) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Inscription réussie ! Votre compte sera activé après validation.');
      setCurrentPage('login');
    }, 2000);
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

  // LANDING PAGE
  if (currentPage === 'landing') {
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
                    <button 
                      onClick={() => setCurrentPage('login')}
                      className="px-6 py-2 font-medium rounded-lg text-gray-700 hover:text-gray-900 transition-colors"
                    >
                      Connexion
                    </button>
                    <button 
                      onClick={() => setCurrentPage('register')}
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                    >
                      Inscription
                    </button>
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
                    <TypeWriter text="Gestion Budgétaire " delay={0} />
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                      <TypeWriter text="Moderne" delay={1000} />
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
                    <button 
                      onClick={() => setCurrentPage('register')}
                      className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center gap-2"
                    >
                      <Building2 size={20} />
                      Inscription Commune
                      <ArrowRight size={18} />
                    </button>
                    <button 
                      onClick={() => setCurrentPage('login')}
                      className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-blue-600 hover:text-blue-600 transition-all duration-300"
                    >
                      Se connecter
                    </button>
                  </div>
                </AnimatedElement>

                <AnimatedElement className="flex items-center space-x-4" delay={0.4}>
                  <div className="flex -space-x-3">
                    {[1, 2, 3, 4].map((i) => (
                      <motion.div
                        key={i}
                        className="w-12 h-12 rounded-full border-2 border-white bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold"
                        whileHover={{ scale: 1.2, zIndex: 10 }}
                      >
                        {i === 4 ? '+' : ''}
                      </motion.div>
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
                  <motion.div 
                    className="w-full h-full flex items-center justify-center text-white"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <BarChart2 size={80} />
                  </motion.div>
                </AnimatedElement>
                
                <AnimatedElement type="scale" delay={0.2} className="absolute bottom-20 left-0 w-56 h-56 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-2xl shadow-2xl overflow-hidden">
                  <motion.div 
                    className="w-full h-full flex items-center justify-center text-white"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <FileText size={70} />
                  </motion.div>
                </AnimatedElement>

                <AnimatedElement type="scale" delay={0.4} className="absolute top-1/3 left-1/4 w-48 h-48 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl shadow-2xl overflow-hidden">
                  <motion.div 
                    className="w-full h-full flex items-center justify-center text-white"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                  >
                    <Users size={60} />
                  </motion.div>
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
                  <motion.div 
                    className="text-5xl font-bold mb-2"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 100, delay: 0.1 * index }}
                  >
                    {stat.value}
                  </motion.div>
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
                <TypeWriter text="Pourquoi choisir Budget Pro ?" delay={0} />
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
                  className="bg-gradient-to-br from-slate-50 to-blue-50 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <motion.div 
                    className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center mb-6"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    <feature.icon className="text-white" size={32} />
                  </motion.div>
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
                    <motion.div 
                      className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold"
                      whileHover={{ scale: 1.1 }}
                    >
                      {testimonial.name.charAt(0)}
                    </motion.div>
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
              <motion.button 
                onClick={() => setCurrentPage('register')}
                className="px-10 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                Commencer maintenant
                <ArrowRight className="inline ml-2" size={20} />
              </motion.button>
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
                  <li><button onClick={() => setCurrentPage('landing')} className="text-gray-400 hover:text-white transition-colors">Accueil</button></li>
                  <li><button onClick={() => setCurrentPage('login')} className="text-gray-400 hover:text-white transition-colors">Connexion</button></li>
                  <li><button onClick={() => setCurrentPage('register')} className="text-gray-400 hover:text-white transition-colors">Inscription</button></li>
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
  }

  // LOGIN PAGE
  if (currentPage === 'login') {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="w-full max-w-6xl flex rounded-2xl overflow-hidden shadow-2xl bg-white">
          {/* Section gauche */}
          <motion.div 
            className="w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden hidden md:flex flex-col"
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex-1 flex items-center justify-center">
              <motion.div
                animate={{ 
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <Building2 size={200} className="text-white opacity-20" />
              </motion.div>
            </div>
            
            <motion.div 
              className="bg-slate-900 px-10 py-8"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <div className="flex items-center space-x-3 mb-6">
                <motion.div
                  className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <Building2 className="text-white" size={28} />
                </motion.div>
                <div className="text-3xl font-bold text-white">Budget Pro</div>
              </div>
              
              <h1 className="text-2xl font-bold text-white mb-3">
                Bienvenue sur la plateforme
              </h1>
              
              <p className="text-gray-300 text-sm leading-relaxed">
                Gérez vos programmes budgétaires en toute simplicité. 
                Connectez-vous pour accéder à votre espace personnel.
              </p>
            </motion.div>
          </motion.div>

          {/* Section droite */}
          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-md mx-auto"
            >
              <div className="text-center mb-8">
                <motion.div 
                  className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <Lock className="text-white" size={32} />
                </motion.div>
                <h2 className="text-3xl font-bold text-gray-900">
                  Connexion
                </h2>
                <p className="text-gray-600 mt-2">
                  Connectez-vous à votre compte
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-6">
                <div>
                  <label className="block font-medium text-gray-900 mb-2">
                    Adresse email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={loginData.email}
                      onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                      className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      placeholder="votre@email.com"
                      required
                    />
                    <Mail className="absolute left-4 top-3.5 text-gray-400" size={20} />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-gray-900 mb-2">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginData.password}
                      onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                      className="w-full px-4 py-3 pl-12 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      placeholder="••••••••"
                      required
                    />
                    <Lock className="absolute left-4 top-3.5 text-gray-400" size={20} />
                    <button
                      type="button"
                      className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      Se souvenir de moi
                    </label>
                  </div>
                  <button
                    type="button"
                    className="text-sm font-medium text-blue-600 hover:text-blue-500"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? (
                    <svg className="animate-spin h-5 w-5 mx-auto" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    'Se connecter'
                  )}
                </motion.button>
              </form>

              <p className="mt-6 text-center text-gray-600">
                Vous n'avez pas encore de compte ?{' '}
                <button 
                  onClick={() => setCurrentPage('register')}
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  S'inscrire
                </button>
              </p>

              <button
                onClick={() => setCurrentPage('landing')}
                className="mt-4 text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center w-full"
              >
                ← Retour à l'accueil
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  // REGISTER PAGE
  if (currentPage === 'register') {
    const passwordStrength = registerData.motDePasse ? getPasswordStrength(registerData.motDePasse) : null;

    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="w-full max-w-6xl flex rounded-2xl overflow-hidden shadow-2xl bg-white">
          {/* Section gauche */}
          <motion.div 
            className="w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden hidden md:flex flex-col"
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex-1 flex items-center justify-center">
              <motion.div
                animate={{ 
                  y: [0, -20, 0],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 5, repeat: Infinity }}
              >
                <Building2 size={200} className="text-white opacity-20" />
              </motion.div>
            </div>
            
            <motion.div 
              className="bg-slate-900 px-10 py-8"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <div className="flex items-center space-x-3 mb-6">
                <motion.div
                  className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <Building2 className="text-white" size={28} />
                </motion.div>
                <div className="text-3xl font-bold text-white">Budget Pro</div>
              </div>
              
              <h1 className="text-2xl font-bold text-white mb-3">
                Rejoignez-nous
              </h1>
              
              <p className="text-gray-300 text-sm leading-relaxed">
                Créez un compte pour votre commune et bénéficiez d'un système 
                moderne de gestion budgétaire. Votre compte sera validé par l'Hôtel des Finances.
              </p>
            </motion.div>
          </motion.div>

          {/* Section droite */}
          <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-center overflow-y-auto max-h-screen">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-md mx-auto"
            >
              <div className="text-center mb-6">
                <motion.div 
                  className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-3"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <User className="text-white" size={32} />
                </motion.div>
                <h2 className="text-3xl font-bold text-gray-900">
                  Inscription Commune
                </h2>
                <p className="text-gray-600 mt-2">
                  Créez votre compte officiel
                </p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                {/* Nom Complet */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom Complet *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={registerData.nomComplet}
                      onChange={(e) => setRegisterData({...registerData, nomComplet: e.target.value})}
                      className="w-full px-4 py-2.5 pl-11 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Votre nom complet"
                      required
                    />
                    <User className="absolute left-3 top-3 text-gray-400" size={18} />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={registerData.email}
                      onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                      className="w-full px-4 py-2.5 pl-11 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="email@commune.gov.mg"
                      required
                    />
                    <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                  </div>
                </div>

                {/* Téléphone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Téléphone
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={registerData.telephone}
                      onChange={(e) => setRegisterData({...registerData, telephone: e.target.value})}
                      className="w-full px-4 py-2.5 pl-11 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="034 00 000 00"
                    />
                    <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                  </div>
                </div>

                {/* District */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    District *
                  </label>
                  <div className="relative">
                    <select
                      value={registerData.districtId}
                      onChange={(e) => setRegisterData({...registerData, districtId: e.target.value})}
                      className="w-full px-4 py-2.5 pl-11 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Sélectionnez un district</option>
                      {districts.map((district) => (
                        <option key={district.id} value={district.id}>
                          {district.nom}
                        </option>
                      ))}
                    </select>
                    <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                  </div>
                </div>

                {/* Nom Commune */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom de la Commune *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={registerData.nomCommune}
                      onChange={(e) => setRegisterData({...registerData, nomCommune: e.target.value})}
                      className="w-full px-4 py-2.5 pl-11 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Nom de votre commune"
                      required
                    />
                    <Home className="absolute left-3 top-3 text-gray-400" size={18} />
                  </div>
                </div>

                {/* Mot de Passe */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mot de Passe *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={registerData.motDePasse}
                      onChange={(e) => setRegisterData({...registerData, motDePasse: e.target.value})}
                      className="w-full px-4 py-2.5 pl-11 pr-11 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Au moins 8 caractères"
                      required
                    />
                    <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-gray-400"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  
                  {/* Indicateur de force */}
                  {registerData.motDePasse && passwordStrength && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600">Force du mot de passe</span>
                        <span className={`font-medium ${
                          passwordStrength.level === 'Fort' ? 'text-green-600' :
                          passwordStrength.level === 'Moyen' ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {passwordStrength.level}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <motion.div 
                          className={`h-1.5 rounded-full ${passwordStrength.color}`}
                          initial={{ width: 0 }}
                          animate={{ width: passwordStrength.width }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirmer Mot de Passe */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirmer le Mot de Passe *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={registerData.confirmerMotDePasse}
                      onChange={(e) => setRegisterData({...registerData, confirmerMotDePasse: e.target.value})}
                      className={`w-full px-4 py-2.5 pl-11 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        registerData.confirmerMotDePasse && registerData.motDePasse !== registerData.confirmerMotDePasse
                          ? 'border-red-500'
                          : 'border-gray-300'
                      }`}
                      placeholder="Confirmez votre mot de passe"
                      required
                    />
                    <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                  </div>
                  
                  {registerData.confirmerMotDePasse && registerData.motDePasse !== registerData.confirmerMotDePasse && (
                    <p className="mt-1 text-xs text-red-600">
                      Les mots de passe ne correspondent pas
                    </p>
                  )}
                </div>

                {/* Note importante */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-xs text-yellow-800 flex items-start">
                    <CheckCircle size={16} className="mr-2 mt-0.5 flex-shrink-0" />
                    <strong>Important:</strong> Votre compte sera en attente d'approbation par l'administrateur de l'Hôtel des Finances.
                  </p>
                </div>

                {/* Bouton de soumission */}
                <motion.button
                  type="submit"
                  disabled={loading || registerData.motDePasse !== registerData.confirmerMotDePasse}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? (
                    <svg className="animate-spin h-5 w-5 mx-auto" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    "Créer mon compte"
                  )}
                </motion.button>
              </form>

              <p className="mt-4 text-center text-sm text-gray-600">
                Vous avez déjà un compte ?{' '}
                <button 
                  onClick={() => setCurrentPage('login')}
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  Se connecter
                </button>
              </p>

              <button
                onClick={() => setCurrentPage('landing')}
                className="mt-3 text-xs text-gray-500 hover:text-gray-700 flex items-center justify-center w-full"
              >
                ← Retour à l'accueil
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default App;
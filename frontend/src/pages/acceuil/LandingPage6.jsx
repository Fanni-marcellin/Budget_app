// pages/LandingPage.jsx - Version Mise à Jour
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart2, Users, FileText, Shield, Building2 } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-dark-900 dark:to-dark-800">
      <header className="container mx-auto px-4 py-6">
        <nav className="flex justify-between items-center">
          <div className="text-2xl font-bold text-indigo-800 dark:text-white">
            Budget Pro - Collectivités
          </div>
          <div className="flex space-x-4">
            <Link 
              to="/login" 
              className="px-4 py-2 text-indigo-600 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-white transition-colors"
            >
              Connexion
            </Link>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-12">
        <section className="text-center mb-20">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white">
            Gestion Budgétaire pour les 
            <span className="text-indigo-600"> Collectivités Territoriales</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
            Une solution complète pour la préparation, le suivi et la validation des programmes budgétaires 
            des communes de Madagascar, supervisée par l'Hôtel des Finances.
          </p>
          
          {/* Boutons d'inscription différenciés */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-8">
            <Link 
              to="/register" 
              className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-all transform hover:scale-105 shadow-lg"
            >
              <Building2 size={20} />
              Inscription Commune
              <ArrowRight size={18} />
            </Link>
            
            <Link 
              to="/register-admin" 
              className="px-8 py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 transition-all transform hover:scale-105 shadow-lg"
            >
              <Shield size={20} />
              Inscription Administrateur
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="text-center">
            <Link 
              to="/login" 
              className="text-indigo-600 hover:underline dark:text-indigo-400 text-lg"
            >
              Vous avez déjà un compte ? Connectez-vous
            </Link>
          </div>
        </section>

        {/* Fonctionnalités par type d'utilisateur */}
        <section className="grid md:grid-cols-2 gap-12 mb-20">
          {/* Pour les Communes */}
          <div className="bg-white dark:bg-dark-700 p-8 rounded-lg shadow-xl">
            <div className="flex items-center mb-6">
              <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full mr-4">
                <Building2 className="text-blue-600 dark:text-blue-300" size={32} />
              </div>
              <h2 className="text-2xl font-bold dark:text-white">Pour les Communes</h2>
            </div>
            <ul className="space-y-3 text-gray-600 dark:text-gray-300">
              <li className="flex items-start">
                <ArrowRight className="text-blue-500 mt-1 mr-2 flex-shrink-0" size={16} />
                Créez vos programmes budgétaires (Administration, Développement, Santé)
              </li>
              <li className="flex items-start">
                <ArrowRight className="text-blue-500 mt-1 mr-2 flex-shrink-0" size={16} />
                Gérez vos actions et activités
              </li>
              <li className="flex items-start">
                <ArrowRight className="text-blue-500 mt-1 mr-2 flex-shrink-0" size={16} />
                Suivez vos recettes et dépenses
              </li>
              <li className="flex items-start">
                <ArrowRight className="text-blue-500 mt-1 mr-2 flex-shrink-0" size={16} />
                Recevez des notifications sur l'état de validation
              </li>
            </ul>
          </div>

          {/* Pour l'Administration */}
          <div className="bg-white dark:bg-dark-700 p-8 rounded-lg shadow-xl">
            <div className="flex items-center mb-6">
              <div className="bg-indigo-100 dark:bg-indigo-900 p-3 rounded-full mr-4">
                <Shield className="text-indigo-600 dark:text-indigo-300" size={32} />
              </div>
              <h2 className="text-2xl font-bold dark:text-white">Pour l'Hôtel des Finances</h2>
            </div>
            <ul className="space-y-3 text-gray-600 dark:text-gray-300">
              <li className="flex items-start">
                <ArrowRight className="text-indigo-500 mt-1 mr-2 flex-shrink-0" size={16} />
                Validez ou rejetez les programmes des communes
              </li>
              <li className="flex items-start">
                <ArrowRight className="text-indigo-500 mt-1 mr-2 flex-shrink-0" size={16} />
                Supervisez toutes les activités budgétaires
              </li>
              <li className="flex items-start">
                <ArrowRight className="text-indigo-500 mt-1 mr-2 flex-shrink-0" size={16} />
                Gérez les districts et communes
              </li>
              <li className="flex items-start">
                <ArrowRight className="text-indigo-500 mt-1 mr-2 flex-shrink-0" size={16} />
                Approuvez les nouvelles inscriptions
              </li>
            </ul>
          </div>
        </section>

        {/* Fonctionnalités générales */}
        <section className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="bg-white dark:bg-dark-700 p-6 rounded-lg shadow-lg text-center">
            <div className="bg-indigo-100 dark:bg-indigo-900 p-3 rounded-full w-16 h-16 mb-4 flex items-center justify-center mx-auto">
              <BarChart2 className="text-indigo-600 dark:text-indigo-300" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2 dark:text-white">Tableaux de bord</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Visualisez vos données budgétaires avec des graphiques et rapports détaillés.
            </p>
          </div>

          <div className="bg-white dark:bg-dark-700 p-6 rounded-lg shadow-lg text-center">
            <div className="bg-indigo-100 dark:bg-indigo-900 p-3 rounded-full w-16 h-16 mb-4 flex items-center justify-center mx-auto">
              <Users className="text-indigo-600 dark:text-indigo-300" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2 dark:text-white">Gestion multi-utilisateurs</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Rôles et permissions adaptés : communes créent, administration supervise.
            </p>
          </div>

          <div className="bg-white dark:bg-dark-700 p-6 rounded-lg shadow-lg text-center">
            <div className="bg-indigo-100 dark:bg-indigo-900 p-3 rounded-full w-16 h-16 mb-4 flex items-center justify-center mx-auto">
              <FileText className="text-indigo-600 dark:text-indigo-300" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2 dark:text-white">Workflow de validation</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Processus structuré avec validation administrative et notifications automatiques.
            </p>
          </div>
        </section>

        {/* Call to action */}
        <section className="bg-white dark:bg-dark-700 p-8 rounded-lg shadow-lg text-center">
          <h2 className="text-3xl font-bold mb-6 dark:text-white">Prêt à commencer ?</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Rejoignez le système de gestion budgétaire des collectivités territoriales de Madagascar. 
            Une plateforme moderne pour une gestion transparente et efficace.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              to="/register" 
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center justify-center gap-2 transition-all"
            >
              <Building2 size={18} />
              Je suis une Commune
            </Link>
            <Link 
              to="/register-admin" 
              className="px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 inline-flex items-center justify-center gap-2 transition-all"
            >
              <Shield size={18} />
              Je suis un Administrateur
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-gray-100 dark:bg-dark-800 py-8 mt-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-600 dark:text-gray-300 mb-4 md:mb-0">
              © {new Date().getFullYear()} Budget Pro - Collectivités. République de Madagascar.
            </div>
            <div className="flex space-x-6">
              <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-300">
                Politique de confidentialité
              </a>
              <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-300">
                Conditions d'utilisation
              </a>
              <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-300">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default LandingPage;
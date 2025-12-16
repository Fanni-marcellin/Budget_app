import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Home, Lock } from 'lucide-react';
import Button from '../UI/Button';
import LoadingSkeleton from '../UI/LoadingSkeleton';
import axios from 'axios';

const RegisterForm = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    nomComplet: '',
    email: '',
    telephone: '',
    motDePasse: '',
    districtId: '',
    nomCommune: '',
  });
  const [districts, setDistricts] = useState([]);

  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        const response = await axios.get('/api/districts');
        setDistricts(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des districts:', error);
      }
    };
    fetchDistricts();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="nomComplet" className="block text-sm font-medium mb-1 dark:text-gray-300">
          Nom Complet
        </label>
        <div className="relative">
          <input
            type="text"
            id="nomComplet"
            name="nomComplet"
            value={formData.nomComplet}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white"
            placeholder="Entrez votre nom complet"
            required
          />
          <User className="absolute right-3 top-3 text-gray-400" size={18} />
        </div>
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-1 dark:text-gray-300">
          Email
        </label>
        <div className="relative">
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white"
            placeholder="Entrez votre email"
            required
          />
          <Mail className="absolute right-3 top-3 text-gray-400" size={18} />
        </div>
      </div>
      <div>
        <label htmlFor="telephone" className="block text-sm font-medium mb-1 dark:text-gray-300">
          Téléphone
        </label>
        <div className="relative">
          <input
            type="tel"
            id="telephone"
            name="telephone"
            value={formData.telephone}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white"
            placeholder="Entrez votre numéro de téléphone"
          />
          <Phone className="absolute right-3 top-3 text-gray-400" size={18} />
        </div>
      </div>
      <div>
        <label htmlFor="motDePasse" className="block text-sm font-medium mb-1 dark:text-gray-300">
          Mot de Passe
        </label>
        <div className="relative">
          <input
            type="password"
            id="motDePasse"
            name="motDePasse"
            value={formData.motDePasse}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white"
            placeholder="Entrez votre mot de passe (min. 8 caractères)"
            required
          />
          <Lock className="absolute right-3 top-3 text-gray-400" size={18} />
        </div>
      </div>
      <div>
        <label htmlFor="districtId" className="block text-sm font-medium mb-1 dark:text-gray-300">
          District
        </label>
        <select
          id="districtId"
          name="districtId"
          value={formData.districtId}
          onChange={handleChange}
          className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white"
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
      <div>
        <label htmlFor="nomCommune" className="block text-sm font-medium mb-1 dark:text-gray-300">
          Nom de la Commune
        </label>
        <div className="relative">
          <input
            type="text"
            id="nomCommune"
            name="nomCommune"
            value={formData.nomCommune}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-dark-700 dark:border-gray-600 dark:text-white"
            placeholder="Entrez le nom de votre commune"
            required
          />
          <Home className="absolute right-3 top-3 text-gray-400" size={18} />
        </div>
      </div>
      <Button
        type="submit"
        disabled={isLoading}
        className={`w-full py-3 ${isLoading ? 'bg-gray-400' : 'bg-primary-600 hover:bg-primary-700'}`}
      >
        {isLoading ? <LoadingSkeleton count={1} className="h-4 w-20 mx-auto" /> : "S'inscrire"}
      </Button>
    </form>
  );
};

export default RegisterForm;

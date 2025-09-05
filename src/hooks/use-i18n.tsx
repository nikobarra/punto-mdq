"use client";

import React, { createContext, useContext, useState, ReactNode, useMemo } from 'react';

type Language = 'en' | 'es';

type Translations = {
  [key: string]: string | Translations;
}

const translations: { [key in Language]: Translations } = {
  en: {
    header: {
      title: "Mar del Plata Explorer",
      activities: "Activities",
      providerDashboard: "Provider Dashboard",
      login: "Log In",
      signup: "Sign Up",
    },
    home: {
      title: "Discover Mar del Plata",
      subtitle: "Your ultimate guide to the most exciting tours and activities in the Pearl of the Atlantic.",
      exploreButton: "Explore Activities",
      experiencesTitle: "Available Experiences",
    },
    login: {
      title: "Login",
      description: "Use a mock account to sign in.",
      emailLabel: "Email",
      passwordLabel: "Password",
      roleLabel: "Role",
      touristRole: "Tourist",
      providerRole: "Provider",
      signInButton: "Sign in",
      signupPrompt: "Don't have an account?",
      signupLink: "Sign up",
      successTitle: "Login Successful",
      successDescription: "Welcome back!",
      errorTitle: "Login Failed",
    },
    signup: {
      title: "Sign Up",
      description: "Create your account to discover amazing experiences.",
      nameLabel: "Name",
      createButton: "Create account",
      loginPrompt: "Already have an account?",
      successTitle: "Account Created",
      successDescription: "You can now log in.",
      errorTitle: "Signup Failed",
    },
    activityCard: {
      showDetails: "Show Details",
      perPerson: "per person",
      providedBy: "Provided by",
    },
    categories: {
      adventure: "Adventure",
      culture: "Culture",
      nature: "Nature",
      food: "Food",
    },
    userNav: {
        profile: "Profile",
        logout: "Log out",
    },
    providerPage: {
        title: "Provider Dashboard",
        welcome: "Welcome",
        managePrompt: "Here you can manage your experiences.",
        addExperienceTitle: "Add New Experience",
        addExperienceDescription: "Fill out the form below to add a new activity to the marketplace.",
        loading: "Loading and verifying access...",
    },
    recommendationEngine: {
        cantDecide: "Can't Decide?",
        description: "Let our AI guide help you find the perfect experience. Tell us what you're looking for!",
        button: "Find Activities for Me",
        dialogTitle: "Personalized Recommendations",
        dialogDescription: "Describe your interests, mood, or anything that comes to mind. For example: \"I want a relaxing day with beautiful views\" or \"Something adventurous for a family with kids\".",
        placeholder: "e.g., I'm looking for a fun activity for a couple who loves food and history...",
        alertTitle: "Our Suggestions For You!",
        generating: "Generating...",
        getRecommendations: "Get Recommendations",
    },
  },
  es: {
    header: {
      title: "Explorador Mar del Plata",
      activities: "Actividades",
      providerDashboard: "Panel de Proveedor",
      login: "Iniciar Sesión",
      signup: "Registrarse",
    },
    home: {
      title: "Descubre Mar del Plata",
      subtitle: "Tu guía definitiva de los tours y actividades más emocionantes en la Perla del Atlántico.",
      exploreButton: "Explorar Actividades",
      experiencesTitle: "Experiencias Disponibles",
    },
    login: {
      title: "Iniciar Sesión",
      description: "Usa una cuenta de prueba para iniciar sesión.",
      emailLabel: "Correo Electrónico",
      passwordLabel: "Contraseña",
      roleLabel: "Rol",
      touristRole: "Turista",
      providerRole: "Proveedor",
      signInButton: "Iniciar sesión",
      signupPrompt: "¿No tienes una cuenta?",
      signupLink: "Regístrate",
      successTitle: "Inicio de Sesión Exitoso",
      successDescription: "¡Bienvenido de nuevo!",
      errorTitle: "Error al Iniciar Sesión",
    },
    signup: {
      title: "Registrarse",
      description: "Crea tu cuenta para descubrir experiencias increíbles.",
      nameLabel: "Nombre",
      createButton: "Crear cuenta",
      loginPrompt: "¿Ya tienes una cuenta?",
      successTitle: "Cuenta Creada",
      successDescription: "Ahora puedes iniciar sesión.",
      errorTitle: "Error al Registrarse",
    },
    activityCard: {
      showDetails: "Mostrar Detalles",
      perPerson: "por persona",
      providedBy: "Proporcionado por",
    },
    categories: {
      adventure: "Aventura",
      culture: "Cultura",
      nature: "Naturaleza",
      food: "Comida",
    },
    userNav: {
        profile: "Perfil",
        logout: "Cerrar sesión",
    },
    providerPage: {
        title: "Panel de Proveedor",
        welcome: "Bienvenido",
        managePrompt: "Aquí puedes gestionar tus experiencias.",
        addExperienceTitle: "Añadir Nueva Experiencia",
        addExperienceDescription: "Completa el siguiente formulario para añadir una nueva actividad al mercado.",
        loading: "Cargando y verificando acceso...",
    },
    recommendationEngine: {
        cantDecide: "¿No puedes decidir?",
        description: "¡Deja que nuestro guía de IA te ayude a encontrar la experiencia perfecta. Dinos qué estás buscando!",
        button: "Encuentra Actividades para Mí",
        dialogTitle: "Recomendaciones Personalizadas",
        dialogDescription: "Describe tus intereses, estado de ánimo o cualquier cosa que se te ocurra. Por ejemplo: \"Quiero un día relajante con vistas hermosas\" o \"Algo aventurero para una familia con niños\".",
        placeholder: "p. ej., Busco una actividad divertida para una pareja amante de la comida y la historia...",
        alertTitle: "¡Nuestras Sugerencias Para Ti!",
        generating: "Generando...",
        getRecommendations: "Obtener Recomendaciones",
    },
  }
};


type I18nContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('es');

  const t = (key: string): string => {
    const keys = key.split('.');
    let result: any = translations[language];
    for (const k of keys) {
      result = result?.[k];
    }
    return result || key;
  };

  const value = useMemo(() => ({
    language,
    setLanguage,
    t,
  }), [language]);

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}

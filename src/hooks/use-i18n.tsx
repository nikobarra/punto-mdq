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
      description: "Enter your email below to login to your account. For this demo, no password is required.",
      emailLabel: "Email",
      roleLabel: "Role",
      touristRole: "Tourist",
      providerRole: "Provider",
      signInButton: "Sign in",
      signupPrompt: "Don't have an account?",
      signupLink: "Sign up",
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
    }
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
      description: "Ingresa tu correo electrónico a continuación para iniciar sesión en tu cuenta. Para esta demostración, no se requiere contraseña.",
      emailLabel: "Correo Electrónico",
      roleLabel: "Rol",
      touristRole: "Turista",
      providerRole: "Proveedor",
      signInButton: "Iniciar sesión",
      signupPrompt: "¿No tienes una cuenta?",
      signupLink: "Regístrate",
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
    }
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

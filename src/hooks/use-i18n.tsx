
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
      exploreTitle: "Explore Experiences",
      exploreSubtitle: "Find your next adventure in Mar del Plata. Filter by category, rating, or search by name.",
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
      passwordLengthError: "Password should be at least 6 characters.",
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
        addExperienceButton: "Add Experience",
        form: {
            title: "Activity Title",
            title_placeholder: "e.g., Coastal Kayaking Adventure",
            description: "Full Description",
            description_placeholder: "Tell potential customers all about the experience.",
            images: "Images",
            images_description: "Upload one or more images for your activity (max 5MB each).",
            latitude: "Latitude",
            longitude: "Longitude",
            price: "Price (USD)",
            category: "Category",
            category_placeholder: "Select a category",
            adventure: "Adventure",
            culture: "Culture",
            nature: "Nature",
            food: "Food",
            success: "Experience Added!",
            success_description: "Your new activity is now live on the marketplace.",
            auth_error: "Authentication Error",
            auth_error_description: "You must be a logged-in provider to add an experience.",
            error: "Error",
            error_description: "There was a problem adding your experience.",
            submitting: "Submitting...",
        }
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
    profile: {
      title: 'My Profile',
      description: 'Update your personal information and preferences.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g., John Doe',
      streetLabel: 'Street',
      streetPlaceholder: 'e.g., Main St',
      streetNumberLabel: 'Number',
      streetNumberPlaceholder: 'e.g., 123',
      departmentLabel: 'Apt / Department',
      departmentPlaceholder: 'e.g., 3B',
      cityLabel: 'City',
      cityPlaceholder: 'e.g., Anytown',
      provinceLabel: 'State / Province',
      provincePlaceholder: 'e.g., California',
      postalCodeLabel: 'Postal Code',
      postalCodePlaceholder: 'e.g., 90210',
      countryLabel: 'Country',
      countryPlaceholder: 'e.g., USA',
      phoneLabel: 'Contact Phone',
      phonePlaceholder: 'e.g., +1 555-123-4567',
      ageLabel: 'Age',
      maritalStatusLabel: 'Marital Status',
      maritalStatusPlaceholder: 'Select your status',
      single: 'Single',
      married: 'Married',
      other: 'Other',
      preferencesLabel: 'My Interests & Preferences',
      preferencesPlaceholder: 'e.g., I love hiking, trying new foods, and visiting historical museums...',
      saveButton: 'Save Changes',
      saving: 'Saving...',
      updateSuccessTitle: 'Profile Updated',
      updateSuccessDescription: 'Your information has been saved successfully.',
      updateErrorTitle: 'Update Failed',
      notAuthenticated: 'You must be logged in to update your profile.',
      loading: "Loading your profile...",
      uploadButton: 'Change Avatar',
      uploading: 'Uploading...',
      uploadHint: 'Max 2MB. JPG, PNG, GIF.',
      uploadSuccessTitle: 'Avatar Updated',
      uploadSuccessDescription: 'Your new avatar is ready. Save your changes to make it permanent.',
      uploadErrorTitle: 'Upload Failed',
      fileSizeError: 'File is too large. Max 2MB.',
    },
    filters: {
      searchLabel: "Search by name",
      searchPlaceholder: "e.g., Kayaking",
      categoryLabel: "Category",
      categoryPlaceholder: "Filter by category",
      allCategories: "All Categories",
      ratingLabel: "Rating",
      ratingPlaceholder: "Filter by rating",
      anyRating: "Any Rating",
      rating4plus: "4 stars & up",
      rating3plus: "3 stars & up",
      rating2plus: "2 stars & up",
      noResults: "No experiences found matching your criteria.",
    },
    experienceDetail: {
      notFound: "Experience not found.",
      about: "About this experience",
      details: "Details",
      bookTitle: "Book this experience",
      selectDate: "Select a date",
      selectTime: "Select a time slot",
      selectPax: "Number of people",
      totalPrice: "Total price",
      bookButton: "Book Now",
      bookingSuccessTitle: "Booking Confirmed!",
      bookingSuccessDescription: "Your experience is booked. Check your profile for details.",
      bookingErrorTitle: "Booking Failed",
      bookingErrorDescription: "There was an error processing your booking. Please try again.",
      loginToBook: "Log in to book",
      noSlots: "No available time slots for this day.",
      pax: "people",
      pickADate: "Pick a date",
    },
    seeder: {
      title: "Welcome to Mar del Plata Explorer!",
      description: "Your database is currently empty. Click the button below to populate it with sample experiences and get started.",
      button: "Populate Database",
      pending: "Populating...",
      successTitle: "Database Seeded!",
      successDescription: "{count} sample experiences have been added.",
      errorTitle: "Seeding Failed",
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
      exploreTitle: "Explorar Experiencias",
      exploreSubtitle: "Encuentra tu próxima aventura en Mar del Plata. Filtra por categoría, calificación o busca por nombre.",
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
      passwordLengthError: "La contraseña debe tener al menos 6 caracteres.",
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
        addExperienceButton: "Añadir Experiencia",
        form: {
            title: "Título de la Actividad",
            title_placeholder: "ej., Aventura Costera en Kayak",
            description: "Descripción Completa",
            description_placeholder: "Cuenta a los clientes todo sobre la experiencia.",
            images: "Imágenes",
            images_description: "Sube una o más imágenes para tu actividad (máx. 5MB cada una).",
            latitude: "Latitud",
            longitude: "Longitud",
            price: "Precio (USD)",
            category: "Categoría",
            category_placeholder: "Selecciona una categoría",
            adventure: "Aventura",
            culture: "Cultura",
            nature: "Naturaleza",
            food: "Comida",
            success: "¡Experiencia Añadida!",
            success_description: "Tu nueva actividad ya está disponible en el mercado.",
            auth_error: "Error de Autenticación",
            auth_error_description: "Debes ser un proveedor autenticado para añadir una experiencia.",
            error: "Error",
            error_description: "Hubo un problema al añadir tu experiencia.",
            submitting: "Enviando...",
        }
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
    profile: {
      title: 'Mi Perfil',
      description: 'Actualiza tu información personal y tus preferencias.',
      fullNameLabel: 'Nombre Completo',
      fullNamePlaceholder: 'p. ej., Juan Pérez',
      streetLabel: 'Calle',
      streetPlaceholder: 'p. ej., Av. Colón',
      streetNumberLabel: 'Altura',
      streetNumberPlaceholder: 'p. ej., 1234',
      departmentLabel: 'Dpto / Departamento',
      departmentPlaceholder: 'p. ej., 3B',
      cityLabel: 'Ciudad',
      cityPlaceholder: 'p. ej., Mar del Plata',
      provinceLabel: 'Provincia',
      provincePlaceholder: 'p. ej., Buenos Aires',
      postalCodeLabel: 'Código Postal',
      postalCodePlaceholder: 'p. ej., B7600',
      countryLabel: 'País',
      countryPlaceholder: 'p. ej., Argentina',
      phoneLabel: 'Teléfono de Contacto',
      phonePlaceholder: 'p. ej., +54 9 223 123-4567',
      ageLabel: 'Edad',
      maritalStatusLabel: 'Estado Civil',
      maritalStatusPlaceholder: 'Selecciona tu estado',
      single: 'Soltero/a',
      married: 'Casado/a',
      other: 'Otro',
      preferencesLabel: 'Mis Intereses y Preferencias',
      preferencesPlaceholder: 'p. ej., Me encanta el senderismo, probar comidas nuevas y visitar museos históricos...',
      saveButton: 'Guardar Cambios',
      saving: 'Guardando...',
      updateSuccessTitle: 'Perfil Actualizado',
      updateSuccessDescription: 'Tu información ha sido guardada exitosamente.',
      updateErrorTitle: 'Error al Actualizar',
      notAuthenticated: 'Debes iniciar sesión para actualizar tu perfil.',
      loading: "Cargando tu perfil...",
      uploadButton: 'Cambiar Avatar',
      uploading: 'Subiendo...',
      uploadHint: 'Máx 2MB. JPG, PNG, GIF.',
      uploadSuccessTitle: 'Avatar Actualizado',
      uploadSuccessDescription: 'Tu nuevo avatar está listo. Guarda los cambios para hacerlo permanente.',
      uploadErrorTitle: 'Error al Subir',
      fileSizeError: 'El archivo es muy grande. Máximo 2MB.',
    },
    filters: {
      searchLabel: "Buscar por nombre",
      searchPlaceholder: "p. ej., Kayak",
      categoryLabel: "Categoría",
      categoryPlaceholder: "Filtrar por categoría",
      allCategories: "Todas las categorías",
      ratingLabel: "Calificación",
      ratingPlaceholder: "Filtrar por calificación",
      anyRating: "Cualquier calificación",
      rating4plus: "4 estrellas o más",
      rating3plus: "3 estrellas o más",
      rating2plus: "2 estrellas o más",
      noResults: "No se encontraron experiencias que coincidan con tus criterios.",
    },
    experienceDetail: {
      notFound: "Experiencia no encontrada.",
      about: "Sobre esta experiencia",
      details: "Detalles",
      bookTitle: "Reservar esta experiencia",
      selectDate: "Selecciona una fecha",
      selectTime: "Selecciona un horario",
      selectPax: "Cantidad de personas",
      totalPrice: "Precio total",
      bookButton: "Reservar ahora",
      bookingSuccessTitle: "¡Reserva Confirmada!",
      bookingSuccessDescription: "Tu experiencia ha sido reservada. Revisa tu perfil para ver los detalles.",
      bookingErrorTitle: "Error en la Reserva",
      bookingErrorDescription: "Ocurrió un error al procesar tu reserva. Por favor, inténtalo de nuevo.",
      loginToBook: "Inicia sesión para reservar",
      noSlots: "No hay horarios disponibles para este día.",
      pax: "personas",
      pickADate: "Elige una fecha",
    },
    seeder: {
      title: "¡Bienvenido a Explorador Mar del Plata!",
      description: "Tu base de datos está actualmente vacía. Haz clic en el botón de abajo para poblarla con experiencias de ejemplo y comenzar.",
      button: "Poblar Base de Datos",
      pending: "Poblando...",
      successTitle: "¡Base de Datos Poblada!",
      successDescription: "Se han añadido {count} experiencias de ejemplo.",
      errorTitle: "Error al Poblar",
    }
  }
};


type I18nContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('es');

  const t = (key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let result: any = translations[language];
    for (const k of keys) {
      result = result?.[k];
    }

    if (result && typeof result === 'string' && params) {
        return Object.entries(params).reduce((acc, [key, value]) => {
            return acc.replace(`{${key}}`, String(value));
        }, result);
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

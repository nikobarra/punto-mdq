import type { Activity } from './types';

export const activities: Activity[] = [
  {
    id: '1',
    title: {
      en: 'Surfing Lessons at Playa Grande',
      es: 'Clases de Surf en Playa Grande',
    },
    shortDescription: {
      en: 'Catch the waves with professional instructors.',
      es: 'Atrapa las olas con instructores profesionales.',
    },
    longDescription: {
      en: 'Whether you are a beginner or looking to improve your skills, our certified instructors at Playa Grande will provide you with a safe and fun surfing experience. All equipment is included.',
      es: 'Tanto si eres principiante como si buscas mejorar tus habilidades, nuestros instructores certificados en Playa Grande te proporcionarán una experiencia de surf segura y divertida. Todo el equipo está incluido.',
    },
    image: 'https://picsum.photos/600/400',
    imageHint: 'surfing beach',
    location: 'Playa Grande, Mar del Plata',
    price: 50,
    schedule: {
      en: 'Daily, 9:00 AM - 5:00 PM',
      es: 'Diario, 9:00 AM - 5:00 PM',
    },
    provider: 'Ocean Surf School',
    category: 'Adventure',
  },
  {
    id: '2',
    title: {
      en: 'Historic Port Walking Tour',
      es: 'Tour a Pie por el Puerto Histórico',
    },
    shortDescription: {
      en: 'Discover the heart of Mar del Plata’s fishing industry.',
      es: 'Descubre el corazón de la industria pesquera de Mar del Plata.',
    },
    longDescription: {
      en: 'Join us for a guided walk through the vibrant and bustling port of Mar del Plata. Learn about its history, see the sea lions colony, and taste fresh seafood at a local eatery.',
      es: 'Acompáñanos en un paseo guiado por el vibrante y bullicioso puerto de Mar del Plata. Aprende sobre su historia, observa la colonia de lobos marinos y prueba mariscos frescos en un restaurante local.',
    },
    image: 'https://picsum.photos/600/400',
    imageHint: 'fishing port',
    location: 'Puerto de Mar del Plata',
    price: 25,
    schedule: {
      en: 'Tuesdays & Thursdays, 10:00 AM',
      es: 'Martes y Jueves, 10:00 AM',
    },
    provider: 'MDQ History Guides',
    category: 'Culture',
  },
  {
    id: '3',
    title: {
      en: 'Sierra de los Padres Day Trip',
      es: 'Excursión de un Día a Sierra de los Padres',
    },
    shortDescription: {
      en: 'A relaxing escape to the serene countryside.',
      es: 'Una escapada relajante al sereno campo.',
    },
    longDescription: {
      en: 'Escape the city for a day and enjoy the picturesque landscapes of Sierra de los Padres. We will visit the Gruta de los Pañuelos, enjoy a traditional Argentine asado, and have time for leisurely walks.',
      es: 'Escápate de la ciudad por un día y disfruta de los pintorescos paisajes de Sierra de los Padres. Visitaremos la Gruta de los Pañuelos, disfrutaremos de un asado tradicional argentino y tendremos tiempo para paseos tranquilos.',
    },
    image: 'https://picsum.photos/600/400',
    imageHint: 'green hills',
    location: 'Sierra de los Padres',
    price: 80,
    schedule: {
      en: 'Saturdays, 9:00 AM - 6:00 PM',
      es: 'Sábados, 9:00 AM - 6:00 PM',
    },
    provider: 'Pampas Tours',
    category: 'Nature',
  },
  {
    id: '4',
    title: {
      en: 'Gastronomic Tour: Local Flavors',
      es: 'Tour Gastronómico: Sabores Locales',
    },
    shortDescription: {
      en: 'Taste the best of Mar del Plata’s cuisine.',
      es: 'Prueba lo mejor de la cocina de Mar del Plata.',
    },
    longDescription: {
      en: 'A culinary journey through the city’s best spots. This tour includes visits to a craft beer brewery, a traditional alfajor factory, and a dinner at a top-rated seafood restaurant.',
      es: 'Un viaje culinario por los mejores lugares de la ciudad. Este tour incluye visitas a una cervecería artesanal, una fábrica de alfajores tradicionales y una cena en un restaurante de mariscos de primera categoría.',
    },
    image: 'https://picsum.photos/600/400',
    imageHint: 'delicious food',
    location: 'Varios lugares',
    price: 120,
    schedule: {
      en: 'Fridays, 6:00 PM',
      es: 'Viernes, 6:00 PM',
    },
    provider: 'Foodie Adventures',
    category: 'Food',
  },
  {
    id: '5',
    title: {
      en: 'Coastal Kayaking Adventure',
      es: 'Aventura en Kayak por la Costa',
    },
    shortDescription: {
      en: 'Explore the coastline from a unique perspective.',
      es: 'Explora la costa desde una perspectiva única.',
    },
    longDescription: {
      en: 'Paddle along the beautiful cliffs and beaches of Mar del Plata. This guided kayak tour is suitable for all levels and offers a chance to see the city’s skyline from the water.',
      es: 'Rema a lo largo de los hermosos acantilados y playas de Mar del Plata. Este tour guiado en kayak es apto para todos los niveles y ofrece la oportunidad de ver el horizonte de la ciudad desde el agua.',
    },
    image: 'https://picsum.photos/600/400',
    imageHint: 'kayaking ocean',
    location: 'Playa Varese',
    price: 60,
    schedule: {
      en: 'Daily, 10:00 AM & 3:00 PM',
      es: 'Diario, 10:00 AM & 3:00 PM',
    },
    provider: 'Atlantic Paddlers',
    category: 'Adventure',
  },
  {
    id: '6',
    title: {
      en: 'Torreón del Monje Visit',
      es: 'Visita al Torreón del Monje',
    },
    shortDescription: {
      en: 'Step into a fairytale castle by the sea.',
      es: 'Entra en un castillo de cuento de hadas junto al mar.',
    },
    longDescription: {
      en: 'Explore the iconic Torreón del Monje, a gothic-style castle with panoramic ocean views. Learn about its legends and enjoy a coffee at its exclusive seaside confitería.',
      es: 'Explora el icónico Torreón del Monje, un castillo de estilo gótico con vistas panorámicas al océano. Aprende sobre sus leyendas y disfruta de un café en su exclusiva confitería junto al mar.',
    },
    image: 'https://picsum.photos/600/400',
    imageHint: 'historic castle',
    location: 'Paseo Jesús de Galíndez',
    price: 15,
    schedule: {
      en: 'Daily, 10:00 AM - 8:00 PM',
      es: 'Diario, 10:00 AM - 8:00 PM',
    },
    provider: 'Torreón del Monje',
    category: 'Culture',
  },
];

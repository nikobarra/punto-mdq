

import { GeoPoint } from 'firebase/firestore';
import type { ScheduleEntry } from './types';

// --- USUARIOS TURISTAS ---
export const seedUsers = [
  {
    uid: 'user_01_fictional_carlos_gomez',
    type: 'tourist' as const,
    name: 'CARLOS GOMEZ',
    fullName: 'CARLOS GOMEZ',
    email: 'carlos.gomez@example.com',
    photoURL: 'https://picsum.photos/seed/carlos/200/200',
    age: 34,
    maritalStatus: 'married' as const,
    phone: '5492235550101',
    street: 'AVENIDA COLON',
    streetNumber: '1500',
    department: '5 A',
    city: 'MAR DEL PLATA',
    province: 'BUENOS AIRES',
    postalCode: 'B7600',
    country: 'ARGENTINA',
    preferences: 'Busco aventuras al aire libre y buena comida. Me encanta el surf y probar platos locales de mariscos.'
  },
  {
    uid: 'user_02_fictional_ana_fernandez',
    type: 'tourist' as const,
    name: 'ANA FERNANDEZ',
    fullName: 'ANA FERNANDEZ',
    email: 'ana.fernandez@example.com',
    photoURL: 'https://picsum.photos/seed/ana/200/200',
    age: 28,
    maritalStatus: 'single' as const,
    phone: '549115550102',
    street: 'GUEMES',
    streetNumber: '3210',
    department: '',
    city: 'BUENOS AIRES',
    province: 'BUENOS AIRES',
    postalCode: 'C1425',
    country: 'ARGENTINA',
    preferences: 'Me interesa la cultura y la historia. Disfruto de los museos, la arquitectura y los paseos tranquilos por la ciudad.'
  },
  {
    uid: 'user_03_fictional_laura_smith',
    type: 'tourist' as const,
    name: 'LAURA SMITH',
    fullName: 'LAURA SMITH',
    email: 'laura.smith@example.com',
    photoURL: 'https://picsum.photos/seed/laura/200/200',
    age: 45,
    maritalStatus: 'married' as const,
    phone: '14155550103',
    street: 'MISSION ST',
    streetNumber: '850',
    department: '',
    city: 'SAN FRANCISCO',
    province: 'CALIFORNIA',
    postalCode: '94103',
    country: 'USA',
    preferences: 'Traveling with my family, including two teenagers. We are looking for activities that everyone can enjoy, maybe something related to nature and animals.'
  },
  {
    uid: 'user_04_fictional_pedro_rodrigues',
    type: 'tourist' as const,
    name: 'PEDRO RODRIGUES',
    fullName: 'PEDRO RODRIGUES',
    email: 'pedro.rodrigues@example.com',
    photoURL: 'https://picsum.photos/seed/pedro/200/200',
    age: 25,
    maritalStatus: 'single' as const,
    phone: '5521999990104',
    street: 'AVENIDA ATLANTICA',
    streetNumber: '1702',
    department: '1001',
    city: 'RIO DE JANEIRO',
    province: 'RIO DE JANEIRO',
    postalCode: '22021001',
    country: 'BRASIL',
    preferences: 'Viajo solo y busco relajarme. Me gustan las playas, los buenos paisajes para sacar fotos y la música tranquila.'
  },
  {
    uid: 'user_05_fictional_sofia_lopez',
    type: 'tourist' as const,
    name: 'SOFIA LOPEZ',
    fullName: 'SOFIA LOPEZ',
    email: 'sofia.lopez@example.com',
    photoURL: 'https://picsum.photos/seed/sofia/200/200',
    age: 31,
    maritalStatus: 'other' as const,
    phone: '34915550105',
    street: 'GRAN VIA',
    streetNumber: '28',
    department: '4 IZQ',
    city: 'MADRID',
    province: 'MADRID',
    postalCode: '28013',
    country: 'ESPAÑA',
    preferences: 'Me encanta el arte y la gastronomía. Quiero probar los mejores restaurantes de la ciudad y visitar galerías de arte locales.'
  }
];

// --- PROVEEDORES ---
export const seedProviders = [
  {
    uid: 'provider_01_surf_explorers',
    type: 'provider' as const,
    name: 'Surf Explorers MDQ',
    email: 'surfexplorers@example.com',
    photoURL: 'https://picsum.photos/seed/surf/200/200',
  },
  {
    uid: 'provider_02_sierra_trekkers',
    type: 'provider' as const,
    name: 'Sierra Trekkers',
    email: 'sierratrekkers@example.com',
    photoURL: 'https://picsum.photos/seed/sierra/200/200',
  },
  {
    uid: 'provider_03_gastro_tours',
    type: 'provider' as const,
    name: 'GastroTours del Puerto',
    email: 'gastrotours@example.com',
    photoURL: 'https://picsum.photos/seed/gastro/200/200',
  },
  {
    uid: 'provider_04_arte_urbano',
    type: 'provider' as const,
    name: 'MDQ Arte Urbano',
    email: 'arteurbano@example.com',
    photoURL: 'https://picsum.photos/seed/arte/200/200',
  },
  {
    uid: 'provider_05_mar_adentro',
    type: 'provider' as const,
    name: 'Mar Adentro Paseos',
    email: 'maradentro@example.com',
    photoURL: 'https://picsum.photos/seed/paseos/200/200',
  }
];


// --- EXPERIENCIAS ---
export const seedExperiences = [
  // --- Experiencias de Surf Explorers MDQ ---
  {
    nombre: { en: 'Beginner Surf Class', es: 'Clase de Surf para Principiantes' },
    descripcion: { 
      en: 'Learn the basics of surfing on the iconic beaches of Mar del Plata. Includes board, wetsuit, and a 2-hour lesson with certified instructors.',
      es: 'Aprende los fundamentos del surf en las playas icónicas de Mar del Plata. Incluye tabla, traje de neopreno y una clase de 2 horas con instructores certificados.'
    },
    imagenes: ['https://picsum.photos/seed/surf1/600/400', 'https://picsum.photos/seed/surf2/600/400'],
    imageHints: ['surfing lesson', 'people surfing'],
    categoria: ['Adventure'],
    ubicacion: new GeoPoint(-38.0365, -57.5332), // Playa Grande
    calificacion_promedio: 4.8,
    providerId: 'provider_01_surf_explorers',
    providerName: 'Surf Explorers MDQ',
    price: 45.00,
    schedule: [
      { days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], startTime: '10:00', endTime: '12:00' },
      { days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], startTime: '15:00', endTime: '17:00' }
    ] as ScheduleEntry[]
  },
  {
    nombre: { en: 'Advanced Surf Clinic', es: 'Clínica de Surf Avanzado' },
    descripcion: {
      en: 'Perfect your technique with personalized coaching. Focus on wave reading, maneuvers, and competition strategies. For experienced surfers.',
      es: 'Perfecciona tu técnica con entrenamiento personalizado. Foco en lectura de olas, maniobras y estrategias de competición. Para surfistas con experiencia.'
    },
    imagenes: ['https://picsum.photos/seed/surf3/600/400', 'https://picsum.photos/seed/surf4/600/400'],
    imageHints: ['advanced surfing', 'big wave'],
    categoria: ['Adventure'],
    ubicacion: new GeoPoint(-38.0571, -57.5218), // Playa Varese
    calificacion_promedio: 4.9,
    providerId: 'provider_01_surf_explorers',
    providerName: 'Surf Explorers MDQ',
    price: 60.00,
    schedule: [
      { days: ['tuesday', 'thursday'], startTime: '09:00', endTime: '11:00' }
    ] as ScheduleEntry[]
  },
  {
    nombre: { en: 'Stand Up Paddle Boarding Tour', es: 'Tour de Stand Up Paddle' },
    descripcion: {
      en: 'Enjoy a calm morning paddling along the coast, discovering hidden views and marine life. All equipment included.',
      es: 'Disfruta de una mañana tranquila remando por la costa, descubriendo vistas ocultas y vida marina. Todo el equipo está incluido.'
    },
    imagenes: ['https://picsum.photos/seed/sup1/600/400', 'https://picsum.photos/seed/sup2/600/400'],
    imageHints: ['paddle boarding', 'calm sea'],
    categoria: ['Adventure', 'Nature'],
    ubicacion: new GeoPoint(-38.0365, -57.5332), // Playa Grande
    calificacion_promedio: 4.7,
    providerId: 'provider_01_surf_explorers',
    providerName: 'Surf Explorers MDQ',
    price: 35.00,
    schedule: [
       { days: ['saturday', 'sunday'], startTime: '09:00', endTime: '11:00' }
    ] as ScheduleEntry[]
  },

  // --- Experiencias de Sierra Trekkers ---
  {
    nombre: { en: 'Sierra de los Padres Hiking', es: 'Trekking en Sierra de los Padres' },
    descripcion: {
      en: 'A half-day trekking adventure through the hills of Sierra de los Padres. Enjoy panoramic views and learn about the local flora and fauna. Moderate difficulty.',
      es: 'Una aventura de trekking de medio día por las sierras. Disfruta de vistas panorámicas y aprende sobre la flora y fauna local. Dificultad moderada.'
    },
    imagenes: ['https://picsum.photos/seed/sierra1/600/400', 'https://picsum.photos/seed/sierra2/600/400', 'https://picsum.photos/seed/sierra3/600/400'],
    imageHints: ['mountain hiking', 'panoramic view'],
    categoria: ['Nature', 'Adventure'],
    ubicacion: new GeoPoint(-37.9501, -57.7533), // Sierra de los Padres
    calificacion_promedio: 4.9,
    providerId: 'provider_02_sierra_trekkers',
    providerName: 'Sierra Trekkers',
    price: 50.00,
    schedule: [
       { days: ['saturday', 'sunday'], startTime: '09:00', endTime: '13:00' }
    ] as ScheduleEntry[]
  },
  {
    nombre: { en: 'Laguna de los Padres Kayak & Picnic', es: 'Kayak y Picnic en Laguna de los Padres' },
    descripcion: {
      en: 'A relaxing day kayaking on the calm waters of the lagoon, followed by a delicious artisan picnic on the shore. Perfect for families.',
      es: 'Un día relajante de kayak en las aguas calmas de la laguna, seguido de un delicioso picnic artesanal en la orilla. Perfecto para familias.'
    },
    imagenes: ['https://picsum.photos/seed/laguna1/600/400', 'https://picsum.photos/seed/laguna2/600/400'],
    imageHints: ['lake kayak', 'picnic basket'],
    categoria: ['Nature', 'Food'],
    ubicacion: new GeoPoint(-37.9410, -57.7340), // Laguna de los Padres
    calificacion_promedio: 4.8,
    providerId: 'provider_02_sierra_trekkers',
    providerName: 'Sierra Trekkers',
    price: 65.00,
    schedule: [
       { days: ['friday', 'saturday'], startTime: '11:00', endTime: '15:00' }
    ] as ScheduleEntry[]
  },

  // --- Experiencias de GastroTours del Puerto ---
  {
    nombre: { en: 'Port Seafood Tour', es: 'Tour Gastronómico del Puerto' },
    descripcion: {
      en: 'Discover the heart of Mar del Plata\'s fishing industry. This tour includes a walk through the port, a visit to the sea lion colony, and a tasting of fresh fried seafood.',
      es: 'Descubre el corazón de la industria pesquera de Mar del Plata. Incluye un paseo por el puerto, visita a la lobería y una degustación de frutos de mar fritos.'
    },
    imagenes: ['https://picsum.photos/seed/puerto1/600/400', 'https://picsum.photos/seed/puerto2/600/400', 'https://picsum.photos/seed/puerto3/600/400'],
    imageHints: ['fishing boats', 'fried calamari'],
    categoria: ['Food', 'Culture'],
    ubicacion: new GeoPoint(-38.0232, -57.5369), // Puerto de Mar del Plata
    calificacion_promedio: 4.7,
    providerId: 'provider_03_gastro_tours',
    providerName: 'GastroTours del Puerto',
    price: 40.00,
    schedule: [
      { days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], startTime: '11:00', endTime: '13:00' }
    ] as ScheduleEntry[]
  },
  {
    nombre: { en: 'Craft Beer & Local Bites', es: 'Cerveza Artesanal y Picada Local' },
    descripcion: {
      en: 'Mar del Plata is a craft beer capital. Visit three of the best local breweries, taste different styles of beer, and pair them with a traditional Argentine "picada".',
      es: 'Mar del Plata es capital de la cerveza artesanal. Visita tres de las mejores cervecerías locales, prueba diferentes estilos y acompáñalos con una picada tradicional.'
    },
    imagenes: ['https://picsum.photos/seed/cerveza1/600/400', 'https://picsum.photos/seed/cerveza2/600/400'],
    imageHints: ['craft beer', 'charcuterie board'],
    categoria: ['Food'],
    ubicacion: new GeoPoint(-38.0004, -57.5583), // Güemes area
    calificacion_promedio: 4.9,
    providerId: 'provider_03_gastro_tours',
    providerName: 'GastroTours del Puerto',
    price: 55.00,
    schedule: [
       { days: ['wednesday', 'thursday', 'friday', 'saturday'], startTime: '19:00', endTime: '21:30' }
    ] as ScheduleEntry[]
  },
    {
    nombre: { en: 'Churro Making Workshop', es: 'Taller de Elaboración de Churros' },
    descripcion: {
      en: 'Learn the secret of the famous Argentine churros. In this hands-on workshop, you will learn to prepare the dough, fry them, and fill them with dulce de leche.',
      es: 'Aprende el secreto de los famosos churros argentinos. En este taller práctico, aprenderás a preparar la masa, freírlos y rellenarlos con dulce de leche.'
    },
    imagenes: ['https://picsum.photos/seed/churros1/600/400', 'https://picsum.photos/seed/churros2/600/400'],
    imageHints: ['churros dulce', 'cooking workshop'],
    categoria: ['Food', 'Culture'],
    ubicacion: new GeoPoint(-38.0004, -57.5583), // Downtown
    calificacion_promedio: 4.6,
    providerId: 'provider_03_gastro_tours',
    providerName: 'GastroTours del Puerto',
    price: 30.00,
    schedule: [
       { days: ['monday'], startTime: '16:00', endTime: '18:00' }
    ] as ScheduleEntry[]
  },

  // --- Experiencias de MDQ Arte Urbano ---
  {
    nombre: { en: 'Street Art & Graffiti Tour', es: 'Tour de Arte Urbano y Graffiti' },
    descripcion: {
      en: 'Explore the vibrant street art scene of Mar del Plata. A walking tour to discover hidden murals and learn about the artists behind them.',
      es: 'Explora la vibrante escena de arte callejero de Mar del Plata. Un tour a pie para descubrir murales escondidos y aprender sobre los artistas que los crearon.'
    },
    imagenes: ['https://picsum.photos/seed/mural1/600/400', 'https://picsum.photos/seed/mural2/600/400'],
    imageHints: ['street art', 'graffiti wall'],
    categoria: ['Culture'],
    ubicacion: new GeoPoint(-38.0123, -57.5451), // Multiple locations
    calificacion_promedio: 4.8,
    providerId: 'provider_04_arte_urbano',
    providerName: 'MDQ Arte Urbano',
    price: 25.00,
    schedule: [
       { days: ['saturday'], startTime: '16:00', endTime: '18:30' }
    ] as ScheduleEntry[]
  },
  {
    nombre: { en: 'Villa Victoria Ocampo Cultural Visit', es: 'Visita Cultural a Villa Victoria Ocampo' },
    descripcion: {
      en: 'Visit the historic mansion of the writer Victoria Ocampo, a cultural icon. The tour explores the house, its gardens, and its rich history.',
      es: 'Visita la histórica casona de la escritora Victoria Ocampo, un ícono cultural. El recorrido explora la casa, sus jardines y su rica historia.'
    },
    imagenes: ['https://picsum.photos/seed/ocampo1/600/400', 'https://picsum.photos/seed/ocampo2/600/400'],
    imageHints: ['historic mansion', 'lush garden'],
    categoria: ['Culture'],
    ubicacion: new GeoPoint(-38.0135, -57.5492), // Villa Victoria
    calificacion_promedio: 4.6,
    providerId: 'provider_04_arte_urbano',
    providerName: 'MDQ Arte Urbano',
    price: 15.00,
    schedule: [
       { days: ['tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], startTime: '11:00', endTime: '17:00' }
    ] as ScheduleEntry[]
  },
    
  // --- Experiencias de Mar Adentro Paseos ---
  {
    nombre: { en: 'Coastal Sailing Trip', es: 'Paseo en Velero por la Costa' },
    descripcion: {
      en: 'A 3-hour sailing trip offering a unique perspective of Mar del Plata from the sea. You might see dolphins and sea lions. Includes a snack on board.',
      es: 'Un paseo de 3 horas en velero que ofrece una perspectiva única de Mar del Plata desde el mar. Podrías ver delfines y lobos marinos. Incluye un snack a bordo.'
    },
    imagenes: ['https://picsum.photos/seed/velero1/600/400', 'https://picsum.photos/seed/velero2/600/400', 'https://picsum.photos/seed/velero3/600/400'],
    imageHints: ['sailboat ocean', 'city coastline'],
    categoria: ['Nature', 'Adventure'],
    ubicacion: new GeoPoint(-38.0055, -57.5426), // Club Náutico Mar del Plata
    calificacion_promedio: 4.9,
    providerId: 'provider_05_mar_adentro',
    providerName: 'Mar Adentro Paseos',
    price: 70.00,
    schedule: [
      { days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], startTime: '10:00', endTime: '13:00' },
      { days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], startTime: '14:00', endTime: '17:00' }
    ] as ScheduleEntry[]
  },
  {
    nombre: { en: 'Sport Fishing Excursion', es: 'Excursión de Pesca Deportiva' },
    descripcion: {
      en: 'A full-day deep-sea fishing excursion. We provide all the gear and expertise to help you catch the big one. For all experience levels.',
      es: 'Excursión de día completo de pesca en alta mar. Proveemos todo el equipo y la experiencia para ayudarte a conseguir una gran captura. Para todos los niveles.'
    },
    imagenes: ['https://picsum.photos/seed/pesca1/600/400', 'https://picsum.photos/seed/pesca2/600/400'],
    imageHints: ['fishing boat', 'big fish'],
    categoria: ['Adventure'],
    ubicacion: new GeoPoint(-38.0232, -57.5369), // Puerto
    calificacion_promedio: 4.7,
    providerId: 'provider_05_mar_adentro',
    providerName: 'Mar Adentro Paseos',
    price: 150.00,
    schedule: [
       { days: ['wednesday', 'friday', 'saturday'], startTime: '07:00', endTime: '15:00' }
    ] as ScheduleEntry[]
  }
];

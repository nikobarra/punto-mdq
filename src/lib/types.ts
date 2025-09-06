




export type LocalizedString = {
  en: string;
  es: string;
}

export type PlainGeoPoint = {
  latitude: number;
  longitude: number;
}

export type ScheduleEntry = {
  days: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
  startTime: string; // "HH:MM"
  endTime: string;   // "HH:MM"
}

export type Experience = {
  id: string;
  nombre: LocalizedString;
  descripcion: LocalizedString;
  imagenes: string[];
  imageHints: string[];
  categoria: string[];
  ubicacion: PlainGeoPoint;
  calificacion_promedio: number;
  providerId: string;
  providerName: string;
  price: number;
  schedule: ScheduleEntry[];
};

export type User = {
  uid: string;
  email: string;
  name: string;
  type: 'tourist' | 'provider';
  photoURL?: string;
  fullName?: string;
  street?: string;
  streetNumber?: string;
  department?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  age?: number;
  maritalStatus?: 'single' | 'married' | 'other' | '';
  preferences?: string;
}

export type Booking = {
  id: string;
  experienceId: string;
  experienceName: string;
  providerId: string;
  userId: string;
  userName: string;
  bookingDate: string; // ISO String for the date of the experience
  sessionTime: string; // "HH:MM - HH:MM"
  pax: number;
  totalPrice: number;
  createdAt: any; // Firestore ServerTimestamp
  status: 'pending' | 'confirmed' | 'cancelled';
}

export type BookingWithExperience = Booking & {
    experience?: Experience;
};

// Types for location data (from Firestore now)
export type Country = {
  id: string; // Firestore document ID
  name: string;
  iso2: string;
};

export type State = {
  id: string; // Firestore document ID
  name: string;
  iso2: string;
  countryId: string;
};

export type City = {
  id: string; // Firestore document ID
  name: string;
  stateId: string;
  countryId: string;
};

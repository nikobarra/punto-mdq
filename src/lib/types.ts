
export type LocalizedString = {
  en: string;
  es: string;
}

export type PlainGeoPoint = {
  latitude: number;
  longitude: number;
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
  schedule: LocalizedString;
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

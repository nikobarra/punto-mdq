export type LocalizedString = {
  en: string;
  es: string;
}

export type Activity = {
  id: string;
  title: LocalizedString;
  shortDescription: LocalizedString;
  longDescription: LocalizedString;
  image: string;
  imageHint: string;
  location: string;
  price: number;
  schedule: LocalizedString;
  provider: string;
  category: string;
};

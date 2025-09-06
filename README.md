# Punto mdq

This is a Next.js application for a tourist experience marketplace called 'Punto mdq'. It connects tourists with activity providers in the Mar del Plata region.

This MVP includes:
- User authentication (tourist and provider roles).
- A browsable list of tourist experiences.
- An AI-powered recommendation engine for personalized activity suggestions.
- A portal for providers to add and manage their offerings.
- Light/Dark mode and English/Spanish language switchers.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

You can start editing the page by modifying `src/app/page.tsx`. The page auto-updates as you edit the file.

---

# Punto mdq (Español)

Esta es una aplicación de Next.js para un mercado de experiencias turísticas llamado 'Punto mdq'. Conecta a los turistas con los proveedores de actividades en la región de Mar del Plata.

Este MVP incluye:
- Autenticación de usuarios (roles de turista y proveedor).
- Una lista navegable de experiencias turísticas.
- Un motor de recomendación impulsado por IA para sugerencias de actividades personalizadas.
- Un portal para que los proveedores agreguen y administren sus ofertas.
- Interruptores para modo claro/oscuro e idioma inglés/español.

## Cómo Empezar

Primero, ejecuta el servidor de desarrollo:

```bash
npm run dev
```

Abre [http://localhost:9002](http://localhost:9002) con tu navegador para ver el resultado.

Puedes empezar a editar la página modificando `src/app/page.tsx`. La página se actualiza automáticamente a medida que editas el archivo.

## Features

### For Tourists:
- **Authentication**: Sign up and log in as a "Tourist".
- **Homepage**: A welcoming homepage that encourages users to sign up to view activities.
- **Activity Feed**: Once logged in, users can browse, search, and filter all available experiences.
- **Experience Details**: A detailed view for each experience, including a description, image carousel, location map, and booking interface.
- **AI Recommendations**: A personalized recommendation engine that suggests activities based on the user's preferences.
- **Booking System**: Users can select a date, time slot, and number of people to book an experience.
- **User Profile**: A dedicated page (`/profile`) where users can update their personal information and upload a profile picture.

### For Providers:
- **Authentication**: Sign up and log in as a "Provider".
- **Provider Dashboard**: A central hub (`/provider`) for managing their business on the platform.
- **Experience Management**:
  - **List Experiences**: View all their listed activities in a table.
  - **Add Experiences**: A multi-step form to create a new experience, including details in English and Spanish, images, location, price, and schedule with specific time slots.
  - **Edit & Delete Experiences**: Full CRUD functionality for their own listings.
- **Booking Management**:
  - **View Bookings**: See a list of all bookings for their experiences.
  - **Manage Bookings**: Approve or cancel pending bookings from tourists.

## Tech Stack

The project is built with the following technologies:

- **Framework**: [Next.js](https://nextjs.org/) (v15.3.3) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/) (v5)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (v3.4.1)
- **UI Components**: [ShadCN/UI](https://ui.shadcn.com/) (based on Radix UI)
- **Icons**: [Lucide React](https://lucide.dev/guide/packages/lucide-react) (v0.475.0)
- **Backend & Database**: [Firebase](https://firebase.google.com/) (v11.9.1) for Authentication and Firestore.
- **AI / Generative AI**: [Genkit](https://firebase.google.com/docs/genkit) (v1.14.1) for the recommendation engine.
- **Image Management**: [Cloudinary](https://cloudinary.com/) (v2.5.0) for hosting user avatars and experience images.
- **Form Management**: [React Hook Form](https://react-hook-form.com/) (v7.54.2)
- **Form Validation**: [Zod](https://zod.dev/) (v3.24.2)
- **Internationalization (i18n)**: Custom React Context for EN/ES language support.


## Environment Variables

To run this project, you will need to create a `.env` file in the root of the project and add the following environment variables.

### Firebase
You need to create a Firebase project and a Web App within it.
1. Go to your Firebase project settings.
2. Under "Your apps", select your web app.
3. Choose "Config" to get your `firebaseConfig` object.
4. Populate `src/lib/firebase.ts` with these values.

Additionally, for server-side actions, you need a service account.
1. In your Firebase project, go to **Project settings > Service accounts**.
2. Click **Generate new private key**. A JSON file will be downloaded.
3. Encode the entire content of the JSON file in Base64. You can use an online tool or the command `cat your-key-file.json | base64` on Linux/macOS.
4. Add the following to your `.env` file:
```env
# The Base64 encoded content of your service account JSON file
FIREBASE_PRIVATE_KEY_B64=

# Your Firebase project ID (from project settings)
NEXT_PUBLIC_FIREBASE_PROJECT_ID=

# The client_email from your service account JSON file
FIREBASE_CLIENT_EMAIL=
```

### Cloudinary
1. Create a [Cloudinary](https://cloudinary.com/) account.
2. Find your `Cloud name`, `API Key`, and `API Secret` in your dashboard.
3. Add these to your `.env` file:
```env
# Your Cloudinary cloud name (this one is public)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=

# Your Cloudinary API key
CLOUDINARY_API_KEY=

# Your Cloudinary API secret
CLOUDINARY_API_SECRET=
```

## Project Structure

```
.
├── src
│   ├── app/                # Next.js App Router pages
│   ├── components/         # Reusable React components (UI, layout, etc.)
│   ├── hooks/              # Custom React hooks (useAuth, useI18n, etc.)
│   ├── lib/                # Core logic, Firebase config, types, server actions
│   ├── ai/                 # Genkit flows and configuration for AI features
├── public/                 # Static assets
└── ...                     # Config files (tailwind, next, etc.)
```


## Available Scripts

In the project directory, you can run:

### `npm run dev`

Runs the app in the development mode.
Open [http://localhost:9002](http://localhost:9002) to view it in the browser.

### `npm run build`

Builds the app for production to the `.next` folder.

### `npm run start`

Starts a Next.js production server.

### `npm run lint`

Runs ESLint to find and fix problems in your code.
```
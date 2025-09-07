# Punto mdq

This is a Next.js application for a tourist experience marketplace called 'Punto mdq'. It connects tourists with activity providers in the Mar del Plata region.

This MVP includes:
- User authentication (tourist and provider roles).
- A browsable list of tourist experiences.
- An AI-powered recommendation engine for personalized activity suggestions.
- A portal for providers to add and manage their offerings.
- Light/Dark mode and English/Spanish language switchers.

## Getting Started

To get started with the project, follow these steps:

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/punto-mdq.git
    cd punto-mdq
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Set up Environment Variables:** Create a `.env` file in the root of the project and add the necessary environment variables as described in the [Environment Variables](#environment-variables) section.

### Running the Development Server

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

Para empezar con el proyecto, sigue estos pasos:

### Instalación

1.  **Clona el repositorio:**
    ```bash
    git clone https://github.com/your-username/punto-mdq.git
    cd punto-mdq
    ```
2.  **Instala las dependencias:**
    ```bash
    npm install
    ```
3.  **Configura las Variables de Entorno:** Crea un archivo `.env` en la raíz del proyecto y añade las variables de entorno necesarias como se describe en la sección [Variables de Entorno](#environment-variables).

### Ejecutar el Servidor de Desarrollo

```bash
npm run dev
```

Abre [http://localhost:9002](http://localhost:9002) con tu navegador para ver el resultado.

Puedes empezar a editar la página modificando `src/app/page.tsx`. La página se actualiza automáticamente a medida que editas el archivo.

## Seguridad

El archivo `src/lib/firebase.ts` actualmente contiene claves API y otra información sensible codificada. Esto representa un riesgo de seguridad y debería ser refactorizado para usar variables de entorno o un método más seguro para manejar las credenciales en un entorno de producción. Este es un problema conocido y será abordado en futuras actualizaciones.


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

### `npm run typecheck`

Runs the TypeScript compiler to check for type errors.

### `npm run seed`

Seeds the database with initial data.

## Seguridad

El archivo `src/lib/firebase.ts` actualmente contiene claves API y otra información sensible codificada. Esto representa un riesgo de seguridad y debería ser refactorizado para usar variables de entorno o un método más seguro para manejar las credenciales en un entorno de producción. Este es un problema conocido y será abordado en futuras actualizaciones.

## Licencia

Este proyecto está bajo la Licencia MIT - consulta el archivo [LICENSE.md](LICENSE.md) para más detalles.

## Contribución

¡Las contribuciones son bienvenidas! Por favor, sigue estos pasos para contribuir:

1.  Haz un fork del repositorio.
2.  Crea una nueva rama (`git checkout -b feature/tu-nueva-funcionalidad`).
3.  Realiza tus cambios.
4.  Confirma tus cambios (`git commit -m 'Añadir nueva funcionalidad'`).
5.  Sube tus cambios a la rama (`git push origin feature/tu-nueva-funcionalidad`).
6.  Abre un Pull Request.

Para cualquier pregunta o soporte, por favor contacta a nicolasbarrapelecano@gmail.com.
```
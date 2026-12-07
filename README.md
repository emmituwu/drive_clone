# StoreIt

Un clon de Google Drive para subir, organizar y compartir archivos.

**Demo:** https://drive-clone-one-orpin.vercel.app

## Qué hace

- Entrás con un código de un solo uso que llega por mail, sin contraseña.
- Subís archivos de hasta 50 MB arrastrándolos o eligiéndolos.
- Los archivos se separan en documentos, imágenes, videos, audio y otros.
- Podés buscar, ordenar, renombrar, descargar, ver detalles, compartir con otros mails y borrar.
- El inicio muestra cuánto espacio usás, por tipo de archivo y con un gráfico.

## Con qué está hecho

Next.js (App Router y Server Actions), React, TypeScript, Tailwind CSS, shadcn/ui y Appwrite (autenticación, base de datos y storage).

## Cómo lo hice

Lo hice como trabajo práctico de la facultad, siguiendo [este tutorial de YouTube](https://www.youtube.com/watch?v=S6SscUTEDLc). Después lo adapté:

- **Appwrite nuevo.** El tutorial usa la API vieja de *collections*. Lo pasé a la de *TablesDB* y a las versiones actuales de Next.js y React.
- **Interfaz en español** en las pantallas de ingreso y en los mensajes.
- **Permisos.** En la versión del tutorial, cualquier persona con sesión podía renombrar, compartir o borrar archivos ajenos si conocía su id. Ahora el servidor busca el archivo en la base y revisa que sea de quien hace el pedido. Además:
  - la extensión y el archivo a borrar salen de la base, no de lo que manda el navegador;
  - los mails para compartir se validan;
  - si una acción no se permite, la app lo avisa.

Todo eso está en `lib/actions/file.actions.ts`.

## Correrlo

1. Creá un proyecto en [Appwrite](https://appwrite.io) con:
   - una base con dos tablas, `users` y `files`;
   - un bucket para los archivos;
   - una API key de servidor.
2. Creá un archivo `.env.local` con:

   ```bash
   NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
   NEXT_PUBLIC_APPWRITE_PROJECT_ID=
   NEXT_PUBLIC_APPWRITE_DATABASE_ID=
   NEXT_PUBLIC_APPWRITE_USERS_TABLES_ID=
   NEXT_PUBLIC_APPWRITE_FILES_TABLES_ID=
   NEXT_PUBLIC_APPWRITE_BUCKET_ID=
   APPWRITE_API_KEY=
   ```

3. Instalá y levantá el proyecto:

   ```bash
   npm install
   npm run dev
   ```

   Se abre en http://localhost:3000.

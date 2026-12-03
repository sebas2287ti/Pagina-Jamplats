# Plataforma Web, CMS y Agente Influencer IA — Jamplast S.A.S.

Aplicación web *full-stack* desarrollada para **Peletizados y Envases Jamplast S.A.S.**, orientada a la economía circular industrial de resinas recuperadas de Polipropileno (PP) y Polietileno de Alta Densidad (PEAD). El sistema integra un portal corporativo B2B, un panel administrativo con CMS en vivo, controles de seguridad con doble factor y un **Agente Influencer de Inteligencia Artificial Multimodal** capaz de generar guiones, renderizar videos verticales 9:16 y publicarlos en Instagram Reels o en el propio sitio web.

## Módulos principales

- **Portal público B2B y catálogo interactivo:** Portada con carrusel mixto (imagen/video), mega menú de 3 líneas comerciales (Inyección, Extrusión y Servicios), 8 fichas interactivas de producto (`/productos/:slug`) con selector de variantes, proceso industrial de 6 etapas, simulador logístico y de mitigación de CO2, copiado de ficha técnica, SEO dinámico con JSON-LD (`schema.org/Product`), `sitemap.xml` / `robots.txt` dinámicos y formulario de cotizaciones.
- **Seguridad administrativa y auditoría (`/admin-jamplast`):** Autenticación en dos factores (contraseña + Clave Maestra PIN almacenados con `scrypt` / `PBKDF2`), bloqueo temporal por fuerza bruta (5 intentos / 15 min), cookies firmadas `HttpOnly; SameSite=Strict`, protección anti-CSRF (`X-CSRF-Token`), rotación segura de credenciales y bitácora de auditoría.
- **CMS y biblioteca multimedia:** Edición en vivo de textos, portada, empresa, contacto y los 8 productos sin recompilar; carga de imágenes y videos con validación de firma binaria (*magic bytes*), entrega de video con HTTP `206 Partial Content` y gestión de cotizaciones recibidas.
- **Agente Influencer IA Multimodal:** Bóveda cifrada en servidor (`AES-256-GCM`), análisis multimodal de texto libre y hasta 4 imágenes en Base64 con **Google Gemini 2.5 Flash** (salida JSON estructurada), directivas activables (*Incluir otra persona* y *Estilo Animación*), modo borrador local, renderizado asíncrono 9:16 con audio nativo en **Google Gemini Omni 1.2 Flash** (Interactions API con *polling* y descarga MP4), puente rápido hacia **Google Flow** y publicación automatizada en **Instagram Reels** mediante **Meta Graph API v21.0**.

## Tecnologías utilizadas

- **Frontend:** React 19, React Router v7, Vite 7, Tailwind CSS v4.
- **Backend Node.js:** Node.js v20+ (ESM) con módulos nativos (`node:http`, `node:crypto`, `node:fs`, `node:path`) sin dependencias externas de servidor.
- **Despliegue Edge:** Cloudflare Workers (`worker/index.js`) con Cloudflare KV y Static Assets.
- **APIs externas:** Google Gemini API (`v1beta`), Google Interactions API (`Api-Revision: 2026-05-20`) y Meta Graph API (`v21.0`).

## Estructura del proyecto

```text
.
├── public/
│   ├── logos/                 # Logotipos corporativos
│   ├── media/                 # Galería base de productos y planta
│   └── uploads/               # Carga local de archivos y Reels MP4 (ignorado en Git)
├── server/
│   ├── index.js               # Servidor HTTP, rutas REST, CMS, SEO y uploads
│   ├── security.js            # 2FA (scrypt), cookies HMAC, CSRF, lockout y auditoría
│   ├── aiStudio.js            # Motor del Agente Influencer IA (Bloques 1 a 10)
│   └── data/                  # Datos locales cifrados y persistencia (ignorado en Git)
├── src/
│   ├── components/            # Navbar, Footer, MediaCarousel, ProductoShowcase, AdminAiStudio, etc.
│   ├── context/               # Estado global del contenido CMS
│   ├── data/                  # Contenido oficial predeterminado (defaultContent.js)
│   ├── pages/                 # Home, SobreNosotros, ProductoPage, Contacto y AdminPanel
│   └── utils/                 # Gestión dinámica de SEO y JSON-LD (useSeo.js)
├── worker/
│   └── index.js               # Adaptación serverless para Cloudflare Workers + KV
├── diagramas_agente/          # Diagramas técnicos de arquitectura y flujo del Agente IA
├── Manual_Agente_Influencer_IA.pdf
├── Documento_Requisitos_Funcionales_y_No_Funcionales_Jamplast.pdf
├── cloudflare.config.ts
├── render.yaml
└── package.json
```

## Instalación y ejecución local

### Requisitos previos
- Node.js **v20.0** o superior.
- npm (incluido con Node.js).

### Pasos

```bash
# 1. Instalar dependencias
npm install

# 2. Compilar el frontend para producción
npm run build

# 3. Iniciar el servidor completo (frontend + API + Agente IA)
npm start
```

El servidor quedará disponible en `http://localhost:5173` (o en el puerto definido por la variable `PORT`).

Para desarrollo rápido de la interfaz React con recarga en caliente:

```bash
npm run dev
```

## Configuración de credenciales y seguridad

Las claves externas (**Google Gemini API Key**, **Instagram User ID** e **Instagram Access Token**) nunca se guardan en el repositorio ni se envían al navegador. Pueden configurarse de dos formas:

1. **Desde el panel administrativo (`/admin-jamplast`):** En la pestaña del Agente Influencer IA; el servidor las cifra automáticamente con `AES-256-GCM` en `server/data/ai-config.json` (archivo excluido en `.gitignore`).
2. **Mediante variables de entorno en el servidor:**
   - `PORT`: Puerto de escucha (por defecto `5173`).
   - `GEMINI_API_KEY`: Clave de Google AI Studio.
   - `INSTAGRAM_USER_ID`: Identificador numérico de la cuenta profesional de Instagram.
   - `INSTAGRAM_ACCESS_TOKEN`: Token de larga duración de Meta Graph API v21.0.

> **Nota sobre renderizado y publicación:** `gemini-2.5-flash` funciona en el nivel gratuito de Google AI Studio. La generación de video vía API (`gemini-omni-1.2-flash`) requiere facturación activa en el proyecto de Google Cloud (de lo contrario se puede utilizar el botón de puente hacia Google Flow). La publicación automática en Instagram Reels requiere desplegar el servidor bajo un dominio HTTPS público.

## Despliegue

- **Render (Node.js):** El archivo `render.yaml` define la compilación (`npm install && npm run build`) y arranque (`npm start`) listos para desplegar como Web Service.
- **Cloudflare Workers:** Configurado en `cloudflare.config.ts` con punto de entrada `worker/index.js`, Static Assets y enlace a Cloudflare KV (`JAMPLAST_KV`).

## Documentación incluida

- `Manual_Agente_Influencer_IA.pdf`: Manual técnico de construcción e implementación del Agente Influencer IA.
- `Documento_Requisitos_Funcionales_y_No_Funcionales_Jamplast.pdf`: Documento de requisitos funcionales y no funcionales del sistema en normas APA 7.ª edición.
- `diagramas_agente/`: Diagramas de flujo, bloques de backend/frontend y comunicación con APIs.

## Autor

**Sebastián Zúñiga Suárez** — Código `20252020021`  
Universidad Distrital Francisco José de Caldas — Facultad de Ingeniería  
Asignatura: Programación Avanzada (2026)

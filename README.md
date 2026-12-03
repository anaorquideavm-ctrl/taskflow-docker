[![CI](https://github.com/anaorquideavm-ctrl/taskflow-docker/actions/workflows/ci.yml/badge.svg)](https://github.com/anaorquideavm-ctrl/taskflow-docker/actions/workflows/ci.yml)
[![CD](https://github.com/anaorquideavm-ctrl/taskflow-docker/actions/workflows/cd.yml/badge.svg)](https://github.com/anaorquideavm-ctrl/taskflow-docker/actions/workflows/cd.yml)

# TaskFlow — De Local a Producción

Aplicación Full Stack de gestión de tareas (**React + Vite**, **Node.js + Express** y **MongoDB**) contenerizada con Docker, validada e integrada mediante **GitHub Actions**, publicada en **GHCR** y desplegada automáticamente en **MongoDB Atlas**, **Render** y **Vercel**.

---

## 1. Cómo levantarlo en local

### Requisitos previos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) en ejecución (con WSL2 en Windows).
- Git.

### Pasos
1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/anaorquideavm-ctrl/taskflow-docker.git
   cd taskflow-docker
   ```

2. **Configurar variables de entorno:**
   ```bash
   # Linux / macOS / Git Bash:
   cp .env.example .env

   # Windows PowerShell:
   Copy-Item .env.example .env
   ```

3. **Construir las imágenes y levantar los servicios:**
   ```bash
   docker compose up -d --build
   ```

4. **Verificar el estado de los contenedores:**
   ```bash
   docker compose ps
   ```
   Tanto `mongo` como `api` deben figurar en estado `healthy` antes de que `web` quede activo.

### URLs locales
- **Frontend (Nginx + React):** http://localhost:8080
- **API Backend (Express):** http://localhost:3000
- **Health Check:** http://localhost:3000/health
- **Base de datos (MongoDB):** `mongo:27017` (red interna de Docker Compose)

---

## 2. Arquitectura en producción

```text
[Navegador del Usuario]
         │
         ├── HTTPS (CDN) ──▶ [Vercel: Frontend React + Vite]
         │                          │
         │                          └── VITE_API_URL (HTTPS + CORS restringido)
         │                                     │
         └─────────────────────────────────────▼
                                   [Render: API Node.js]
                                   (Imagen GHCR :latest)
                                             │
                                             └── TLS (mongodb+srv://) ──▶ [MongoDB Atlas]
```

- **Base de datos (MongoDB Atlas):** Cluster gestionado con usuario dedicado para la aplicación (`taskflow-app`) y acceso de red habilitado (`0.0.0.0/0` para soportar IPs dinámicas de Render).
- **Backend API (Render):** Web Service ejecutando la imagen `ghcr.io/anaorquideavm-ctrl/taskflow-api:latest`, escuchando en `process.env.PORT`, con validación estricta de variables al arrancar (`config.js`), logs estructurados en JSON (`pino` + `pino-http`), CORS restringido al dominio de Vercel y Health Check Path apuntando a `/health`.
- **Frontend Web (Vercel):** Despliegue continuo desde la carpeta raíz `web` (framework Vite), con `vercel.json` para reescritura de rutas SPA de React Router y `VITE_API_URL` apuntando al dominio HTTPS de Render.
- **Monitoreo de Uptime (UptimeRobot):** Monitor HTTP(s) consultando cada 5 minutos el endpoint `GET /health` de Render, con alertas por correo electrónico y página de estado pública.

---

## 3. URLs públicas del proyecto

> **Nota:** Completa tus enlaces generados al configurar Render, Vercel y UptimeRobot antes de entregar en Campus Talendig.

- **Repositorio GitHub:** https://github.com/anaorquideavm-ctrl/taskflow-docker
- **Frontend (Vercel):** `https://<tu-proyecto>.vercel.app`
- **API Backend (Render):** `https://<tu-api>.onrender.com`
- **Health Check API:** `https://<tu-api>.onrender.com/health`
- **Página de Estado (UptimeRobot):** `https://stats.uptimerobot.com/<tu-status-page>`

---

## 4. Pipeline CI/CD (GitHub Actions y GHCR)

1. **Integración Continua (`.github/workflows/ci.yml`):**
   - Se dispara en cada `pull_request` hacia `main` y en cada `push` a `main`.
   - **Job `api`:** Instala dependencias (`npm install`), ejecuta `npm run lint` (ESLint) y `npm test` (validación de modelo, configuración y `/health`).
   - **Job `web`:** Instala dependencias (`npm ci`), ejecuta `npm run lint`, `npm test` (Vitest + Testing Library) y `npm run build`.
   - **Job `docker`:** Verifica que ambas imágenes compilen correctamente mediante `docker compose build`.
   - La rama `main` está protegida exigiendo Pull Request y checks en verde (`api`, `web`, `docker`) antes de permitir el merge.

2. **Despliegue Continuo (`.github/workflows/cd.yml`):**
   - Se ejecuta al fusionar a `main` o crear un tag semántico (`v*.*.*`).
   - Autentica contra `ghcr.io` utilizando `secrets.GITHUB_TOKEN` con permisos mínimos (`contents: read`, `packages: write`).
   - Construye y publica `ghcr.io/anaorquideavm-ctrl/taskflow-api` y `ghcr.io/anaorquideavm-ctrl/taskflow-web` etiquetadas con `sha-<commit>`, `latest` (en `main`) y versión semántica (`1.0.0`, `1.0` en tags).
   - **Job `deploy`:** En cada merge a `main`, ejecuta una petición `POST` al secreto `RENDER_DEPLOY_HOOK` para actualizar automáticamente la API en Render mientras Vercel actualiza el frontend.

---

## 5. Mini Runbook de Operación

### Dónde ver los logs
- **En local (Docker Compose):**
  ```bash
  docker compose logs -f api
  ```
- **En producción (Render):**
  Ingresar al servicio **taskflow-api** en el panel de Render → pestaña **Logs**. Los eventos se emiten en formato JSON estructurado (`pino`), ocultando automáticamente cabeceras de autorización, tokens y credenciales (`[REDACTED]`).
- **En el frontend (Vercel):**
  Panel del proyecto en Vercel → pestaña **Deployments** → seleccionar el despliegue activo para revisar logs de build y runtime.

### Cómo verificar la salud del servicio
- Consultar `GET /health` en la API:
  - Responde `200 OK` con `{"status":"ok","db":"connected","uptime":...}` cuando la API y la conexión a MongoDB Atlas responden correctamente al `ping`.
  - Responde `503 Service Unavailable` con `{"status":"error","db":"down"}` si falla la conexión con la base de datos.

### Procedimiento de Rollback ante incidentes
1. **Mitigación inmediata en Render (API):**
   - Ir al servicio en Render → pestaña **Events / Deploys** → localizar el último despliegue estable anterior y pulsar **Rollback to this deploy** (o cambiar el tag de la imagen en Settings a `ghcr.io/anaorquideavm-ctrl/taskflow-api:sha-<commit-bueno>`).
2. **Mitigación inmediata en Vercel (Frontend):**
   - Ir al proyecto en Vercel → pestaña **Deployments** → abrir el menú (`...`) del último despliegue funcional → seleccionar **Promote to Production**.
3. **Solución permanente en Git:**
   - Revertir el commit defectuoso mediante Pull Request (`git revert <sha-malo>`) para que CI valide el cambio y CD publique una nueva versión limpia en `main`.

---

## 6. Guion de Demo en Vivo (De editor a producción)

1. Crear rama de demostración desde `main` actualizado:
   ```bash
   git switch main && git pull
   git switch -c demo/cambio-final
   ```
2. Realizar un cambio visible en el frontend (`web/src/pages/Tareas.jsx` o `web/src/main.jsx`) o en un mensaje de la API (`api/src/app.js`).
3. Confirmar y subir la rama:
   ```bash
   git commit -am "feat: cambio para la demo"
   git push -u origin demo/cambio-final
   ```
4. Abrir el Pull Request hacia `main` en GitHub y verificar que los checks de **CI** (`api`, `web`, `docker`) pasen en verde.
5. Hacer **Merge** a `main`: en **GitHub Actions**, el workflow **CD** publica las nuevas imágenes en GHCR y dispara el deploy hook de **Render**, mientras **Vercel** despliega automáticamente el frontend.
6. Recargar la URL pública en producción y comprobar el cambio en vivo.

---

## 7. Checklist de Rúbrica (40 pts) y Defensa Técnica

### Checklist de evaluación
- **Contenerización (8 pts):** Dockerfiles multi-stage (`api/Dockerfile`, `web/Dockerfile`), ejecución sin `root` (`USER node` y `USER nginx`), `docker-compose.yml` con volumen persistente (`mongo-data`) y `healthcheck`.
- **Integración Continua (7 pts):** Lint (`eslint`), tests y build en cada PR; rama `main` protegida.
- **Despliegue Continuo (7 pts):** Imágenes publicadas en `ghcr.io` con tags (`sha-<commit>`, `latest`, semver) y secretos (`GITHUB_TOKEN`, `RENDER_DEPLOY_HOOK`) configurados en GitHub Actions.
- **Nube (8 pts):** URL pública activa en Vercel + Render + MongoDB Atlas, CORS restringido al dominio de Vercel y despliegue automático.
- **Operación (5 pts):** Variables de entorno seguras (`.env` ignorado por Git mediante `.gitignore`, validación estricta al arrancar en `api/src/config.js`), logs estructurados JSON con `pino`, endpoint `GET /health` verificando MongoDB y monitor activo en UptimeRobot.
- **Demo y Defensa (5 pts):** Flujo completo en vivo hasta producción y dominio de arquitectura, tags y rollback.

### Guía rápida de defensa técnica
- **¿Por qué multi-stage en el frontend?** En la etapa `build` (`node:22-alpine`) se compila el bundle estático con Vite; en la etapa final (`nginx:1.27-alpine`) solo se copian los archivos estáticos de `dist/` y `nginx.conf`, eliminando Node.js, `npm` y `node_modules` para obtener una imagen más ligera y con menor superficie de ataque.
- **¿Dónde se guarda la cadena de conexión (`MONGO_URI`) y por qué?** En local dentro de `.env` (excluido del repositorio por `.gitignore`) y en producción en las **Environment Variables** del servicio en Render. Nunca se incluye en el código ni en las imágenes Docker para evitar exposición de credenciales en Git o registros.
- **¿Qué verifica `/health` y quién lo consulta?** Ejecuta `mongoose.connection.db.admin().ping()` para confirmar que tanto el servidor Express como la conexión real a MongoDB Atlas responden (`200 OK` o `503 Service Unavailable`). Lo consultan **Docker Compose** (para `depends_on: condition: service_healthy`), **Render** (Health Check Path) y **UptimeRobot** (monitoreo externo cada 5 minutos con alertas).
- **¿Qué pasa si un test falla en un Pull Request?** El job correspondiente en GitHub Actions falla y marca el check en rojo. Gracias a la protección de rama en `main`, GitHub bloquea el botón de merge e impide que código roto llegue a producción.
- **¿Qué tag de imagen corre ahora mismo en producción?** En Render está configurada `ghcr.io/anaorquideavm-ctrl/taskflow-api:latest`, que apunta al mismo digest que el último tag `sha-<commit>` publicado por el workflow CD tras el merge más reciente a `main`.
- **Si el último deploy rompe la API, ¿cómo haces rollback?** De forma inmediata desde Render (**Events / Deploys → Rollback to this deploy**) o apuntando la imagen al tag `sha-<commit-anterior>` estable en GHCR; y de forma permanente revirtiendo el commit defectuoso en Git mediante un Pull Request (`git revert <sha>`).

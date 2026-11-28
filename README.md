[![CI](https://github.com/anaorquideavm-ctrl/taskflow-docker/actions/workflows/ci.yml/badge.svg)](https://github.com/anaorquideavm-ctrl/taskflow-docker/actions/workflows/ci.yml)
[![CD](https://github.com/anaorquideavm-ctrl/taskflow-docker/actions/workflows/cd.yml/badge.svg)](https://github.com/anaorquideavm-ctrl/taskflow-docker/actions/workflows/cd.yml)

# TaskFlow - Stack Contenerizado con Docker Compose

Aplicación Full Stack de gestión de tareas (**React + Vite**, **Node.js + Express** y **MongoDB**) contenerizada de forma reproducible mediante Docker y Docker Compose.

## Requisitos previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y en ejecución (con WSL2 habilitado en Windows).
- Git.

## Pasos para levantar el proyecto desde cero

1. **Clonar el repositorio (o descomprimir el proyecto):**
   ```bash
   git clone <URL_DE_TU_REPOSITORIO>
   cd taskflow
   ```

2. **Configurar las variables de entorno:**
   Copia `.env.example` a `.env` y completa las credenciales de MongoDB:
   ```bash
   # En Linux / macOS / Git Bash:
   cp .env.example .env

   # En Windows PowerShell:
   Copy-Item .env.example .env
   ```
   Ejemplo de contenido para `.env`:
   ```env
   MONGO_USER=admin
   MONGO_PASSWORD=secret
   VITE_API_URL=http://localhost:3000
   CORS_ORIGIN=http://localhost:8080
   ```

3. **Construir las imágenes y levantar los servicios:**
   ```bash
   docker compose up -d --build
   ```

4. **Verificar el estado de los contenedores:**
   ```bash
   docker compose ps
   ```
   Asegúrate de que `mongo` aparezca en estado `healthy` y que los servicios `api` y `web` estén en ejecución (`Up`).

## Puertos y URLs de prueba

- **Frontend (Aplicación Web):** http://localhost:8080
- **API Backend:** http://localhost:3000 (Health check en `http://localhost:3000/health` y tareas en `http://localhost:3000/api/tareas`)
- **Base de datos (MongoDB):** Puerto `27017` (accesible únicamente dentro de la red interna de Docker Compose).

## Comandos para detener y borrar datos

- **Ver logs en tiempo real:**
  ```bash
  docker compose logs -f
  ```
- **Detener y eliminar contenedores (conservando los datos en el volumen):**
  ```bash
  docker compose down
  ```
- **Detener contenedores y borrar permanentemente los datos (volúmenes):**
  ```bash
  docker compose down -v
  ```


---

## Pipeline CI/CD (GitHub Actions y GHCR)

### 1. Qué corre en cada Pull Request y en `main` (`.github/workflows/ci.yml`)
- Se ejecuta automáticamente en `pull_request` hacia `main` y en `push` a `main`.
- **Job `api`**: instala dependencias con `npm ci` (Node 22 y caché `npm` con `cache-dependency-path: api/package-lock.json`), ejecuta `npm run lint` y `npm test`.
- **Job `web`**: instala dependencias con `npm ci` (Node 22 y caché `npm` con `cache-dependency-path: web/package-lock.json`), ejecuta `npm run lint`, `npm test` y `npm run build` pasando `VITE_API_URL` desde `vars.VITE_API_URL`.
- **Job `docker`** (`needs: [api, web]`): copia `.env.example` a `.env` y valida la construcción de las imágenes mediante `docker compose build`.
- La rama `main` está protegida exigiendo Pull Request antes del merge, checks obligatorios (`api`, `web`, `docker`) y bloqueo de `force push`.

### 2. Qué pasa al hacer merge a `main` o publicar tags `v*.*.*` (`.github/workflows/cd.yml`)
- Se ejecuta únicamente en `push` a `main` y en tags `v*.*.*` (nunca en `pull_request`).
- Declara permisos mínimos explícitos (`contents: read` y `packages: write`) e inicia sesión en `ghcr.io` usando `secrets.GITHUB_TOKEN`, sin tokens personales en el código.
- Ejecuta una matriz (`strategy.matrix.service: [api, web]`) usando `docker/setup-buildx-action@v3`, `docker/login-action@v3`, `docker/metadata-action@v5` y `docker/build-push-action@v6`, con caché de capas `type=gha` y `VITE_API_URL` inyectada vía `vars.VITE_API_URL` en `build-args`.

### 3. Dónde se publican las imágenes y estrategia de tags
Las imágenes se publican en **GitHub Container Registry (GHCR)**:
- `ghcr.io/anaorquideavm-ctrl/taskflow-api`
- `ghcr.io/anaorquideavm-ctrl/taskflow-web`

Estrategia de etiquetas (tags):
- **Cada merge a `main`**: genera `sha-<commit>` y `latest`.
- **Cada tag de Git (`v1.0.0`)**: genera `1.0.0` y `1.0` (además de `sha-<commit>`).

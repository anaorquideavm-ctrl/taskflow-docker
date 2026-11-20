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

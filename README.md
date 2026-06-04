# Examen — CRUD de Clientes

**Stack:** Node.js 20 + Express + Prisma + SQLite · React + Vite · Docker

---

## Levantar con Docker (recomendado)

**Requisito:** Docker Desktop corriendo.

```bash
# Desde la raíz del proyecto
docker compose up --build
```

| Servicio   | URL                                   |
|------------|---------------------------------------|
| Frontend   | http://localhost:8080                 |
| API        | http://localhost:3000/api/clientes    |
| Health     | http://localhost:3000/api/health      |

Las migraciones se aplican automáticamente al iniciar. La base de datos persiste en el volumen `backend-data` (se borra solo con `docker compose down -v`).

```bash
docker compose down          # detener sin borrar datos
docker compose down -v       # detener y borrar la base de datos
docker compose logs -f       # ver logs en tiempo real
```

---

## Levantar sin Docker (dos terminales)

**Requisito:** Node.js **20** (con versiones anteriores hay incompatibilidades en Prisma).

### Terminal 1 — Backend

```bash
cd backend
npm install
npm run prisma:migrate   # crea dev.db y genera el cliente Prisma
npm run dev              # escucha en http://localhost:3000
```

### Terminal 2 — Frontend

```bash
cd frontend
npm install
npm run dev              # abre http://localhost:5173
```

El frontend tiene un proxy de Vite (`/api → http://localhost:3000`), no se necesita configurar CORS ni variables de entorno adicionales.

---

## Notas del proyecto

- **`openssl` en Alpine:** el `Dockerfile` del backend instala `openssl` explícitamente. Sin esa línea, Prisma falla al compilar dentro del contenedor.
- **Doble `DATABASE_URL`:** el `Dockerfile` define `DATABASE_URL=file:./build.db` solo durante el build (para que Prisma genere el cliente). En runtime, Docker Compose sobreescribe ese valor con `file:/app/data/dev.db` apuntando al volumen persistente.
- **Proxy de nginx:** el `nginx.conf` redirige `/api/` al host `backend` (nombre del servicio en docker-compose), **no** a `localhost`. Cambiar ese nombre rompe la comunicación entre contenedores.
- **`node_modules` ausente:** no afecta. `npm install` (manual) y `RUN npm install` (Docker) lo regeneran desde `package.json`.

---

## Scripts útiles

| Contexto  | Comando                  | Acción                              |
|-----------|--------------------------|-------------------------------------|
| Backend   | `npm run prisma:migrate` | Crea/aplica migraciones             |
| Backend   | `npm run db:seed`        | Inserta datos de ejemplo            |
| Backend   | `npm run build`          | Compila TypeScript → `dist/`        |
| Docker    | `docker compose exec backend npx prisma db seed` | Seed en contenedor |

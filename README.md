# Ecommerce Monorepo (Java + React + PostgreSQL)

Proyecto base de ecommerce en un solo repositorio:

- `backend/`: API REST con Spring Boot.
- `frontend/`: UI con React + Vite.
- `postgres`: base de datos levantada por Docker Compose.

## Requisitos

- Docker Desktop (o Docker Engine + Compose plugin).

## Levantar el proyecto

1. Opcional: copia variables base.

```powershell
copy .env.example .env
```

2. Construir y levantar todo.

```powershell
docker compose up --build
```

## URLs

- Frontend: http://localhost:5173
- Backend: `http://localhost:${BACKEND_PORT}/api/health` (por defecto `8080`)
- Postgres: `localhost:5432` (`ecommerce` / `ecommerce` / `ecommerce` por defecto)

## Endpoints backend

- `GET /api/health`
- `GET /api/products`
- `POST /api/products`
  - Body JSON: `{ "name": "Laptop", "price": 1200.00 }`

## Apagar servicios

```powershell
docker compose down
```

Para apagar y borrar volumen de Postgres:

```powershell
docker compose down -v
```

Si `8080` esta ocupado, define otro puerto en `.env`:

```powershell
BACKEND_PORT=8081
```

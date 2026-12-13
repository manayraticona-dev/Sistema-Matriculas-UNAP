# Sistema de Matrícula Universitaria

Aplicación web de 3 capas para registrar estudiantes, cursos y matrículas.

**Página en vivo:** https://sistema-matriculas-web.vercel.app
(Demostración sin inicio de sesión: usa solo datos de prueba.)

Publicada con Vercel (frontend y API) y TiDB Cloud (base de datos).

**Autor:** Marc Anthony Nayra Ticona
**Curso:** Desarrollo Basado en Plataformas, Ingeniería de Sistemas, UNA Puno

## Funciones
- Registrar, editar y eliminar estudiantes y cursos.
- Matricular estudiantes por semestre.
- Cambiar el estado de la matrícula: Matriculado, Retirado, Aprobado o Desaprobado.
- Máximo de 22 créditos por estudiante en un semestre (los retirados no cuentan).
- Sin matrículas repetidas del mismo curso en el mismo semestre.
- Filtros por semestre y por estudiante.

## Tecnologías
- **Base de datos:** MariaDB / MySQL
- **Backend:** Node.js, Express 5, mysql2
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router

## Estructura
```
├── api-matricula/          API REST
│   ├── database.sql        Crea la base, las tablas y datos de ejemplo
│   ├── server.js
│   └── src/
│       ├── db.js
│       ├── validar.js
│       └── routes/         estudiantes, cursos, matriculas
└── frontend-matricula/     Aplicación web
    └── src/
        ├── api.js
        └── pages/
```

## Instalación

Necesitas Node.js y MariaDB o MySQL.

### 1. Base de datos
Abre `api-matricula/database.sql` en HeidiSQL y ejecútalo.

### 2. API
```bash
cd api-matricula
npm install
cp .env.example .env    # completa DB_PASSWORD
npm run dev
```
Queda en `http://localhost:3000`.

### 3. Frontend
En otra terminal:
```bash
cd frontend-matricula
npm install
cp .env.example .env
npm run dev
```
Abre `http://localhost:5173`.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET, POST | `/api/estudiantes` | Listar y registrar |
| PUT, DELETE | `/api/estudiantes/:id` | Editar y eliminar |
| GET, POST | `/api/cursos` | Listar y registrar |
| PUT, DELETE | `/api/cursos/:id` | Editar y eliminar |
| GET | `/api/matriculas?semestre=&estudiante_id=` | Listar, con filtros opcionales |
| POST | `/api/matriculas` | Matricular |
| PATCH | `/api/matriculas/:id/estado` | Cambiar el estado |
| DELETE | `/api/matriculas/:id` | Eliminar |

Códigos de respuesta: `200`, `201`, `204`, `400` (datos inválidos), `404` (no existe), `409` (duplicado, tiene matrículas o supera los créditos) y `500`.

# Coches Abandonados App

Sistema web de denuncia y gestión de vehículos abandonados para la Policia Local del Ajuntament de Marratxí. Permite a los ciudadanos reportar vehículos abandonados y a los agentes gestionar las denuncias desde un panel de administración seguro.

Desarrollado por **MrAndrew**.

---

## Características principales

- **Ciudadanos**: Formulario de denuncia con fotos, seguimiento por código de tracking y política de privacidad (RGPD).
- **Agentes de policía**: Panel de gestión con filtros, cambio de estado de denuncias, notas internas y asignación de casos.
- **Administradores**: Gestión de agentes, roles y registro de auditoría inmutable.
- **Seguridad**: JWT con rotación de refresh tokens, 2FA (TOTP) obligatorio para agentes, rate limiting y cabeceras de seguridad con Helmet.
- **Cumplimiento RGPD**: Seudonimización de IPs, anonimización automática tras periodo de retención (5 años), consentimiento registrado y log de auditoría (art. 5.2).

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Backend | Node.js, Express.js |
| Base de datos | PostgreSQL |
| Autenticación | JWT, bcrypt, speakeasy (TOTP 2FA) |
| Subida de archivos | Multer |
| Seguridad | Helmet, CORS, express-rate-limit, express-validator |

---

## Estructura del proyecto

```
Coches-Abandonados-App/
├── backend/                 # API REST (Express.js)
│   ├── src/
│   │   ├── config/          # Base de datos, migraciones y schema SQL
│   │   ├── controllers/     # Lógica de negocio (auth, reports, officers)
│   │   ├── middleware/       # JWT, rate limiting, subida de archivos
│   │   ├── routes/          # Endpoints de la API
│   │   └── utils/           # Logger de auditoría, generador de códigos
│   ├── uploads/             # Fotos subidas (excluido del repositorio)
│   └── .env.example         # Plantilla de configuración
│
├── frontend/                # SPA (React + Vite)
│   ├── src/
│   │   ├── pages/           # Páginas públicas y panel de policía
│   │   ├── components/      # Componentes reutilizables
│   │   ├── context/         # AuthContext (estado de sesión)
│   │   └── services/        # Cliente Axios con refresh automático
│   └── vite.config.js       # Proxy de desarrollo hacia el backend
│
└── docs/                    # Propuesta y presentación del proyecto
```

---

## Instalación y uso

### Requisitos previos

- Node.js >= 18
- PostgreSQL >= 14
- npm >= 9

### 1. Clonar el repositorio

```bash
git clone https://github.com/MrAndrew/coches-abandonados-app.git
cd coches-abandonados-app
```

### 2. Instalar dependencias

```bash
npm run install:all
```

### 3. Configurar el backend

```bash
cp backend/.env.example backend/.env
```

Edita `backend/.env` con tus valores:

```env
NODE_ENV=development
PORT=3001

DB_HOST=localhost
DB_PORT=5432
DB_NAME=coches_abandonados
DB_USER=postgres
DB_PASSWORD=tu_password

JWT_SECRET=cambia_esto_por_un_secreto_seguro
JWT_REFRESH_SECRET=otro_secreto_diferente

FRONTEND_URL=http://localhost:5173
UPLOAD_PATH=./uploads
DATA_RETENTION_DAYS=1825

ORG_NAME=Ajuntament de Marratxí - Policia Local
ORG_EMAIL=policia@marratxi.es
```

### 4. Crear la base de datos y ejecutar migraciones

```bash
createdb coches_abandonados
cd backend && npm run migrate
```

### 5. Arrancar en modo desarrollo

Desde la raíz del proyecto:

```bash
npm run dev
```

Esto lanza el backend (`http://localhost:3001`) y el frontend (`http://localhost:5173`) en paralelo.

---

## Endpoints principales de la API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/auth/login` | Login de agente (email + password + 2FA) |
| `POST` | `/api/auth/refresh` | Renovar access token |
| `POST` | `/api/reports` | Crear denuncia (público) |
| `GET` | `/api/reports/track/:code` | Consultar estado por código (público) |
| `GET` | `/api/reports` | Listar denuncias (agente) |
| `PATCH` | `/api/reports/:id` | Actualizar estado o notas (agente) |
| `GET` | `/api/officers` | Listar agentes (admin) |
| `POST` | `/api/officers` | Crear agente (admin) |

---

## Flujo de la aplicación

```
Ciudadano
  └─► Rellena formulario de denuncia (/denuncia)
        └─► Recibe código de seguimiento
              └─► Consulta estado (/seguimiento)

Agente
  └─► Login con 2FA (/policia/login)
        └─► Panel de denuncias (/policia)
              └─► Ver detalle y actualizar estado
                    └─► Resolución registrada en auditoría

Admin
  └─► Gestión de agentes (/policia/agentes)
  └─► Registro de auditoría (/policia/auditoria)
```

---

## Variables de entorno

Consulta `backend/.env.example` para la lista completa de variables requeridas. Nunca subas el archivo `.env` al repositorio.

---

## Licencia

Proyecto de uso interno del Ajuntament de Marratxí. Desarrollado por **MrAndrew**.

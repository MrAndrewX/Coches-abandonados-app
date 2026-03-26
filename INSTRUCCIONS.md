# Sistema de Vehicles Abandonats — Ajuntament de Marratxí
## Policia Local · Instruccions d'instal·lació

---

## Requisits previs

- Node.js 18+
- PostgreSQL 14+

---

## Instal·lació

### 1. Clonar i instal·lar dependències

```bash
cd Coches-Abandonados-App
npm install
npm install --workspace=backend
npm install --workspace=frontend
```

### 2. Configurar variables d'entorn del backend

```bash
cd backend
cp .env.example .env
```

Edita `.env` amb les teves dades de PostgreSQL i genera secrets JWT:

```bash
# Genera els secrets JWT:
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Crear la base de dades PostgreSQL

```sql
-- Executa des de psql:
CREATE DATABASE coches_abandonados;
```

### 4. Executar la migració (crea taules + admin inicial)

```bash
cd backend
npm run db:migrate
```

Credencials inicials de l'admin:
- **Email:** `admin@policia.marratxi.es`
- **Password:** `Admin1234!` ← Canvia-la immediatament!

### 5. Iniciar en mode desenvolupament

Des de l'arrel del projecte:

```bash
npm run dev
```

- Frontend: http://localhost:5173 (portal ciutadà + accés policial)
- Backend API: http://localhost:3001

---

## Arquitectura de seguretat per a agents

### Autenticació triada: JWT + bcrypt + TOTP 2FA

| Capa | Tecnologia | Detalls |
|------|-----------|---------|
| Hash de contrasenyes | bcrypt (cost=12) | Resistència a força bruta |
| Tokens d'accés | JWT HS256 | Caducitat: 15 minuts |
| Tokens de refresc | Crypto random + SHA-256 | Caducitat: 7 dies, rotació en cada ús |
| 2FA | TOTP (RFC 6238) | Google Authenticator / Authy |
| Protecció bruta força | express-rate-limit | Max 10 intents login / 15 min |
| Capçaleres seguretat | Helmet.js | CSP, HSTS, X-Frame-Options... |
| Registre auditoria | PostgreSQL immutable | Tots els accessos i canvis |

### Per activar el 2FA (recomanat i obligatori en producció)

1. L'agent inicia sessió
2. Va a Perfil → "Configurar autenticació en dos passos"
3. Escaneja el QR amb Google Authenticator o Authy
4. Verifica amb un codi de 6 dígits
5. A partir d'aquí, cada inici de sessió requerirà el codi

---

## Compliment legal

### RGPD (UE 2016/679) i LOPDGDD (LO 3/2018)

| Requisit | Implementació |
|----------|--------------|
| Base legal | Art. 6.1.e RGPD (interès públic / LBRL art. 25) |
| Minimització de dades | Dades del denunciant voluntàries i mínimes |
| Consentiment exprés | Checkbox GDPR obligatori abans d'enviar |
| IP anonimitzada | Es desa hash SHA-256 de la IP, no la IP directa |
| Dret d'oblit | Anonimització automàtica programada (5 anys per defecte) |
| Registre d'activitats | `audit_log` immutable (art. 30 RGPD) |
| Responsabilitat proactiva | Tots els accessos i modificacions enregistrats |
| Seguretat | HTTPS, JWT, 2FA, bcrypt, rate limiting, Helmet |

### Recomanacions addicionals per a producció

1. **HTTPS obligatori** — Configura un certificat SSL (Let's Encrypt)
2. **2FA obligatori** per a tots els agents (configurable)
3. **Còpies de seguretat** de la base de dades cada 24h
4. **DPD** (Delegat de Protecció de Dades) designat per l'ajuntament
5. **Registre d'activitats** de tractament (art. 30 RGPD)
6. **Política de privacitat** publicada al portal ciutadà

---

## Estructura del projecte

```
Coches-Abandonados-App/
├── backend/
│   ├── src/
│   │   ├── config/           # BD, migració, esquema SQL
│   │   ├── controllers/      # Lògica de negoci
│   │   ├── middleware/        # Auth, rate limit, upload, errors
│   │   ├── routes/           # Endpoints API REST
│   │   └── utils/            # Audit logger, tracking code
│   └── uploads/              # Fotos (creat automàticament)
└── frontend/
    └── src/
        ├── pages/
        │   ├── Home.jsx              # Portal ciutadà
        │   ├── ReportForm.jsx        # Formulari de denúncia (4 passos)
        │   ├── TrackReport.jsx       # Consulta d'estat
        │   └── police/
        │       ├── Login.jsx         # Login agents (credencials + 2FA)
        │       ├── Dashboard.jsx     # Llistat de denúncies
        │       ├── ReportDetail.jsx  # Gestió d'una denúncia
        │       ├── Setup2FA.jsx      # Configuració 2FA
        │       ├── Officers.jsx      # Gestió d'agents (admin)
        │       └── AuditLog.jsx      # Registre d'auditoria (admin)
        └── components/               # PoliceLayout, StatusBadge
```

---

## API Endpoints principals

### Públics (ciutadans)
| Mètode | Endpoint | Descripció |
|--------|----------|-----------|
| POST | `/api/reports` | Crear denúncia (amb fotos) |
| GET | `/api/reports/track/:code` | Consultar estat per codi |

### Protegits (agents)
| Mètode | Endpoint | Descripció |
|--------|----------|-----------|
| POST | `/api/auth/login` | Iniciar sessió |
| POST | `/api/auth/refresh` | Renovar token |
| POST | `/api/auth/logout` | Tancar sessió |
| GET | `/api/auth/2fa/setup` | Iniciar configuració 2FA |
| POST | `/api/auth/2fa/verify` | Activar 2FA |
| GET | `/api/reports` | Llistar denúncies |
| GET | `/api/reports/stats` | Estadístiques |
| PATCH | `/api/reports/:id` | Actualitzar denúncia |

### Admins
| Mètode | Endpoint | Descripció |
|--------|----------|-----------|
| GET | `/api/officers` | Llistar agents |
| POST | `/api/officers` | Crear agent |
| PATCH | `/api/officers/:id` | Modificar agent |
| GET | `/api/officers/audit` | Registre d'auditoria |
| POST | `/api/reports/gdpr/anonymize` | Anonimitzar dades antigues |

-- ============================================================
-- ESQUEMA DE BASE DE DATOS
-- Sistema de vehículos abandonados - Ajuntament de Marratxí
-- Cumplimiento: GDPR (UE 2016/679) + LOPDGDD (LO 3/2018)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLA DE AGENTES DE POLICIA LOCAL
-- ============================================================
CREATE TABLE IF NOT EXISTS officers (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             VARCHAR(100) NOT NULL,
  badge_number     VARCHAR(20) UNIQUE NOT NULL,        -- Número de placa/carné
  email            VARCHAR(255) UNIQUE NOT NULL,
  password_hash    VARCHAR(255) NOT NULL,
  role             VARCHAR(20) NOT NULL DEFAULT 'officer' CHECK (role IN ('admin', 'officer')),
  totp_secret      VARCHAR(255),                       -- Secreto TOTP encriptado
  totp_enabled     BOOLEAN NOT NULL DEFAULT FALSE,     -- 2FA activado
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,      -- Para dar de baja sin borrar
  last_login_at    TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by       UUID REFERENCES officers(id)
);

-- ============================================================
-- TABLA DE DENUNCIAS DE VEHÍCULOS ABANDONADOS
-- Datos personales minimizados según principio GDPR art. 5.1.c
-- ============================================================
CREATE TABLE IF NOT EXISTS reports (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_code            VARCHAR(12) UNIQUE NOT NULL,  -- Código para seguimiento ciudadano
  license_plate            VARCHAR(20),                   -- Matrícula (opcional si no visible)
  vehicle_description      TEXT,                          -- Descripción del vehículo
  location_description     TEXT NOT NULL,                 -- Descripción literal de ubicación
  latitude                 DECIMAL(10, 8),                -- Coordenada GPS (opcional)
  longitude                DECIMAL(11, 8),                -- Coordenada GPS (opcional)
  address                  TEXT,                          -- Dirección aproximada
  photo_urls               TEXT[],                        -- Rutas a las fotos
  status                   VARCHAR(20) NOT NULL DEFAULT 'pending'
                             CHECK (status IN ('pending', 'reviewing', 'resolved', 'closed', 'invalid')),

  -- Datos del denunciante (GDPR: voluntarios, mínimos necesarios)
  reporter_name            VARCHAR(100),                  -- Nombre (voluntario)
  reporter_phone           VARCHAR(20),                   -- Teléfono (voluntario)
  reporter_email           VARCHAR(255),                  -- Email (voluntario)

  -- Consentimiento GDPR (obligatorio antes de guardar datos personales)
  gdpr_consent             BOOLEAN NOT NULL DEFAULT FALSE,
  gdpr_consent_at          TIMESTAMPTZ,
  gdpr_ip_hash             VARCHAR(64),                   -- Hash de IP (no se guarda la IP directamente)

  -- Gestión policial
  assigned_to              UUID REFERENCES officers(id),
  officer_notes            TEXT,                          -- Notas internas (no visibles al ciudadano)
  resolution_notes         TEXT,                          -- Resolución (visible al ciudadano)

  -- Fechas
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at              TIMESTAMPTZ,

  -- GDPR: Eliminación automática de datos personales tras periodo de retención
  data_anonymize_at        TIMESTAMPTZ,                   -- Fecha en que anonimizar datos personales

  -- Metadatos
  source                   VARCHAR(20) DEFAULT 'web' CHECK (source IN ('web', 'app', 'phone', 'presencial'))
);

-- ============================================================
-- REGISTRO DE AUDITORÍA (Art. 5.2 GDPR - Responsabilidad proactiva)
-- Inmutable: no UPDATE ni DELETE permitidos en producción
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  officer_id    UUID REFERENCES officers(id),             -- Agente que realizó la acción (NULL si es ciudadano)
  action        VARCHAR(100) NOT NULL,                    -- e.g., 'report.create', 'report.status_change'
  resource_type VARCHAR(50),                              -- e.g., 'report', 'officer'
  resource_id   UUID,
  details       JSONB,                                    -- Datos adicionales del evento
  ip_hash       VARCHAR(64),                              -- Hash SHA-256 de la IP (no PII directa)
  user_agent    VARCHAR(500),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- REFRESH TOKENS (para sesiones de agentes)
-- ============================================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  officer_id    UUID NOT NULL REFERENCES officers(id) ON DELETE CASCADE,
  token_hash    VARCHAR(64) NOT NULL UNIQUE,              -- Hash del refresh token
  expires_at    TIMESTAMPTZ NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at    TIMESTAMPTZ,                              -- NULL = activo
  ip_hash       VARCHAR(64)
);

-- ============================================================
-- ÍNDICES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_tracking_code ON reports(tracking_code);
CREATE INDEX IF NOT EXISTS idx_reports_license_plate ON reports(license_plate);
CREATE INDEX IF NOT EXISTS idx_reports_assigned_to ON reports(assigned_to);
CREATE INDEX IF NOT EXISTS idx_reports_anonymize_at ON reports(data_anonymize_at) WHERE data_anonymize_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_audit_log_officer_id ON audit_log(officer_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_resource ON audit_log(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_officer ON refresh_tokens(officer_id);
CREATE INDEX IF NOT EXISTS idx_officers_email ON officers(email);
CREATE INDEX IF NOT EXISTS idx_officers_badge ON officers(badge_number);

-- ============================================================
-- FUNCIÓN: Actualizar updated_at automáticamente
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_officers_updated_at
  BEFORE UPDATE ON officers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reports_updated_at
  BEFORE UPDATE ON reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- COMENTARIOS DOCUMENTALES (GDPR Art. 30 - Registro de actividades)
-- ============================================================
COMMENT ON TABLE reports IS 'Denuncias de vehículos abandonados. Base legal: art. 25 LBRL + art. 6.1.e GDPR (interés público). Responsable: Ajuntament de Marratxí. Retención: según política de datos.';
COMMENT ON TABLE officers IS 'Agentes de Policía Local autorizados. Acceso restringido a personal habilitado.';
COMMENT ON TABLE audit_log IS 'Registro de auditoría inmutable. Obligatorio por art. 5.2 GDPR (responsabilidad proactiva).';
COMMENT ON COLUMN reports.reporter_name IS 'Dato personal voluntario. Finalidad: contacto para seguimiento. Base legal: consentimiento (art. 6.1.a GDPR).';
COMMENT ON COLUMN reports.gdpr_ip_hash IS 'Hash SHA-256 de la IP del denunciante. No se almacena la IP directa para minimizar datos personales.';

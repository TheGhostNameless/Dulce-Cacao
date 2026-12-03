-- Ejecutar una sola vez en la base de datos dulce_cacao.
ALTER TABLE usuarios
    ADD COLUMN IF NOT EXISTS debe_cambiar_password BOOLEAN NOT NULL DEFAULT FALSE;

-- Las cuentas existentes conservan su contraseña y no requieren cambio forzoso.
UPDATE usuarios SET debe_cambiar_password = FALSE WHERE debe_cambiar_password IS NULL;

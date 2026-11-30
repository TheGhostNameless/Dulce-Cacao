-- Ejecutar UNA SOLA VEZ en la base de datos dulce_cacao antes de iniciar Spring Boot.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS rol VARCHAR(20) NOT NULL DEFAULT 'CLIENTE';
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS telefono VARCHAR(30);
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS direccion VARCHAR(250);

-- La cuenta Admin se crea automáticamente al iniciar Spring Boot.
-- Su contraseña se guarda con BCrypt, nunca en texto plano.

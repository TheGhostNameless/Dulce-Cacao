# Dulce Cacao - Backend actualizado

## Migración requerida

Antes de ejecutar la aplicación, abre pgAdmin en la base `dulce_cacao` y ejecuta una sola vez `sql/03_migracion_pedidos_admin.sql`. Agrega el rol de usuario y los datos de entrega del pedido.

## Cuenta principal

Al iniciar Spring Boot se crea automáticamente si no existe:

- Usuario: `Admin`
- Contraseña: `DesmostracionPagina`

La contraseña se almacena con BCrypt. El login acepta el nombre `Admin` o el correo de clientes. El registro público siempre crea cuentas con rol `CLIENTE` y no permite reservar el nombre Admin.

## Compras

`POST /api/pedidos` requiere una sesión válida. El servidor obtiene el usuario desde la sesión, busca los productos en PostgreSQL, calcula los precios y el total desde el catálogo y guarda el pedido y sus detalles en `pedidos` y `detalle_pedido`. No confía en los precios ni en el usuario enviados por el navegador.

## Ejecutar

Usa las variables DB_URL, DB_USERNAME y DB_PASSWORD como en tu configuración de IntelliJ. `spring.jpa.hibernate.ddl-auto=validate` se mantiene.

-- DULCE CACAO: actualización de precios del catálogo
-- Ejecutar UNA SOLA VEZ en pgAdmin, dentro de la base de datos dulce_cacao.
-- Los valores se actualizan sobre los productos existentes; no se duplican filas.

UPDATE productos SET precio = 129.00
WHERE LOWER(BTRIM(nombre)) = LOWER('Chocolate con Stevia');

UPDATE productos SET precio = 149.00
WHERE LOWER(BTRIM(nombre)) = LOWER('Chocolate tradicional');

UPDATE productos SET precio = 119.00
WHERE LOWER(BTRIM(nombre)) = LOWER('Chocolate amargo');

UPDATE productos SET precio = 139.00
WHERE LOWER(BTRIM(nombre)) = LOWER('Chocolate vainilla');

UPDATE productos SET precio = 139.00
WHERE LOWER(BTRIM(nombre)) = LOWER('Chocolate canela');

UPDATE productos SET precio = 149.00
WHERE LOWER(BTRIM(nombre)) = LOWER('Chocolate nuez');

UPDATE productos SET precio = 300.00
WHERE LOWER(BTRIM(nombre)) = LOWER('Regalo clásico');

UPDATE productos SET precio = 500.00
WHERE LOWER(BTRIM(nombre)) = LOWER('Regalo Especial');

-- Comprobación: debe mostrar los ocho productos con sus precios nuevos.
SELECT id_producto, nombre, categoria, precio, disponible
FROM productos
ORDER BY id_producto;

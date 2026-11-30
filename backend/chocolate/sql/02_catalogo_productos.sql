-- Ejecutar dentro de la base de datos dulce_cacao.
-- Inserta el catálogo inicial y actualiza los precios si el producto ya existe.
INSERT INTO productos (nombre, categoria, precio, imagen, disponible)
VALUES
('Chocolate con Stevia', 'CHOCOLATE', 129.00, 'Choco_Stevia.png', TRUE),
('Chocolate tradicional', 'CHOCOLATE', 149.00, 'Choco_Tradicional.png', TRUE),
('Chocolate amargo', 'CHOCOLATE', 119.00, 'Choco_Amargo.png', TRUE),
('Chocolate vainilla', 'CHOCOLATE', 139.00, 'Choco_Vainilla.png', TRUE),
('Chocolate canela', 'CHOCOLATE', 139.00, 'Choco_Canela.png', TRUE),
('Chocolate nuez', 'CHOCOLATE', 149.00, 'Choco_Nuez.png', TRUE),
('Regalo clásico', 'REGALO', 300.00, NULL, TRUE),
('Regalo Especial', 'REGALO', 500.00, NULL, TRUE)
ON CONFLICT (nombre) DO UPDATE
SET precio = EXCLUDED.precio,
    disponible = TRUE;

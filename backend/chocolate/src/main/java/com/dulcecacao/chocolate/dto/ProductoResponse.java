package com.dulcecacao.chocolate.dto;

import com.dulcecacao.chocolate.entity.Producto;
import java.math.BigDecimal;

public record ProductoResponse(
        Long id,
        String nombre,
        String descripcion,
        String categoria,
        BigDecimal precio,
        String imagen,
        Boolean disponible
) {
    public static ProductoResponse desde(Producto producto) {
        return new ProductoResponse(
                producto.getId(), producto.getNombre(), producto.getDescripcion(),
                producto.getCategoria(), producto.getPrecio(), producto.getImagen(),
                producto.getDisponible()
        );
    }
}

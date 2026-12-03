package com.dulcecacao.chocolate.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/** Respuestas que solo usa el panel de administrador. */
public final class AdminDtos {
    private AdminDtos() {}

    public record LineaPedido(String producto, int cantidad, BigDecimal precioUnitario, BigDecimal subtotal) {}

    public record PedidoAdmin(Long id, LocalDateTime fecha, String cliente, String correo, String telefono,
                              String direccion, BigDecimal total, String estado, List<LineaPedido> productos) {}

    public record UsuarioAdmin(Long id, String nombre, String correo, String rol, Boolean activo,
                               LocalDateTime fechaRegistro, long pedidos) {}

    public record CambiarEstadoRequest(String estado) {}

    public record RestablecerPasswordResponse(String mensaje, String passwordTemporal) {}
}

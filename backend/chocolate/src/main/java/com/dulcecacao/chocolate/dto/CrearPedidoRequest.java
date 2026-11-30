package com.dulcecacao.chocolate.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record CrearPedidoRequest(
        @NotBlank @Size(max=30) String telefono,
        @NotBlank @Size(max=250) String direccion,
        @NotEmpty @Size(max=50) List<@Valid ProductoPedidoRequest> productos
) {
    public record ProductoPedidoRequest(@NotBlank @Size(max=100) String nombre, @Min(1) @Max(99) int cantidad) {}
}

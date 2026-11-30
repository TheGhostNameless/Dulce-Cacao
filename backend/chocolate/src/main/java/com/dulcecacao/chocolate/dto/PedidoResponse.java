package com.dulcecacao.chocolate.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PedidoResponse(Long id, LocalDateTime fecha, BigDecimal total, String estado, String mensaje) {}

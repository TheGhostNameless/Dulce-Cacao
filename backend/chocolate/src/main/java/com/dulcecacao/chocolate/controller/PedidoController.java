package com.dulcecacao.chocolate.controller;

import com.dulcecacao.chocolate.dto.CrearPedidoRequest;
import com.dulcecacao.chocolate.dto.PedidoResponse;
import com.dulcecacao.chocolate.service.PedidoService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController @RequestMapping("/api/pedidos")
public class PedidoController {
 private final PedidoService servicio; public PedidoController(PedidoService servicio){this.servicio=servicio;}
 @PostMapping public ResponseEntity<?> crear(@Valid @RequestBody CrearPedidoRequest request, HttpSession session){
  Long usuarioId=(Long)session.getAttribute("usuarioId");
  if(usuarioId==null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje","Debes iniciar sesión antes de registrar una compra."));
  PedidoResponse pedido=servicio.crear(usuarioId,request); return ResponseEntity.status(HttpStatus.CREATED).body(pedido);
 }
}

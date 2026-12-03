package com.dulcecacao.chocolate.controller;

import com.dulcecacao.chocolate.dto.AdminDtos.*;
import com.dulcecacao.chocolate.dto.ProductoResponse;
import com.dulcecacao.chocolate.service.AdminService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/** Todas las rutas /api/admin/** exigen una sesión con rol ADMIN (se valida aquí, en el servidor). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminService servicio;

    public AdminController(AdminService servicio) { this.servicio = servicio; }

    @GetMapping("/pedidos")
    public List<PedidoAdmin> pedidos(HttpSession session) {
        exigirAdmin(session);
        return servicio.listarPedidos();
    }

    @GetMapping("/usuarios")
    public List<UsuarioAdmin> usuarios(HttpSession session) {
        exigirAdmin(session);
        return servicio.listarUsuarios();
    }

    @GetMapping("/productos")
    public List<ProductoResponse> productos(HttpSession session) {
        exigirAdmin(session);
        return servicio.listarProductos();
    }

    @PostMapping("/usuarios/{id}/restablecer-password")
    public RestablecerPasswordResponse restablecerPassword(@PathVariable Long id, HttpSession session) {
        exigirAdmin(session);
        String temporal = servicio.restablecerPassword(id);
        return new RestablecerPasswordResponse("Contraseña restablecida. Comparte esta contraseña temporal con el usuario; solo se mostrará ahora.", temporal);
    }

    @PutMapping("/pedidos/{id}/estado")
    public PedidoAdmin cambiarEstado(@PathVariable Long id, @RequestBody CambiarEstadoRequest body, HttpSession session) {
        exigirAdmin(session);
        return servicio.cambiarEstado(id, body.estado());
    }

    private void exigirAdmin(HttpSession session) {
        if (session.getAttribute("usuarioId") == null)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Debes iniciar sesión.");
        if (!"ADMIN".equals(session.getAttribute("usuarioRol")))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Solo el administrador puede entrar aquí.");
    }
}

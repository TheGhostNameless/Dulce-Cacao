package com.dulcecacao.chocolate.controller;

import com.dulcecacao.chocolate.dto.LoginRequest;
import com.dulcecacao.chocolate.dto.RegistroRequest;
import com.dulcecacao.chocolate.dto.UsuarioResponse;
import com.dulcecacao.chocolate.entity.Usuario;
import com.dulcecacao.chocolate.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder passwordEncoder;
    public AuthController(UsuarioRepository usuarios, PasswordEncoder passwordEncoder) { this.usuarios = usuarios; this.passwordEncoder = passwordEncoder; }

    @PostMapping("/registro")
    public ResponseEntity<?> registrar(@Valid @RequestBody RegistroRequest request) {
        String correo = request.correo().trim().toLowerCase();
        if (request.nombre().trim().equalsIgnoreCase("Admin"))
            return ResponseEntity.badRequest().body(Map.of("mensaje", "Ese nombre está reservado para la cuenta principal."));
        if (usuarios.existsByCorreoIgnoreCase(correo))
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", "Ya existe una cuenta con ese correo."));
        Usuario usuario = new Usuario();
        usuario.setNombre(request.nombre().trim()); usuario.setCorreo(correo);
        usuario.setPasswordHash(passwordEncoder.encode(request.password())); usuario.setRol("CLIENTE");
        try {
            Usuario guardado = usuarios.saveAndFlush(usuario);
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("mensaje", "Cuenta creada. Ahora puedes iniciar sesión.", "usuario", respuesta(guardado)));
        } catch (DataIntegrityViolationException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", "Ya existe una cuenta con ese correo."));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> iniciarSesion(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        String identificador = request.correo().trim();
        Usuario usuario = identificador.equalsIgnoreCase("Admin")
                ? usuarios.findByNombreIgnoreCaseAndRol("Admin", "ADMIN").orElse(null)
                : usuarios.findByCorreoIgnoreCase(identificador).orElse(null);
        if (usuario == null || !Boolean.TRUE.equals(usuario.getActivo()) || !passwordEncoder.matches(request.password(), usuario.getPasswordHash()))
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje", "Usuario/correo o contraseña incorrectos."));
        HttpSession oldSession = httpRequest.getSession(false); if (oldSession != null) oldSession.invalidate();
        HttpSession session = httpRequest.getSession(true);
        session.setAttribute("usuarioId", usuario.getId()); session.setAttribute("usuarioNombre", usuario.getNombre());
        session.setAttribute("usuarioRol", usuario.getRol());
        return ResponseEntity.ok(Map.of("mensaje", "Sesión iniciada correctamente.", "usuario", respuesta(usuario)));
    }

    @GetMapping("/me")
    public ResponseEntity<?> usuarioActual(HttpSession session) {
        Long id = (Long) session.getAttribute("usuarioId");
        if (id == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje", "Debes iniciar sesión."));
        return usuarios.findById(id).filter(u -> Boolean.TRUE.equals(u.getActivo()))
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(respuesta(u)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje", "La sesión ya no es válida.")));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> cerrarSesion(HttpServletRequest request) {
        HttpSession session = request.getSession(false); if (session != null) session.invalidate();
        return ResponseEntity.ok(Map.of("mensaje", "Sesión cerrada."));
    }
    private UsuarioResponse respuesta(Usuario u) { return new UsuarioResponse(u.getId(), u.getNombre(), u.getCorreo(), u.getRol()); }
}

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
import java.security.SecureRandom;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String ALFABETO_TEMPORAL = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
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
        session.setAttribute("debeCambiarPassword", usuario.getDebeCambiarPassword());
        return ResponseEntity.ok(Map.of("mensaje", "Sesión iniciada correctamente.", "usuario", respuesta(usuario), "debeCambiarPassword", usuario.getDebeCambiarPassword()));
    }

    @GetMapping("/me")
    public ResponseEntity<?> usuarioActual(HttpSession session) {
        Long id = (Long) session.getAttribute("usuarioId");
        if (id == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje", "Debes iniciar sesión."));
        return usuarios.findById(id).filter(u -> Boolean.TRUE.equals(u.getActivo()))
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(Map.of("id", u.getId(), "nombre", u.getNombre(), "correo", u.getCorreo(), "rol", u.getRol(), "debeCambiarPassword", u.getDebeCambiarPassword())))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje", "La sesión ya no es válida.")));
    }

    /** Recuperación simulada para el entorno escolar: muestra una clave temporal en pantalla. */
    @PostMapping("/recuperar-password")
    public ResponseEntity<?> recuperarPassword(@RequestBody RecuperarPasswordRequest request) {
        if (request == null || request.correo() == null || request.correo().isBlank())
            return ResponseEntity.badRequest().body(Map.of("mensaje", "Escribe el correo de tu cuenta."));
        Usuario usuario = usuarios.findByCorreoIgnoreCase(request.correo().trim()).orElse(null);
        if (usuario == null || !Boolean.TRUE.equals(usuario.getActivo()) || !"CLIENTE".equalsIgnoreCase(usuario.getRol()))
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", "No encontramos una cuenta de cliente activa con ese correo."));
        String temporal = generarPasswordTemporal();
        usuario.setPasswordHash(passwordEncoder.encode(temporal));
        usuario.setDebeCambiarPassword(true);
        usuarios.save(usuario);
        return ResponseEntity.ok(Map.of("mensaje", "Contraseña temporal generada. Cópiala ahora; dejará de mostrarse al cerrar este aviso.", "passwordTemporal", temporal));
    }

    public record RecuperarPasswordRequest(String correo) {}

    private String generarPasswordTemporal() {
        StringBuilder resultado = new StringBuilder(12);
        for (int i = 0; i < 12; i++) resultado.append(ALFABETO_TEMPORAL.charAt(RANDOM.nextInt(ALFABETO_TEMPORAL.length())));
        return resultado.toString();
    }

    @PostMapping("/cambiar-password")
    public ResponseEntity<?> cambiarPassword(@RequestBody CambiarPasswordRequest request, HttpSession session) {
        Long id = (Long) session.getAttribute("usuarioId");
        if (id == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje", "Debes iniciar sesión."));
        if (request == null || request.passwordActual() == null || request.passwordNueva() == null)
            return ResponseEntity.badRequest().body(Map.of("mensaje", "Completa todos los campos."));
        String nueva = request.passwordNueva();
        if (nueva.length() < 8 || nueva.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La nueva contraseña debe tener al menos 8 caracteres y no superar 72 bytes."));
        if (request.passwordActual().equals(nueva))
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La nueva contraseña debe ser diferente a la actual."));
        Usuario usuario = usuarios.findById(id).filter(u -> Boolean.TRUE.equals(u.getActivo())).orElse(null);
        if (usuario == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje", "La sesión ya no es válida."));
        if (!passwordEncoder.matches(request.passwordActual(), usuario.getPasswordHash()))
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("mensaje", "La contraseña actual no es correcta."));
        usuario.setPasswordHash(passwordEncoder.encode(nueva));
        usuario.setDebeCambiarPassword(false);
        usuarios.save(usuario);
        session.setAttribute("debeCambiarPassword", false);
        return ResponseEntity.ok(Map.of("mensaje", "Tu contraseña se cambió correctamente."));
    }

    public record CambiarPasswordRequest(String passwordActual, String passwordNueva) {}

    @PostMapping("/logout")
    public ResponseEntity<?> cerrarSesion(HttpServletRequest request) {
        HttpSession session = request.getSession(false); if (session != null) session.invalidate();
        return ResponseEntity.ok(Map.of("mensaje", "Sesión cerrada."));
    }
    private UsuarioResponse respuesta(Usuario u) { return new UsuarioResponse(u.getId(), u.getNombre(), u.getCorreo(), u.getRol()); }
}

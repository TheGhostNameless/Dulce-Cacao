package com.dulcecacao.chocolate.service;

import com.dulcecacao.chocolate.dto.AdminDtos.*;
import com.dulcecacao.chocolate.dto.ProductoResponse;
import com.dulcecacao.chocolate.entity.Pedido;
import com.dulcecacao.chocolate.entity.Usuario;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.security.SecureRandom;
import com.dulcecacao.chocolate.repository.PedidoRepository;
import com.dulcecacao.chocolate.repository.ProductoRepository;
import com.dulcecacao.chocolate.repository.UsuarioRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class AdminService {
    private static final Set<String> ESTADOS = Set.of("PENDIENTE", "PAGADO", "ENVIADO", "CANCELADO");

    private final PedidoRepository pedidos;
    private final UsuarioRepository usuarios;
    private final ProductoRepository productos;
    private final PasswordEncoder passwordEncoder;
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String ALFABETO_TEMPORAL = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";

    public AdminService(PedidoRepository pedidos, UsuarioRepository usuarios, ProductoRepository productos, PasswordEncoder passwordEncoder) {
        this.pedidos = pedidos;
        this.usuarios = usuarios;
        this.productos = productos;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<PedidoAdmin> listarPedidos() {
        return pedidos.findAllConDetalle().stream().map(this::aDto).toList();
    }

    @Transactional(readOnly = true)
    public List<UsuarioAdmin> listarUsuarios() {
        Map<Long, Long> conteo = new HashMap<>();
        for (Object[] fila : pedidos.contarPorUsuario()) conteo.put((Long) fila[0], (Long) fila[1]);
        return usuarios.findAll(Sort.by("id")).stream()
                .map(u -> new UsuarioAdmin(u.getId(), u.getNombre(), u.getCorreo(), u.getRol(), u.getActivo(),
                        u.getFechaRegistro(), conteo.getOrDefault(u.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listarProductos() {
        return productos.findAll(Sort.by("id")).stream().map(ProductoResponse::desde).toList();
    }

    @Transactional
    public String restablecerPassword(Long idUsuario) {
        Usuario usuario = usuarios.findById(idUsuario)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El usuario no existe."));
        if ("ADMIN".equalsIgnoreCase(usuario.getRol()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No se puede restablecer la contraseña de una cuenta administradora desde esta sección.");
        String temporal = generarPasswordTemporal();
        usuario.setPasswordHash(passwordEncoder.encode(temporal));
        usuario.setDebeCambiarPassword(true);
        usuarios.save(usuario);
        return temporal;
    }

    private String generarPasswordTemporal() {
        StringBuilder resultado = new StringBuilder(14);
        for (int i = 0; i < 14; i++)
            resultado.append(ALFABETO_TEMPORAL.charAt(RANDOM.nextInt(ALFABETO_TEMPORAL.length())));
        return resultado.toString();
    }

    @Transactional
    public PedidoAdmin cambiarEstado(Long idPedido, String estado) {
        String nuevo = estado == null ? "" : estado.trim().toUpperCase(Locale.ROOT);
        if (!ESTADOS.contains(nuevo))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estado no válido.");
        Pedido pedido = pedidos.findByIdConDetalle(idPedido)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El pedido no existe."));
        pedido.setEstado(nuevo);
        return aDto(pedido);
    }

    private PedidoAdmin aDto(Pedido p) {
        var lineas = p.getDetalles().stream()
                .map(d -> new LineaPedido(d.getProducto().getNombre(), d.getCantidad(), d.getPrecioUnitario(), d.getSubtotal()))
                .toList();
        var u = p.getUsuario();
        return new PedidoAdmin(p.getId(), p.getFechaPedido(), u.getNombre(), u.getCorreo(), p.getTelefono(),
                p.getDireccion(), p.getTotal(), p.getEstado(), lineas);
    }
}
